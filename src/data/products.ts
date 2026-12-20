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
};

export const products = {
  beamy: {
    name: "Beamy",
    line: "An audiobook player for the files you own",
    title: "Beamy, an audiobook player for Apple devices",
    headline: "Your books, right where you left them.",
    summary:
      "I built an audiobook player for iPhone, iPad, Mac, Apple TV and CarPlay. The files are yours. Your place in each book syncs through your own iCloud.",
    highlight: "your own iCloud",
    url: "https://getbeamy.app/",
    cta: "Visit Beamy",
    service: "mvp",
    kind: "Apple platforms",
    decision: "Why there’s no Beamy account.",
    detail:
      "You already have a library of books and a place to store them. Beamy uses your iCloud to keep listening progress in sync, so there’s no password to create before you hear a word. Try three books free, then pay once.",
    related: "oracy",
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
  },
  rankdat: {
    name: "Rankdat",
    line: "A way to compare countries using public data",
    title: "Rankdat, interactive country rankings",
    headline: "Where does your country stand?",
    summary:
      "I built Rankdat to help people compare countries, check the units on a chart and trace each figure back to its public source.",
    highlight: "public source",
    url: "https://rankdat-io.vercel.app/",
    cta: "Open Rankdat",
    service: "data",
    kind: "Data platform",
    decision: "Make the comparison explicit.",
    detail:
      "57% is a rate. The distance from 37% to 57% is 20 percentage points. Those are different things to put on an axis. I wanted the chart to say exactly which question it was answering and keep the original numbers close by.",
    related: "nsw-climate-data-portal",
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
  },
} satisfies Record<string, Product>;

export type ProductKey = keyof typeof products;
export const productKeys = Object.keys(products) as ProductKey[];
export function isProductKey(s: unknown): s is ProductKey {
  return typeof s === "string" && Object.hasOwn(products, s);
}
export const poster = (key: ProductKey) =>
  "/images/portfolio/" + key + "/" + key + "-poster." + (key === "beamy" ? "jpg" : "avif");
