import { dbConnect } from "@/src/lib/db/connect";
import { Publication, type IPublication, type PublicationType } from "@/src/models/Publication";
import { Setting, type ISetting } from "@/src/models/Setting";
import type { Types } from "mongoose";

export interface PublicAuthor {
  person: string | null;
  name: string;
}

export interface PublicPublication {
  id: string;
  title: string;
  authors: PublicAuthor[];
  journal: string;
  year: number;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  publisherUrl?: string;
  type: PublicationType;
  abstract?: string;
  repositoryUrl?: string;
  datasetUrl?: string;
  figure?: {
    id: string;
    url: string;
    altText?: string;
  } | null;
  researchTags: Array<{ id: string; name: string; slug: string }>;
  relatedPeople: Array<{ id: string; fullName: string }>;
  relatedProject?: {
    id: string;
    title: string;
  } | null;
  featured?: boolean;
  featuredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicationsDirectoryData {
  settings: {
    contactEmail: string | null;
    privacyPolicyLabel: string;
    privacyPolicyHref: string | null;
    socialLinks: Array<{ label: string; href: string }>;
  };
  publications: PublicPublication[];
}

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

function parseSocialLinks(
  value: unknown,
): Array<{ label: string; href: string }> {
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  const links: Array<{ label: string; href: string }> = [];

  const pushIfValid = (label: string, href: unknown) => {
    const url = safeUrl(href);
    if (!url) return;
    links.push({ label, href: url });
  };

  pushIfValid("Twitter/X", obj.twitter);
  pushIfValid("LinkedIn", obj.linkedin);
  pushIfValid("GitHub", obj.github);
  pushIfValid("Google Scholar", obj.scholar);
  pushIfValid("Website", obj.website);

  return links;
}

export async function getPublicationsDirectoryData(): Promise<PublicationsDirectoryData> {
  try {
    await dbConnect();
  } catch {
    return {
      settings: {
        contactEmail: null,
        privacyPolicyLabel: "Privacy Policy (pending)",
        privacyPolicyHref: null,
        socialLinks: [],
      },
      publications: [],
    };
  }

  type SettingLean = Pick<ISetting, "key" | "value">;

  type MediaLean = {
    _id: Types.ObjectId;
    url: string;
    altText?: string;
  };

  type ResearchThemeLean = {
    _id: Types.ObjectId;
    name: string;
    slug: string;
  };

  type PersonLean = {
    _id: Types.ObjectId;
    fullName: string;
  };

  type ProjectLean = {
    _id: Types.ObjectId;
    title: string;
  };

  type PublicationLean = Pick<
    IPublication,
    | "title"
    | "authors"
    | "journal"
    | "year"
    | "volume"
    | "issue"
    | "pages"
    | "doi"
    | "publisherUrl"
    | "type"
    | "abstract"
    | "repositoryUrl"
    | "datasetUrl"
    | "featured"
    | "featuredAt"
  > & {
    _id: Types.ObjectId;
    figure?: MediaLean | null;
    researchTags?: ResearchThemeLean[];
    relatedPeople?: PersonLean[];
    relatedProject?: ProjectLean | null;
    createdAt: Date;
    updatedAt: Date;
  };

  const [settingsDocs, publicationDocs] = await Promise.all([
    (await Setting.find({
      key: { $in: ["contactEmail", "privacyPolicyUrl", "socialLinks"] },
    })
      .select("key value")
      .lean()
      .exec()) as unknown as SettingLean[],
    (await Publication.find({
      status: "published",
      isDeleted: { $ne: true },
    })
      .select(
        "title authors journal year volume issue pages doi publisherUrl type abstract repositoryUrl datasetUrl featured featuredAt figure researchTags relatedPeople relatedProject",
      )
      .sort({ year: -1, createdAt: -1 })
      .populate({
        path: "figure",
        select: "url altText",
      })
      .populate({
        path: "researchTags",
        select: "name slug",
      })
      .populate({
        path: "relatedPeople",
        select: "fullName",
      })
      .populate({
        path: "authors.person",
        select: "fullName",
      })
      .populate({
        path: "relatedProject",
        select: "title",
      })
      .lean()
      .exec()) as unknown as PublicationLean[],
  ]);

  const settingsByKey = new Map(
    settingsDocs.map((s) => [s.key, s] as const),
  );

  const contactEmail = safeString(settingsByKey.get("contactEmail")?.value);
  const privacyPolicyUrl = safeUrl(
    settingsByKey.get("privacyPolicyUrl")?.value,
  );
  const socialLinks = parseSocialLinks(settingsByKey.get("socialLinks")?.value);

  const publications: PublicPublication[] = publicationDocs.map((p) => {
    const authors: PublicAuthor[] = Array.isArray(p.authors)
      ? p.authors.map((a) => ({
          person: a.person && typeof a.person === "object" && "fullName" in a.person
            ? String((a.person as { _id: Types.ObjectId; fullName: string })._id)
            : a.person
              ? String(a.person)
              : null,
          name: a.name,
        }))
      : [];

    return {
      id: String(p._id),
      title: p.title,
      authors,
      journal: p.journal,
      year: p.year,
      volume: safeString(p.volume) ?? undefined,
      issue: safeString(p.issue) ?? undefined,
      pages: safeString(p.pages) ?? undefined,
      doi: p.doi ? safeString(p.doi) ?? undefined : undefined,
      publisherUrl: p.publisherUrl ? safeUrl(p.publisherUrl) ?? undefined : undefined,
      type: p.type,
      abstract: safeString(p.abstract) ?? undefined,
      repositoryUrl: p.repositoryUrl ? safeUrl(p.repositoryUrl) ?? undefined : undefined,
      datasetUrl: p.datasetUrl ? safeUrl(p.datasetUrl) ?? undefined : undefined,
      figure: p.figure
        ? {
            id: String(p.figure._id),
            url: p.figure.url,
            altText: p.figure.altText ?? undefined,
          }
        : null,
      researchTags: Array.isArray(p.researchTags)
        ? p.researchTags.map((rt) => ({
            id: String(rt._id),
            name: rt.name,
            slug: rt.slug,
          }))
        : [],
      relatedPeople: Array.isArray(p.relatedPeople)
        ? p.relatedPeople.map((rp) => ({
            id: String(rp._id),
            fullName: rp.fullName,
          }))
        : [],
      relatedProject: p.relatedProject
        ? {
            id: String(p.relatedProject._id),
            title: p.relatedProject.title,
          }
        : null,
      featured: p.featured,
      featuredAt: p.featuredAt,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  });

  return {
    settings: {
      contactEmail,
      privacyPolicyLabel: privacyPolicyUrl ? "Privacy Policy" : "Privacy Policy (pending)",
      privacyPolicyHref: privacyPolicyUrl,
      socialLinks,
    },
    publications,
  };
}

export async function getPublicationDetailData(id: string): Promise<{
  settings: PublicationsDirectoryData["settings"];
  publication: PublicPublication | null;
}> {
  const { settings, publications } = await getPublicationsDirectoryData();
  const publication = publications.find((p) => p.id === id) || null;
  return { settings, publication };
}