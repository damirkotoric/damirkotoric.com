import type { EraKey } from "@/data/era-notes";
// Each entry has one home. A short note lives beside the project that
// explains it. A longer piece gets its own route and a link back to the work.
export const topics = {
  start: "Onboarding",
  find: "Navigation",
  respond: "Feedback",
  data: "Data & AI",
  scale: "Design systems",
  learn: "Research",
} as const;
export type Topic = keyof typeof topics;
type Entry = { project: string; era?: EraKey; topic: Topic; title: string; summary: string; highlight?: string; note?: string };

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
    title: "Use one filter layout for deals and tasks.",
    summary:
      "Brokers switch between a deal board and a task list. I kept field names on the left and values on the right, so brokers only had to learn the layout once.",
    highlight: "values on the right",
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
    topic: "find",
    title: "Put the stories on the bronze map.",
    summary:
      "I used the bronze map in North Square as the starting point for exploring Boston’s North End.",
    note: "I wanted visitors to look at the map in the pavement together. In my prototype, pointing a phone at the bronze brings up story markers. I kept a separate street map for people exploring beyond the square.",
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
      "I wanted readers to be able to swap the countries in a comparison. The gap between 37% and 57% stays at 20 percentage points whichever country comes first.",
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
    title: "Mirror the controls. Leave the photos alone.",
    summary:
      "For Arabic readers, I reversed the reading order and the navigation arrows. I left the archive’s photographs and manuscripts untouched so people see the originals as they were made.",
    highlight: "photographs and manuscripts",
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
    note: "On my left wrist, my right index finger covered the bookmark as I held the book cover. Now Beamy uses the watch’s wrist setting. The bookmark fills on the left for me and on the right for someone wearing the watch on their right wrist. It flies into the menu once you lift your finger.",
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
