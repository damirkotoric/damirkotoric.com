import type { ServiceKey } from "./services";

type Product = {
  name: string;
  line: string;
  title: string;
  headline: string;
  summary: string;
  highlight: string;
  url: string;
  service: ServiceKey;
  kind: string;
  cta: string;
  decision?: string;
  detail?: string;
  related: string;
  relatedIntro: string;
};

export const products = {
  beamy: {
    name: "Beamy",
    line: "An audiobook player for the files you own",
    title: "Beamy, an audiobook player for Apple devices",
    headline: "Your audiobooks, beautifully kept.",
    summary:
      "I built Beamy for my own audiobook collection. I wanted to switch between iPhone, iPad, Mac, Apple TV and CarPlay without losing my place.",
    highlight: "beautifully kept.",
    url: "https://getbeamy.app/",
    cta: "Visit Beamy",
    service: "mvp",
    kind: "Apple platforms",
    decision: "Why there’s no Beamy account.",
    detail:
      "I chose iCloud so listeners could sync their place without another password to remember. Their libraries stay private, and I don’t have to secure a database of login details. Keeping audiobooks off my servers also avoids the legal risk of hosting pirated copies.",
    related: "oracy",
    relatedIntro: "Years before Beamy, my friend Cipriano Freitas and I built a player for public domain audiobooks.",
  },
  donotstay: {
    name: "DoNotStay",
    line: "A second look at hotel reviews",
    title: "DoNotStay, an AI hotel review analyser",
    headline: "Would you book this room?",
    summary:
      "I used to spend 10–20 minutes reading reviews per hotel. Now I click once and get a verdict in 10 seconds. My Chrome extension finds recurring complaints and shows me the original reviews.",
    highlight: "recurring complaints",
    url: "https://donotstay.app/",
    cta: "Visit DoNotStay",
    service: "ai",
    kind: "Chrome extension",
    decision: "Keep the evidence close.",
    detail:
      "Twelve reviews mention live music. Look inside the warning to see why you might still book the hotel.",
    related: "beyondwords",
    relatedIntro: "I designed the dashboard publishers use to see how long people listen to their articles.",
  },
  rankdat: {
    name: "Rankdat",
    line: "A way to compare countries using public data",
    title: "Rankdat, interactive country rankings",
    headline: "Where does your country stand?",
    summary:
      "I built Rankdat to help people compare countries, check the units on a chart and trace each figure back to its public source.",
    highlight: "public source",
    url: "https://rankdat.org/",
    cta: "Open Rankdat",
    service: "data",
    kind: "Data platform",
    decision: "Make the comparison explicit.",
    detail:
      "How many more people volunteered in Indonesia than in New Zealand? Out of every 100 people, 57 volunteered in Indonesia and 37 in New Zealand. I put the gap of 20 percentage points right beside the two rates so you can answer that question at a glance.",
    related: "nsw-climate-data-portal",
    relatedIntro: "Before I built Rankdat, I helped researchers find and download climate data for New South Wales.",
  },
  stylespin: {
    name: "StyleSpin",
    line: "An AI photo studio for online sellers",
    title: "StyleSpin, AI product photography for clothing",
    headline: "From a hanger to a shop window.",
    summary:
      "I built a tool for clothing sellers. Give it a phone photo of an outfit and StyleSpin creates a styled product shot for an online shop.",
    highlight: "styled product shot",
    url: "https://stylespin.vercel.app/",
    cta: "Visit StyleSpin",
    service: "ai",
    kind: "Web app",
    related: "creative-ai",
    relatedIntro: "Back in 2016, I was already experimenting with a way to turn a written brief into a poster.",
  },
} satisfies Record<string, Product>;

export type ProductKey = keyof typeof products;
export const productKeys = Object.keys(products) as ProductKey[];
export function isProductKey(s: unknown): s is ProductKey {
  return typeof s === "string" && Object.hasOwn(products, s);
}
export const poster = (key: ProductKey) =>
  "/images/portfolio/" + key + "/" + key + "-poster." + (key === "beamy" ? "jpg" : "avif");
