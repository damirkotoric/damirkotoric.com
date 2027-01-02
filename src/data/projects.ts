import type { ServiceKey } from "./services";

// Keep proper names together in display type without changing the source titles.
export function projectDisplayTitle(title: string) {
  return title.replace(/North End|Zhejiang Museum/g, (name) => name.replace(" ", "\u00a0"));
}

/* Headlines lead with the product decision. Figures come from Damir’s own
 * case studies. Financing and acquisition are context for his role. */
export type ProjectEdit = {
  heading: string;
  summary: string;
  highlight: string;
  subject: string;
  outcome: string;
  category: "Product design" | "Data" | "AI" | "Culture" | "Practice";
  service: ServiceKey;
};
export const cases: Record<string, ProjectEdit> = {
  "booking-com": {
    heading: "When “Pay” didn’t mean pay.",
    summary:
      "In remote tests, people tapped Pay expecting one more chance to check the details. I led design across mobile payments, accessibility and performance at Booking.com.",
    highlight: "one more chance",
    subject: "Checkout, accessibility and experimentation",
    outcome:
      "Booking.com estimated the combined annual impact of our A/B tests across all three teams at €35M. Individual test results are confidential.",
    category: "Product design",
    service: "product",
  },
  brokerengine: {
    heading: "One mortgage. Fifteen stages.",
    summary:
      "A mortgage broker can have dozens of deals on the go. I redesigned the deal board, task lists and client conversations so brokers could see what needed attention without opening every file.",
    highlight: "what needed attention",
    subject: "Redesigning the workspace for mortgage brokers",
    outcome:
      "One of BrokerEngine’s co-founders used my designs to show Australian Finance Group where he wanted to take the product. In December 2021, AFG announced it had bought 70% of BrokerEngine.",
    category: "Product design",
    service: "product",
  },
  harvard: {
    heading: "A window into ancient Giza.",
    summary:
      "Much of the paint has worn off the tomb walls at Giza. I worked with Harvard’s Giza Project and Archimedes Digital on a phone app that shows how the carvings might have looked. We tested the prototype inside the tombs.",
    highlight: "how the carvings might have looked",
    subject: "Testing augmented reality inside the tombs of Giza",
    outcome:
      "In 2020, as travel stopped, The Guardian featured the team’s 3D scan of Meresankh III’s tomb in a collection of virtual tours of Egypt.",
    category: "Culture",
    service: "mvp",
  },
  beyondwords: {
    heading: "An editor for the\u00a0spoken word.",
    summary:
      "Publishers turn articles into audio in BeyondWords. I designed the system behind the voice editor, the publishing flow and a dashboard for understanding what people listen to.",
    highlight: "voice editor",
    subject: "A voice editor and design system for AI publishing",
    outcome:
      "A single component library now connected the work of composing an article, publishing audio and understanding how it performed.",
    category: "AI",
    service: "ai",
  },
  nametag: {
    heading: "From early alpha to 60,000 users.",
    summary:
      "As the sole designer, I took Nametag from an early prototype to a Chrome extension that put digital collections on social profiles. We made signing in and signing up one decision.",
    highlight: "sole designer",
    subject: "Taking a social product from alpha to launch",
    outcome:
      "Nametag raised a $2M seed round and reached 60,000 users. It held a 4.9-star Chrome Web Store rating before the service closed.",
    category: "Product design",
    service: "mvp",
  },
  "nsw-climate-data-portal": {
    heading: "A small part of a\u00a0very big dataset.",
    summary:
      "The NSW Government needed to share petabytes of climate data. Researchers, emergency services and residents each needed a way to find and download just the part that mattered to them.",
    highlight: "petabytes",
    subject: "Making climate data usable at regional scale",
    outcome:
      "I tested the structure and homepage remotely with 20 target users. In the tree test, people found the right branch 71% of the time. On the homepage, they completed 80% of the first-click tasks. The tasks differed, so these scores tell us where to investigate. They can’t measure an improvement between versions.",
    category: "Data",
    service: "data",
  },
  "gsq-open-data-portal": {
    heading: "Geology at the scale of a field trip.",
    summary:
      "A surveyor on a remote site has one bar of reception. The team in the city has dual monitors and a fibre connection. I researched how both use geological data, then designed and tested Queensland’s portal so they could choose files in the field and download them back at the office.",
    highlight: "choose files in the field and download them back at the office",
    subject: "Researching, designing and testing Queensland’s geological data portal",
    outcome:
      "I took the design from stakeholder meetings to a clickable prototype in under 40 hours using Queensland’s existing design system.",
    category: "Data",
    service: "data",
  },
  envato: {
    heading: "From paper sketches to a live landing page.",
    summary:
      "At Envato we launched the Layers landing page with Obox in five days. I also redesigned app registration for the Envato Market API, which developers have used to build 30+ apps.",
    highlight: "30+ apps",
    subject: "A five-day sprint to launch the Layers landing page",
    outcome:
      "The Layers page went live in five days. Developers have built more than 30 apps with the redesigned Envato Market API.",
    category: "Practice",
    service: "product",
  },
  "creative-ai": {
    heading: "Designing with AI in 2016.",
    summary:
      "I joined a team in Berlin exploring how a few words could become a poster, a website or a starting point for a designer. We wanted the person using it to stay in control of the result.",
    highlight: "stay in control",
    subject: "An early text-to-design tool",
    outcome: "Working prototypes made an unfamiliar kind of creative interaction concrete enough to test.",
    category: "AI",
    service: "ai",
  },
  "resell-calendar": {
    heading: "A calendar people signed up for.",
    summary:
      "I worked with the founder and engineers at SapientPro to bring a resale community to life. Raffles needed to explain an opportunity just as clearly after the last entry was claimed.",
    highlight: "after the last entry",
    subject: "An information service for a resale community",
    outcome: "Over 14,000 people signed up for the newsletter in the first year after launch.",
    category: "Product design",
    service: "mvp",
  },
};

export const archiveCategories: Record<string, ProjectEdit["category"]> = {
  "boston-north-end": "Culture",
  "zhejiang-museum-ar": "Culture",
  "teaching-at-general-assembly": "Practice",
  orpheus: "Culture",
};
export const featuredSlugs = [
  "booking-com",
  "harvard",
  "envato",
  "beyondwords",
  "nametag",
  "nsw-climate-data-portal",
];
