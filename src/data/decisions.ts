import type { EraKey } from "@/data/era-notes";
// Each entry has one home. A short note lives beside the project that
// explains it. A longer piece gets its own route and a link back to the work.
export const topics = {
  start: "Onboarding",
  find: "Finding & organising",
  respond: "Interaction design",
  data: "Data & AI",
  scale: "Design systems",
} as const;
export type Topic = keyof typeof topics;
type Entry = {
  project: string;
  era?: EraKey;
  topic: Topic;
  title: string;
  summary: string;
  highlight?: string;
  note?: string;
  artAlt?: string;
  original?: string;
};

export const decisions = {
  "undo-audiobook-skips": {
    project: "beamy",
    topic: "respond",
    title: "Rewind two extra seconds on Undo.",
    summary:
      "After an accidental skip, landing mid-sentence can leave you wondering if you’re back in the right place. I replay the last few words so you can pick up the thread of the story.",
    highlight: "replay the last few words",
  },
  "a-queue-for-large-downloads": {
    project: "gsq-open-data-portal",
    topic: "find",
    title: "Choose files in the field. Download them later.",
    summary: "I gave surveyors a queue so they could choose files in the field and download them back at the office.",
    note: "Imagine finding the geological maps you need on a patchy connection in outback Queensland. Downloading them could take hours. I put a queue beside search so surveyors could save their selection and start the download back at the office.",
    original: "/images/portfolio/gsq/downloads.avif",
    artAlt: "Three datasets selected for download, with individual files listed under each dataset.",
  },
  "pin-or-like-a-loan": {
    project: "brokerengine",
    topic: "find",
    title: "Keep pins separate from favourites.",
    summary: "I gave brokers separate controls for liking a loan and pinning it to the top of the list.",
    note: "A loan you like might be a poor fit for today’s client. I gave each loan a heart for favourites and a pin to keep it at the top. Brokers could change their shortlist without losing their favourites.",
    original: "/images/portfolio/brokerengine/home-loans.avif",
    artAlt: "Home loans grouped under Pinned and Liked, with a pin and a heart beside each loan.",
  },
  "evidence-in-ai-reviews": {
    project: "donotstay",
    topic: "data",
    title: "Let travellers read past the warning.",
    summary:
      "You have an early flight. DoNotStay scans the reviews of a hotel you like and flags live music until 11 pm. Would you book somewhere else?",
    highlight: "live music until 11 pm",
    artAlt: "A 9.2 guest rating beside a warning about live music until 11 pm. Twelve of 126 reviews mention the music.",
  },
  "camera-permission": {
    era: "museum",
    project: "zhejiang-museum-ar",
    topic: "start",
    title: "Show the tour before asking for camera access.",
    summary:
      "The guide at Zhejiang University Museum uses your camera to recognise a painting. I showed visitors what they could learn about it while their camera was still off.",
    highlight: "while their camera was still off",
  },
  "tune-an-idea": {
    era: "creative",
    project: "creative-ai",
    topic: "data",
    title: "Lock one influence. Play with the rest.",
    summary:
      "In the Ideaverse prototype, designers could lock individual sliders while exploring a new mix of visual references.",
    note: "How would a car inspired by Apple look with a little more Porsche? In our Ideaverse prototype, each visual influence had a slider. I added a lock to each one so a designer could keep Apple’s influence steady while turning up Porsche’s.",
    original: "/images/portfolio/creative-ai/ideaverse-finetune.avif",
    artAlt: "The Apple and Parametricism sliders are locked. The Porsche slider is free to move beside a board of design references.",
  },
  "ar-inside-a-tomb": {
    project: "harvard",
    topic: "respond",
    title: "Overlay the colour on the carving.",
    summary:
      "I used the stone itself as a reference. Visitors could hold up a phone to compare the carving with the colours Egyptologists think it once had.",
    highlight: "the stone itself",
  },
  "percentage-points": {
    project: "rankdat",
    topic: "data",
    title: "Label the gap between countries.",
    summary:
      "Rankdat lets you compare volunteering rates across 45 countries. I marked the gap between the bars so you can see how far apart the rates are without doing the maths.",
    highlight: "how far apart",
    artAlt: "A yellow bracket marks the 20 percentage point gap between Indonesia at 57% and New Zealand at 37%.",
  },
  "watch-bookmark": {
    project: "beamy",
    topic: "respond",
    title: "Keep the bookmark clear of your finger.",
    summary:
      "In this Apple Watch preview, the bookmark moves to the side your finger leaves free.",
    note: "In this Apple Watch preview, you hold the book cover to save your place. On my left wrist, my right index finger hid the bookmark as it filled up. I used the watch’s wrist setting to move it to the other side. Switch wrists below to see it move.",
  },
  "one-sign-in-flow": {
    project: "nametag",
    topic: "start",
    title: "Give collectors a temporary username.",
    summary:
      "Nametag released digital art in limited runs. You could claim a piece before choosing the name other collectors would see.",
    highlight: "claim a piece",
    artAlt: "SpaceAlien19 has a temporary name and a live Nametag profile that’s 20% complete.",
  },
  "buying-and-receiving": {
    project: "krakatoa",
    topic: "respond",
    title: "Track payments by order and transfers by item.",
    summary:
      "I grouped payments by order and showed transfer status on each game item.",
    note: "A player could buy several game items in one order, then move them between Krakatoa and Steam one at a time. I kept a single receipt for the order and put “Transferable” beside each item that was ready to move.",
    original: "/images/portfolio/krakatoa/dashboard-1.avif",
    artAlt: "Purchases lists one payment per order. The Items list shows Wild Child and Blizzard Marbleized marked Transferable.",
  },
  "three-platforms-two-variants": {
    era: "nametag",
    project: "nametag",
    topic: "scale",
    title: "Three platforms. Two sets of controls.",
    summary:
      "I was the only designer at Nametag. While we explored mobile apps, I shared one set of controls across web and Android and made a separate set for iOS.",
    highlight: "one set of controls across web and Android",
  },
  "listening-without-an-account": {
    project: "beamy",
    topic: "start",
    title: "Skip sign-up and sync with iCloud.",
    summary:
      "I used the listener’s existing iCloud account so they could open their first book without creating a password.",
    note: "You can open a book in Beamy without signing up. There’s no Beamy server. Your books and listening position sync through your iCloud account, so you can switch devices without sending me a copy of your library.",
  },
  "keep-the-task-list-visible": {
    project: "brokerengine",
    topic: "find",
    title: "What does a broker need on a call?",
    summary: "I pulled the loan amount, lender and key dates into the task so a broker could check them during a call.",
    note: "Open “Call New Lead” and you can see the loan amount, the lender and when settlement is due. I kept the client’s correspondence in the full deal. That left room for the broker to see the next task while wrapping up the call.",
    original: "/images/portfolio/brokerengine/tasks.avif",
    artAlt: "Call New Lead is selected. A small card beside the queue shows a $450,000 loan with ANZ and the finance and settlement dates.",
  },
  "the-location-is-the-key": {
    project: "storyverse",
    topic: "find",
    title: "Unlock each story where it happened.",
    summary: "I put the pin on the map and saved the story for the moment the reader arrived.",
    note: "Imagine a witness says, “From my window I saw the car turn the corner.” You stand outside the house and notice a wall blocks the view. In my Storyverse concept, the map leads you there before you can read the story. That excludes anyone who can’t make the trip, so I’d save it for stories where seeing the place changes what you believe.",
  },
} as const satisfies Record<string, Entry>;

export type DecisionKey = keyof typeof decisions;
export type Decision = Entry & { slug: DecisionKey };
export const decisionKeys = Object.keys(decisions) as DecisionKey[];
export const decisionList: Decision[] = decisionKeys.map((slug) => ({ slug, ...decisions[slug] }));
export type EssayKey = {
  [K in DecisionKey]: (typeof decisions)[K] extends { note: string } ? never : K;
}[DecisionKey];
export const essays = decisionList.filter((d): d is Decision & { slug: EssayKey } => !d.note);
export function decisionFor(slug: string) {
  return decisionList.find((d) => d.slug === slug);
}
export function decisionsForProject(project: string) {
  return decisionList.filter((d) => d.project === project);
}
export function essayFor(slug: string) {
  return essays.find((d) => d.slug === slug);
}
