import type { Metadata } from "next";
import { describeShareImage } from "@/lib/share-images";
import { FULL_NAME, ROLE } from "@/data/socials";

export const DEFAULT_OG_IMAGE = "/images/share/home.jpg";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  /** Defaults to the site-wide share card. */
  image?: { url: string; width: number; height: number; alt: string };
};

/**
 * Builds a page's metadata with its canonical URL and a complete set of
 * Open Graph and Twitter tags.
 *
 * Next.js replaces the parent `openGraph` object rather than merging into it,
 * so a page that sets its own has to repeat the image or ship without one.
 * Every page goes through here so that cannot happen again.
 */
export function pageMetadata({ title, description, path, image }: PageMetadataInput): Metadata {
  const source = image ?? {
    url: DEFAULT_OG_IMAGE,
    width: 1200,
    height: 630,
    alt: `${FULL_NAME} - ${ROLE}`,
  };

  const ogImage = { ...source, alt: describeShareImage(source.url, source.alt) };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      images: [ogImage],
      siteName: FULL_NAME,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      creator: "@damirkotoric",
      title,
      description,
      images: [{ url: ogImage.url, alt: ogImage.alt }],
    },
  };
}
