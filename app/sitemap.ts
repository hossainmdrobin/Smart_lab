import { MetadataRoute } from "next";
import { getSiteUrl } from "../src/lib/site";
import { dbConnect } from "../src/lib/db/connect";
import Person from "../src/models/Person";
import Publication from "../src/models/Publication";
import Service from "../src/models/Service";

interface SitemapUrl {
  url: string;
  lastModified?: Date;
  changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const urls: SitemapUrl[] = [];

  const staticRoutes = [
    "",
    "/about",
    "/research",
    "/people",
    "/publications",
    "/services",
    "/contact",
  ];

  for (const route of staticRoutes) {
    urls.push({
      url: `${baseUrl}${route}`,
      changeFrequency: "weekly",
      priority: route === "" ? 1.0 : 0.8,
    });
  }

  try {
    await dbConnect();

    const people = await Person.find(
      { isDeleted: { $ne: true } },
      { updatedAt: 1, _id: 1 }
    ).lean<{ _id: string; updatedAt: Date }[]>();

    for (const person of people) {
      urls.push({
        url: `${baseUrl}/people/${person._id}`,
        lastModified: person.updatedAt,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }

    const publications = await Publication.find(
      { status: "published", isDeleted: { $ne: true } },
      { updatedAt: 1, _id: 1 }
    ).lean<{ _id: string; updatedAt: Date }[]>();

    for (const publication of publications) {
      urls.push({
        url: `${baseUrl}/publications/${publication._id}`,
        lastModified: publication.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }

    const services = await Service.find(
      { status: "published", isDeleted: { $ne: true } },
      { updatedAt: 1, slug: 1 },
    ).lean<{ _id: string; slug: string; updatedAt: Date }[]>();

    for (const service of services) {
      urls.push({
        url: `${baseUrl}/services/${service.slug}`,
        lastModified: service.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch {
    // DB connection failed - return static routes only
  }

  const seen = new Set<string>();
  return urls.filter((item) => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  }) as MetadataRoute.Sitemap;
}