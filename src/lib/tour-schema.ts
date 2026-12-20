import "server-only";
import { poster, products, type ProductKey } from "@/data/products";
import { tourLink, tourSource, tours } from "@/data/tours";
import { PERSON_ID, SITE_URL } from "@/data/socials";

/**
 * Each independent tour can predate the portfolio. Supply its own first
 * publication date when verified. A build is not a publication.
 */
export function tourSchema(key: ProductKey) {
  const t = tours[key];
  const url = SITE_URL + "/products/" + key + "#tour";
  const date = process.env["TOUR_" + key.toUpperCase() + "_PUBLISHED_AT"];
  return {
    "@type": "VideoObject",
    "@id": url,
    url,
    name: products[key].name + " · " + t.title,
    description: t.description,
    duration: "PT" + t.duration + "S",
    inLanguage: "en",
    thumbnailUrl: SITE_URL + poster(key),
    contentUrl: SITE_URL + tourSource(key),
    encodingFormat: "video/mp4",
    creator: { "@id": PERSON_ID },
    isAccessibleForFree: true,
    uploadDate: date && !Number.isNaN(Date.parse(date)) ? new Date(date).toISOString() : undefined,
    hasPart: t.chapters.map((c, index) => ({
      "@type": "Clip",
      name: c.name,
      description: c.text,
      startOffset: c.at,
      endOffset: t.chapters[index + 1]?.at ?? t.duration,
      url: SITE_URL + tourLink(key, c.at),
    })),
  };
}
