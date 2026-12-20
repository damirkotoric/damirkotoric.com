import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/socials";
import { isPreview } from "@/lib/preview";

export default function robots(): MetadataRoute.Robots {
  if (isPreview) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: SITE_URL + "/sitemap.xml" };
}
