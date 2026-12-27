import type { EraKey } from "@/data/era-notes";
// Each entry has one home. A short note lives beside the project that
// explains it. A longer piece gets its own route and a link back to the work.
export const topics = {
  start: "Onboarding",
  find: "Finding & organising",
  respond: "Interaction design",
  data: "Data & AI",
  scale: "Design systems",
  learn: "Research",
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
  "camera-permission": {
    era: "museum",
    project: "zhejiang-museum-ar",
    topic: "start",
    title: "Show the magic before asking for the camera.",
    summary:
      "I put a short demo before the camera prompt. Visitors see a painting come to life and know why the museum guide needs access to their camera.",
    highlight: "before the camera prompt",
  },
  "three-platforms-two-variants": {
    era: "nametag",
    project: "nametag",
    topic: "scale",
    title: "Give iOS its own controls.",
    summary:
      "I shared one set of controls across web and Android. Keeping iOS separate let me follow Apple’s conventions without drawing every button three times.",
    highlight: "Keeping iOS separate",
  },
  "testing-the-pay-button": {
    project: "booking-com",
    topic: "learn",
    title: "Ask when travellers expect to be charged.",
    summary:
      "Some travellers tapped Pay expecting one last review. In the next test I’d pause just before the tap and ask when they think the money will leave their account.",
    highlight: "pause just before the tap",
  },
  "evidence-in-ai-reviews": {
    project: "donotstay",
    topic: "data",
    title: "Show the review behind each warning.",
    summary:
      "The AI recommends a garden room. How does it know? I put the guest’s exact words one tap away so travellers can judge the advice for themselves.",
    highlight: "one tap away",
  },
  "filters-in-a-busy-workflow": {
    project: "brokerengine",
    topic: "find",
    title: "Show which filters are active.",
    summary:
      "A broker checking CommBank tasks due in the next seven days is looking at a fraction of their work. I marked each active filter with a blue dot and put the count beside Clear.",
    highlight: "marked each active filter",
    artAlt: "The Due filter is open with In Next 7 Days checked and a blue dot beside Due.",
  },
  "saved-filters-first": {
    project: "brokerengine",
    topic: "find",
    title: "Put saved searches at the top.",
    summary: "I put saved searches above the individual filters on the deal board.",
    note: "How big is a big loan? A broker who checks “Big loans & urgent” every morning shouldn’t have to remember the dollar cut-off. I put saved filters above the individual fields so they could run that search by name.",
    original: "/images/portfolio/brokerengine/deals-filters-open.avif",
    artAlt: "The open Saved Filters menu includes Big loans & urgent with five matches and controls to edit or delete it.",
  },
  "keep-the-task-list-visible": {
    project: "brokerengine",
    topic: "find",
    title: "Open a task beside the queue.",
    summary: "I kept the task list visible while a broker checked the details of a deal.",
    note: "A broker about to call a new lead needs the deal details. I put them on the right and kept “Call New Lead” highlighted in the queue on the left. When the call ends, the next job is still in sight.",
    original: "/images/portfolio/brokerengine/tasks.avif",
    artAlt: "Call New Lead is highlighted in the Critical list. The selected task and its linked deal appear alongside it.",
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
  "recognise-a-note": {
    project: "brokerengine",
    topic: "respond",
    title: "Make a note look like a sticky note.",
    summary: "I turned the editor yellow as soon as a broker started a note.",
    note: "Comments and notes shared the same writing tools. Once you start typing, the prompt disappears. I kept the Note label in the toolbar and turned the whole field yellow on focus, so the distinction lasted through the last word.",
    original: "/images/portfolio/brokerengine/compose-component.avif",
    artAlt: "The Comment editor has a white background. The Note editor underneath is yellow before a word has been typed.",
  },
  "one-sign-in-flow": {
    project: "nametag",
    topic: "start",
    title: "Combine sign-in and sign-up.",
    summary:
      "People remember their email address more readily than whether they’ve signed up. I used a single entry screen and let Nametag check for an existing account.",
    highlight: "check for an existing account",
  },
  "a-bronze-map": {
    project: "boston-north-end",
    topic: "start",
    title: "Does the app keep my photos?",
    summary:
      "Before asking for camera access, I explained what happened to the images. Location needed a different explanation.",
    note: "A visitor pointing a phone down a busy street might wonder who gets to see the pictures. Before asking for camera access, I explained that the images stayed private. I gave location its own screen because the answer was different. The app used your location to find nearby stories and saved it with a story you wrote. You could confirm the location before sharing.",
    original: "/images/portfolio/boston-north-end/permissions.jpg",
    artAlt: "Two screens from the Boston prototype explain what the camera sees and when a location is saved.",
  },
  "semantic-colours": {
    project: "beyondwords",
    topic: "scale",
    title: "Name colours by what they do.",
    summary:
      "A link and a button can share the same purple. I gave their colours separate names so we could change one without changing the other.",
    highlight: "separate names",
  },
  "percentage-points": {
    project: "rankdat",
    topic: "data",
    title: "Show the gap in percentage points.",
    summary:
      "A gap of 20 percentage points means 20 more volunteers in every hundred people. I marked that distance between the two bars so readers could see it directly.",
    highlight: "20 percentage points",
  },
  "after-the-last-entry": {
    project: "resell-calendar",
    topic: "respond",
    title: "Give the draw its own screen.",
    summary:
      "When a raffle closes, the winner may still be unknown. I designed a screen for that wait so entrants know how they’ll hear the result.",
    highlight: "a screen for that wait",
  },
  "tree-test-or-first-click": {
    project: "nsw-climate-data-portal",
    topic: "learn",
    title: "Test the labels before the layout.",
    summary:
      "I tested the navigation as a list of words first. Then I watched where people clicked on the homepage. That helped me tell which labels to rewrite and which links to make easier to spot.",
    highlight: "a list of words",
  },
  "right-to-left-layouts": {
    project: "orpheus",
    topic: "scale",
    title: "Browsing the same archive in English and Arabic.",
    summary:
      "Imagine showing a colleague the doorway on the left of a monastery photo. You’re browsing the Orpheus archive in English. They’re reading in Arabic. The navigation follows each reader’s language, but you can both point to the same doorway.",
    highlight: "navigation follows each reader’s language",
  },
  "the-cost-of-a-good-photo": {
    project: "stylespin",
    topic: "data",
    title: "Keep the original beside the AI photo.",
    summary:
      "I’d pair the generated styling shot with the original so shoppers can check the cut of the garment.",
    note: "I’d use the generated photo to show how to wear the jumper. For a listing, I’d keep the original alongside it. The sleeve bunches up on the model, which makes it hard to judge the length.",
  },
  "ar-inside-a-tomb": {
    project: "harvard",
    topic: "learn",
    title: "Overlay the colour on the carving.",
    summary:
      "I used the stone itself as a reference. Visitors could hold up a phone to compare the carving with the colours Egyptologists think it once had.",
    highlight: "the stone itself",
  },
  "watch-bookmark": {
    project: "beamy",
    topic: "respond",
    title: "Keep the bookmark clear of your finger.",
    summary:
      "I used the Apple Watch wrist setting to put the bookmark where the listener can see it fill up.",
    note: "On my left wrist, my right index finger covered the bookmark as I held the book cover. Now Beamy uses the watch’s wrist setting. The bookmark fills on the left for me and on the right for someone wearing the watch on their right wrist. As soon as it fills, Beamy saves your place and the bookmark flies into the menu.",
  },
  "a-queue-for-large-downloads": {
    project: "gsq-open-data-portal",
    topic: "find",
    title: "Give downloads a place of their own.",
    summary: "I gave surveyors a queue so they could choose files in the field and download them back at the office.",
    note: "A surveyor might find a useful file hours before they have a reliable connection. I put a download queue beside search so they could collect files in the field and download them later without repeating the search.",
  },
  "listening-without-an-account": {
    project: "beamy",
    topic: "start",
    title: "Skip sign-up and sync with iCloud.",
    summary:
      "I used the listener’s existing iCloud account so they could open their first book without creating a password.",
    note: "I used iCloud to sync listening progress. That let me take sign-up out of the way so listeners could go straight to adding their first book.",
  },
  "the-last-collectible": {
    project: "nametag",
    topic: "respond",
    title: "Explain why a claim failed.",
    summary:
      "I gave each claim state its own message so people could tell whether it was worth trying again.",
    note: "Someone else can claim the last item while you’re looking at it. I gave each state its own message. A disconnected wallet means you can reconnect and try again. A sold-out or expired drop means you can stop trying.",
  },
  "a-seat-in-the-test": {
    era: "research",
    project: "envato",
    topic: "learn",
    title: "Let the team sit in on the test.",
    summary:
      "I let the team watch interviews live and ask questions privately so the participant could talk to just one interviewer.",
    note: "I let colleagues watch interviews live and send questions privately. The participant had one person to talk to, and I could decide which questions were worth interrupting for.",
  },
  "tune-an-idea": {
    era: "creative",
    project: "creative-ai",
    topic: "data",
    title: "Let designers save a version before experimenting.",
    summary:
      "I gave designers a way to keep a promising result before trying a different direction.",
    note: "In Ideaverse, designers could save an image, tweak it and compare versions with a teammate. I wanted them to feel free to experiment without losing the version they liked.",
  },
  "the-third-course": {
    project: "cosmitto",
    topic: "start",
    title: "Offer the upgrade on course three.",
    summary:
      "I tied the upgrade to the moment a training provider wanted to list more than two courses.",
    note: "I let providers list two courses before asking them to choose a bigger plan. By the third, they could weigh the subscription price against the value of putting that course in front of buyers.",
  },
  "one-player-two-themes": {
    era: "oracy",
    project: "oracy",
    topic: "scale",
    title: "Keep Play in the same place after dark.",
    summary:
      "In Oracy, the player changed with the light. Its controls stayed where a listener’s fingers knew to find them.",
    note: "When the screen dimmed for night listening, we kept the cover, timeline and controls in place. Someone reaching for Pause in the dark could trust their muscle memory.",
  },
  "buying-and-receiving": {
    project: "krakatoa",
    topic: "respond",
    title: "Track purchases and transfers separately.",
    summary:
      "I split purchases from transfers so buyers could see what they’d paid for and what had reached Steam.",
    note: "Payment can clear before an item arrives in Steam. I gave receipts and transfers separate places in the dashboard so a buyer could check delivery even after the purchase was complete.",
  },
  "the-location-is-the-key": {
    project: "storyverse",
    topic: "find",
    title: "Unlock each story where it happened.",
    summary: "I put the pin on the map and saved the story for the moment the reader arrived.",
    note: "In this concept, the map shows a pin. The story opens when you get there and can see what the writer saw. That leaves out people who can’t visit, so I’d reserve it for stories where the setting matters.",
  },
  "teach-the-handoff": {
    era: "teaching",
    project: "teaching-at-general-assembly",
    topic: "learn",
    title: "Let students lead the next workshop.",
    summary:
      "I had students lead their own sessions so I could see how they managed the room.",
    note: "A finished diagram tells me very little about how someone handled a quiet room or a difficult question. After we practised together, I stepped back and watched the students lead their own design sprints.",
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
