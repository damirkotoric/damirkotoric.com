import type { EssayKey } from "./decisions";
import { articlePath, isStudy, type ArticleKey } from "./studies";

/** Films that stand on their own, outside the programme of decisions. */
export const archiveFilm = "right-to-left-layouts";
export type Standalone = "reel" | "redesign" | typeof archiveFilm;
export type FilmId = ArticleKey | Standalone;
type FilmMeta = { project: string; title: string; duration: number };

// Keep this intentionally small. Captions and transcripts load separately.
export const films = {
  "evidence-in-ai-reviews": {
    "project": "DoNotStay",
    "title": "Let travellers read past the warning.",
    "duration": 22
  },
  "testing-the-pay-button": {
    "project": "Booking.com",
    "title": "Ask when travellers expect to be charged.",
    "duration": 25.4
  },
  "undo-audiobook-skips": {
    "project": "Beamy",
    "title": "Rewind two extra seconds on Undo.",
    "duration": 24.4
  },
  "ar-inside-a-tomb": {
    "project": "Harvard’s Giza Project",
    "title": "Overlay the colour on the carving.",
    "duration": 33.4
  },
  "three-platforms-two-variants": {
    "project": "Nametag",
    "title": "Three platforms. Two sets of controls.",
    "duration": 25.9
  },
  "percentage-points": {
    "project": "Rankdat",
    "title": "Label the gap between countries.",
    "duration": 26.4
  },
  "camera-permission": {
    "project": "Zhejiang University Museum",
    "title": "Show the tour before asking for camera access.",
    "duration": 24.6
  },
  "one-sign-in-flow": {
    "project": "Nametag",
    "title": "Give collectors a temporary username.",
    "duration": 22.6
  },
  "tree-test-or-first-click": {
    "project": "NSW Climate Data Portal",
    "title": "Test the labels before the layout.",
    "duration": 26.7
  },
  [archiveFilm]: {
    "project": "Orpheus",
    "title": "Browsing the same archive in English and Arabic.",
    "duration": 24.2
  },
  "reel": {
    "project": "Damir Kotorić",
    "title": "Product design & engineering",
    "duration": 44
  },
  "redesign": {
    "project": "Damir Kotorić",
    "title": "Product redesign",
    "duration": 47.7
  }
} as const satisfies Record<FilmId, FilmMeta>;
export const chapters = [
  {
    "time": 0,
    "label": "Damir Kotorić",
    "href": "/about"
  },
  {
    "time": 2.5,
    "label": "Envato",
    "href": "/work/envato"
  },
  {
    "time": 6.0,
    "label": "Booking.com",
    "href": "/work/booking-com"
  },
  {
    "time": 9.5,
    "label": "Harvard’s Giza Project",
    "href": "/work/harvard"
  },
  {
    "time": 13.0,
    "label": "Zhejiang University Museum",
    "href": "/work/zhejiang-museum-ar"
  },
  {
    "time": 16.5,
    "label": "BrokerEngine",
    "href": "/work/brokerengine"
  },
  {
    "time": 20.0,
    "label": "BeyondWords",
    "href": "/work/beyondwords"
  },
  {
    "time": 23.5,
    "label": "Nametag",
    "href": "/work/nametag"
  },
  {
    "time": 27.0,
    "label": "StyleSpin",
    "href": "/products/stylespin"
  },
  {
    "time": 30.5,
    "label": "DoNotStay",
    "href": "/products/donotstay"
  },
  {
    "time": 34.0,
    "label": "Rankdat",
    "href": "/products/rankdat"
  },
  {
    "time": 37.5,
    "label": "Beamy",
    "href": "/products/beamy"
  },
  {
    "time": 41.0,
    "label": "Work together",
    "href": "/contact"
  }
] as const;

// Name the action that visitors will find under the film on each article.
export const exhibitAction: Record<ArticleKey, string> = {
  "evidence-in-ai-reviews": "See the warning",
  "testing-the-pay-button": "Answer the question",
  "undo-audiobook-skips": "Try Undo",
  "ar-inside-a-tomb": "See the reconstruction",
  "three-platforms-two-variants": "Compare platforms",
  "percentage-points": "Compare countries",
  "camera-permission": "Open the museum guide",
  "one-sign-in-flow": "Explore the profile",
  "tree-test-or-first-click": "Compare the two tests",
};

export function isArticleFilm(id: FilmId): id is ArticleKey {
  return Object.hasOwn(exhibitAction, id);
}
export function isDecisionFilm(id: FilmId): id is EssayKey {
  return isArticleFilm(id) && !isStudy(id);
}
export const programme = (Object.keys(films) as FilmId[]).filter(isDecisionFilm);
export function hasFilm(id: string | undefined): id is FilmId {
  return !!id && Object.hasOwn(films, id);
}
export function filmTime(t: number) {
  const n = Math.max(0, Math.round(t));
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
export function filmPath(slug: FilmId) {
  if (slug === "reel") return "/#reel";
  if (slug === "redesign") return "/product-redesign#film";
  if (slug === archiveFilm) return "/craft#internationalisation-video";
  return articlePath(slug) + "#film";
}
export function filmAsset(slug: FilmId, file: string) {
  return "/films/" + slug + "/" + file;
}
export function filmSource(slug: FilmId, portrait = false) {
  return filmAsset(slug, portrait ? "mobile.mp4" : "film.mp4");
}
