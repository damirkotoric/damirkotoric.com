import "server-only";
import { films, filmSource, filmAsset, filmPath, type FilmId } from "@/data/films";
import text from "@/data/film-text.json";
import { PERSON_ID, SITE_URL } from "@/data/socials";

/** A release date is an assertion about publication. Leave it out in a
 * private build and set FILMS_PUBLISHED_AT to the actual launch timestamp. */
export function filmSchema(slug: FilmId) {
  const film = films[slug];
  const details = text[slug];
  const published = process.env.FILMS_PUBLISHED_AT;
  const uploadDate =
    published && !Number.isNaN(Date.parse(published)) ? new Date(published).toISOString() : undefined;
  const url = SITE_URL + filmPath(slug);
  return {
    "@type": "VideoObject",
    "@id": url,
    url,
    name: film.title + " · " + film.project,
    inLanguage: "en",
    description: details.description,
    thumbnailUrl: SITE_URL + filmAsset(slug, "poster.jpg"),
    contentUrl: SITE_URL + filmSource(slug),
    duration: "PT" + film.duration + "S",
    encodingFormat: "video/mp4",
    uploadDate,
    creator: { "@id": PERSON_ID },
    transcript: details.text.join("\n\n"),
    creditText: details.credit,
    isAccessibleForFree: true,
  };
}
