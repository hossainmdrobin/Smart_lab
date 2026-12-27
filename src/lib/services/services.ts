import { dbConnect } from "@/src/lib/db/connect";
import { Service, type IService } from "@/src/models/Service";
import { Setting } from "@/src/models/Setting";
import type { HomepageSettings } from "@/src/lib/services/homepage";
import type { Types } from "mongoose";

export interface PublicServiceImage {
  id: string;
  url: string;
  altText?: string;
}

export interface PublicServiceFaq {
  question: string;
  answer: string;
}

export interface PublicServiceDemoResult {
  id: string;
  mediaId: string;
  url: string;
  altText?: string;
  description: string;
}

export interface PublicService {
  id: string;
  slug: string;
  title: string;
  description: string;
  overview: string;
  keywords: string[];
  type: string;
  category: string;
  image: PublicServiceImage | null;
  keyFeatures: string[];
  demoResult: PublicServiceDemoResult[];
  frequentlyAskedQuestions: PublicServiceFaq[];
  updatedAt: Date;
}

export interface ServicesDirectoryData {
  settings: HomepageSettings;
  services: PublicService[];
  facets: {
    types: string[];
    categories: string[];
    keywords: string[];
  };
}

const MAX_SEARCH_LENGTH = 100;

function safeString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

function safeUrl(value: unknown): string | null {
  const str = safeString(value);
  if (!str) return null;
  try {
    const url = new URL(str);
    return url.toString();
  } catch {
    return null;
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

export function buildServiceFilter(params: {
  type?: string | null;
  category?: string | null;
  keyword?: string | null;
  q?: string | null;
  includeDrafts?: boolean;
}): Record<string, unknown> {
  const query: Record<string, unknown> = { isDeleted: { $ne: true } };
  if (params.includeDrafts !== true) {
    query.status = "published";
  }

  if (params.type) {
    const type = params.type.trim();
    if (type.length > 0) {
      query.type = new RegExp(`^${escapeRegExp(type)}$`, "i");
    }
  }

  if (params.category) {
    const category = params.category.trim();
    if (category.length > 0) {
      query.category = new RegExp(`^${escapeRegExp(category)}$`, "i");
    }
  }

  if (params.keyword) {
    const keyword = params.keyword.trim();
    if (keyword.length > 0) {
      query.keywords = new RegExp(escapeRegExp(keyword), "i");
    }
  }

  if (params.q) {
    const queryQ = params.q.trim();
    if (queryQ.length > 0) {
      const safeQ = queryQ.slice(0, MAX_SEARCH_LENGTH);
      const pattern = new RegExp(escapeRegExp(safeQ), "i");
      query.$or = [
        { title: pattern },
        { description: pattern },
        { overview: pattern },
        { keyFeatures: pattern },
      ];
    }
  }

  return query;
}

type PopulatedImage = { _id: Types.ObjectId; url: string; altText?: string } | null;
type PopulatedDemoMedia = { _id: Types.ObjectId; url: string; altText?: string } | string | null;

function normalizeDemoResult(item: unknown): PublicServiceDemoResult | null {
  const demo = item as { _id?: unknown; media?: PopulatedDemoMedia; description?: unknown } | null;
  if (!demo) return null;
  const media = demo.media;
  let mediaId = "";
  let url = "";
  let altText: string | undefined;
  if (media && typeof media === "object" && "_id" in media) {
    mediaId = String((media as { _id: Types.ObjectId })._id);
    url = (media as { url?: string }).url ?? "";
    altText = (media as { altText?: string }).altText;
  } else if (typeof media === "string") {
    mediaId = media;
  }
  if (!mediaId || !url) return null;
  return {
    id: demo._id ? String(demo._id) : mediaId,
    mediaId,
    url,
    altText,
    description: typeof demo.description === "string" ? demo.description : "",
  };
}

function normalizeService(doc: IService): PublicService {
  const image = doc.image as unknown as PopulatedImage;

  return {
    id: String(doc._id),
    slug: doc.slug,
    title: doc.title,
    description: doc.description,
    overview: doc.overview,
    keywords: Array.isArray(doc.keywords) ? doc.keywords : [],
    type: doc.type,
    category: doc.category,
    image: image && typeof image === "object" && image._id
      ? {
          id: String(image._id),
          url: image.url,
          altText: image.altText,
        }
      : null,
    keyFeatures: Array.isArray(doc.keyFeatures) ? doc.keyFeatures : [],
    demoResult: Array.isArray(doc.demoResult)
      ? doc.demoResult.map(normalizeDemoResult).filter((item): item is PublicServiceDemoResult => Boolean(item))
      : [],
    frequentlyAskedQuestions: Array.isArray(doc.frequentlyAskedQuestions)
      ? doc.frequentlyAskedQuestions.map((faq) => ({
          question: faq.question,
          answer: faq.answer,
        }))
      : [],
    updatedAt: doc.updatedAt,
  };
}

async function getSettings(): Promise<HomepageSettings> {
  const settingsDocs = (await Setting.find({
    key: { $in: ["contactEmail", "privacyPolicyUrl", "socialLinks"] },
  })
    .select("key value")
    .lean()
    .exec()) as Array<{ key: string; value: unknown }>;

  const settingsByKey = new Map(settingsDocs.map((s) => [s.key, s]));

  const contactEmail = safeString(settingsByKey.get("contactEmail")?.value);
  const privacyPolicyUrl = safeUrl(settingsByKey.get("privacyPolicyUrl")?.value);
  const socialLinksValue = settingsByKey.get("socialLinks")?.value;
  const socialLinks: Array<{ label: string; href: string }> = [];

  if (socialLinksValue && typeof socialLinksValue === "object") {
    const obj = socialLinksValue as Record<string, unknown>;
    const pushIfValid = (label: string, href: unknown) => {
      const url = safeUrl(href);
      if (!url) return;
      socialLinks.push({ label, href: url });
    };
    pushIfValid("Twitter/X", obj.twitter);
    pushIfValid("LinkedIn", obj.linkedin);
    pushIfValid("GitHub", obj.github);
    pushIfValid("Google Scholar", obj.scholar);
    pushIfValid("Website", obj.website);
  }

  return {
    contactEmail,
    privacyPolicyLabel: privacyPolicyUrl ? "Privacy Policy" : "Privacy Policy (pending)",
    privacyPolicyHref: privacyPolicyUrl,
    socialLinks,
  };
}

export async function getServicesDirectoryData(params: {
  type?: string | null;
  category?: string | null;
  keyword?: string | null;
  q?: string | null;
}): Promise<ServicesDirectoryData> {
  let settings: HomepageSettings;
  try {
    settings = await getSettings();
  } catch {
    settings = {
      contactEmail: null,
      privacyPolicyLabel: "Privacy Policy (pending)",
      privacyPolicyHref: null,
      socialLinks: [],
    };
  }

  let services: PublicService[] = [];
  let facets: ServicesDirectoryData["facets"] = { types: [], categories: [], keywords: [] };

  try {
    await dbConnect();
    const filter = buildServiceFilter(params);

    const [serviceDocs, typeFacets, categoryFacets, keywordFacets] = await Promise.all([
      Service.find(filter)
        .select(
          "slug title description overview keywords type category image keyFeatures demoResult frequentlyAskedQuestions updatedAt",
        )
        .sort({ createdAt: -1 })
        .populate({
          path: "image",
          select: "url altText",
        })
        .populate({
          path: "demoResult.media",
          select: "url altText",
        })
        .lean()
        .exec() as unknown as IService[],
      Service.distinct("type", {
        status: "published",
        isDeleted: { $ne: true },
      }).exec() as unknown as string[],
      Service.distinct("category", {
        status: "published",
        isDeleted: { $ne: true },
      }).exec() as unknown as string[],
      Service.distinct("keywords", {
        status: "published",
        isDeleted: { $ne: true },
      }).exec() as unknown as string[],
    ]);

    services = serviceDocs.map(normalizeService);

    facets = {
      types: Array.isArray(typeFacets) ? typeFacets.filter(Boolean).sort() : [],
      categories: Array.isArray(categoryFacets) ? categoryFacets.filter(Boolean).sort() : [],
      keywords: Array.isArray(keywordFacets)
        ? keywordFacets.filter(Boolean).sort()
        : [],
    };
  } catch {
    services = [];
    facets = { types: [], categories: [], keywords: [] };
  }

  return { settings, services, facets };
}

export async function getServiceDetailData(slug: string): Promise<{
  settings: HomepageSettings;
  service: PublicService | null;
}> {
  let settings: HomepageSettings;
  try {
    settings = await getSettings();
  } catch {
    settings = {
      contactEmail: null,
      privacyPolicyLabel: "Privacy Policy (pending)",
      privacyPolicyHref: null,
      socialLinks: [],
    };
  }

  let service: PublicService | null = null;

  try {
    await dbConnect();
    const doc = (await Service.findOne({
      slug,
      status: "published",
      isDeleted: { $ne: true },
    })
      .select(
        "slug title description overview keywords type category image keyFeatures demoResult frequentlyAskedQuestions updatedAt",
      )
      .populate({
        path: "image",
        select: "url altText",
      })
      .populate({
        path: "demoResult.media",
        select: "url altText",
      })
      .lean()
      .exec()) as IService | null;

    if (doc) {
      service = normalizeService(doc);
    }
  } catch {
    service = null;
  }

  return { settings, service };
}
