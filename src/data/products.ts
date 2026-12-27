import type { ServiceKey } from "./services";

type Product = {
  name: string;
  year: string;
  line: string;
  title: string;
  headline: string;
  summary: string;
  highlight: string;
  url: string;
  service: ServiceKey;
  kind: string;
  cta: string;
  store?: string;
  demo: string;
  decision?: string;
  detail?: string;
  related: string;
  relatedIntro: string;
};

export const products = {
  beamy: {
    name: "Beamy",
    year: "2026–present",
    line: "An audiobook player for the files you own",
    title: "Beamy, an audiobook player for Apple devices",
    headline: "One library across your Apple devices.",
    summary:
      "I built Beamy to play my own audiobook files. Add an MP3, an M4B or a folder of chapters. Start listening on your iPhone and pick up where you left off on your Mac.",
    highlight: "One library",
    url: "https://getbeamy.app/",
    cta: "Visit Beamy",
    store: "https://apps.apple.com/app/id6825644259",
    demo: "Try the player",
    service: "mvp",
    kind: "Apple platforms",
    decision: "No Beamy account. No Beamy server.",
    detail:
      "Your books and bookmarks live in your own iCloud account. When you pause on your iPhone, Beamy saves your place there too. That’s how your Mac knows where to start.",
    related: "oracy",
    relatedIntro: "Years before Beamy, my friend Cipriano Freitas and I built a player for public domain audiobooks.",
  },
  donotstay: {
    name: "DoNotStay",
    year: "2026–present",
    line: "A Chrome extension that flags recurring complaints in hotel reviews",
    title: "DoNotStay, an AI hotel review analyser",
    headline: "Would you book this room?",
    summary:
      "I built DoNotStay because I was spending 10–20 minutes reading reviews for each hotel. My Chrome extension uses AI to flag recurring complaints in about 10 seconds and shows you what guests actually wrote.",
    highlight: "recurring complaints",
    url: "https://donotstay.app/",
    cta: "Visit DoNotStay",
    store: "https://chromewebstore.google.com/detail/donotstay/hpcibhenhfikfdlegphjecnhepomieea",
    demo: "See a sample review",
    service: "ai",
    kind: "Chrome extension",
    decision: "A 9.2 rating and a noise warning.",
    detail:
      "Guests gave the hotel 9.2 out of 10 overall. DoNotStay looks for problems in their comments. Here, twelve mentions of evening music raise a question for anyone with an early flight. Would a different room help?",
    related: "beyondwords",
    relatedIntro: "For another AI product, I designed the tools publishers use to turn articles into audio and see how long people listen.",
  },
  rankdat: {
    name: "Rankdat",
    year: "2025–present",
    line: "Country rankings you can trace back to the source",
    title: "Rankdat, interactive country rankings",
    headline: "Where does your country stand?",
    summary:
      "I built Rankdat to help people compare countries, check the units on a chart and trace each figure back to its public source.",
    highlight: "public source",
    url: "https://rankdat.org/",
    cta: "Open Rankdat",
    demo: "Compare countries",
    service: "data",
    kind: "Data platform",
    decision: "How far apart are two countries?",
    detail:
      "Take volunteering. In 2019, 57 people in every 100 volunteered through an organisation in Indonesia, compared with 37 in New Zealand. I put the difference right below the bars so you can compare any pair at a glance.",
    related: "nsw-climate-data-portal",
    relatedIntro: "Before I built Rankdat, I helped researchers find and download climate data for New South Wales.",
  },
  stylespin: {
    name: "StyleSpin",
    year: "2025–2026",
    line: "An AI photo studio for online sellers",
    title: "StyleSpin, AI product photography for clothing",
    headline: "From a hanger to a shop window.",
    summary:
      "I built StyleSpin so clothing sellers could turn a phone photo of an outfit into a styled product shot for their shop. I stopped developing it in 2026.",
    highlight: "styled product shot",
    url: "https://stylespin.vercel.app/",
    cta: "Visit StyleSpin",
    demo: "Compare photos",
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
