import type { MetadataRoute } from "next";
import { articlePath, studyList } from "@/data/studies";
import { essays } from "@/data/decisions";
import { archiveFilm } from "@/data/films";
import { tourSchema } from "@/lib/tour-schema";
import { filmSchema } from "@/lib/film-schema";
import { SITE_URL } from "@/data/socials";
import { serviceKeys, services } from "@/data/services";
import { productKeys } from "@/data/products";
import { getAllPosts } from "@/lib/blog";
import { getAllProjectSlugs } from "@/lib/portfolio-data";

// Next writes these fields directly to XML. Keep the index and the JSON-LD on
// each story in agreement, with one canonical full-length cut per page.
function xml(s: string) {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function filmEntry(meta: ReturnType<typeof filmSchema> | ReturnType<typeof tourSchema>) {
  return {
    title: xml(meta.name),
    description: xml(meta.description),
    thumbnail_loc: xml(meta.thumbnailUrl),
    content_loc: xml(meta.contentUrl),
    duration: Math.round(Number(meta.duration.slice(2, -1))),
    ...(meta.uploadDate && { publication_date: meta.uploadDate }),
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await getAllPosts()).filter((p) => !p.draft);
  // A rebuild doesn't establish that text changed. Only supply dates we know.
  const articles = [...essays, ...studyList];
  const paths = [
    "",
    "/work",
    "/about",
    "/craft",
    "/decisions",
    ...articles.map((d) => articlePath(d.slug)),
    "/services",
    "/services/week-one",
    "/contact",
    "/testimonials",
    "/kaboom",
    ...serviceKeys.map((key) => services[key].path),
    ...getAllProjectSlugs().map((slug) => "/work/" + slug),
    ...productKeys.map((key) => "/products/" + key),
    ...(posts.length ? ["/blog"] : []),
  ];
  const media = new Map<string, ReturnType<typeof filmEntry>>([["", filmEntry(filmSchema("reel"))]]);
  media.set("/craft", filmEntry(filmSchema(archiveFilm)));
  for (const d of articles) media.set(articlePath(d.slug), filmEntry(filmSchema(d.slug)));
  for (const key of productKeys) media.set("/products/" + key, filmEntry(tourSchema(key)));
  return [
    ...paths.map((path) => {
      const film = media.get(path);
      return { url: SITE_URL + path, ...(film && { videos: [film] }) };
    }),
    ...posts.map((post) => ({ url: SITE_URL + "/blog/" + post.slug, lastModified: post.date })),
  ];
}
