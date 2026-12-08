import { MetadataRoute } from "next";
import { getSiteUrl } from "../src/lib/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        "/about",
        "/research",
        "/people",
        "/people/",
        "/publications",
        "/publications/",
        "/contact",
      ],
      disallow: [
        "/cms/",
        "/api/",
        "/login",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}