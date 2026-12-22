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
type Entry = { project: string; topic: Topic; title: string; summary: string; highlight?: string; note?: string };

export const decisions = {
  "undo-audiobook-skips": {
    project: "beamy",
    topic: "respond",
    title: "An undo button for your ears.",
    summary:
      "Skip a chapter by mistake? Beamy takes you back to where you were, then rewinds two more seconds so you hear the last few words again.",
    highlight: "where you were",
  },
  "camera-permission": {
    project: "zhejiang-museum-ar",
    topic: "start",
    title: "Show the magic before asking for the camera.",
    summary:
      "A museum needs the camera to bring a painting to life. A first-time visitor has no reason to know that yet.",
    highlight: "bring a painting to life",
  },
  "three-platforms-two-variants": {
    project: "nametag",
    topic: "scale",
    title: "Three platforms. Two sets of components.",
    summary:
      "As the only designer on Nametag, I needed a way to keep web, Android and iOS in sync without drawing everything three times.",
    highlight: "in sync",
  },
  "testing-the-pay-button": {
    project: "booking-com",
    topic: "learn",
    title: "The question behind a tap on Pay.",
    summary:
      "People tapped the button in my prototype. The most useful part of the test was hearing what they thought would happen next.",
    highlight: "happen next",
  },
  "evidence-in-ai-reviews": {
    project: "donotstay",
    topic: "data",
    title: "How noisy is “noisy”?",
    summary:
      "Your hotel scores 9.2. Tomorrow you have a 6 am flight. One sentence in a guest review could change which room you book.",
    highlight: "One sentence",
  },
  "filters-in-a-busy-workflow": {
    project: "brokerengine",
    topic: "find",
    title: "Where did the filters go?",
    summary:
      "A mortgage broker moves between a board and a list. I wanted filtering a deal to feel like the same task in both views.",
    highlight: "the same task",
  },
  "one-sign-in-flow": {
    project: "nametag",
    topic: "start",
    title: "Do I already have an account?",
    summary:
      "People can remember which email they use and still forget whether they’ve signed up. We let them start with the bit they know.",
    highlight: "the bit they know",
  },
  "a-bronze-map": {
    project: "boston-north-end",
    topic: "find",
    title: "The map was already there.",
    summary:
      "North Square has a bronze map set into the pavement. I used it as the starting point for discovering local stories.",
    note: "I could put a second map on the phone. In the square itself, I wanted people to look down at the bronze one together. My prototype placed story markers over the cast when someone pointed their camera at it. That made standing in the square part of the experience. A separate street map still worked for exploring the wider neighbourhood.",
  },
  "semantic-colours": {
    project: "beyondwords",
    topic: "scale",
    title: "Which purple is this?",
    summary:
      "A designer can point to a swatch. An engineer needs to know what happens to that swatch when a button changes state.",
    highlight: "changes state",
  },
  "percentage-points": {
    project: "rankdat",
    topic: "data",
    title: "Twenty points or fifty-four per cent?",
    summary:
      "Two countries, two volunteering rates and two correct answers. The unit changes the story a chart tells.",
    highlight: "two correct answers",
  },
  "after-the-last-entry": {
    project: "resell-calendar",
    topic: "respond",
    title: "The raffle is over. Now what?",
    summary:
      "A link keeps travelling after the last entry sells. A late visitor and someone who entered both need a useful answer.",
    highlight: "after the last entry",
  },
  "tree-test-or-first-click": {
    project: "nsw-climate-data-portal",
    topic: "learn",
    title: "Was it the label or the layout?",
    summary:
      "If a researcher can’t find the climate data they need, a prettier homepage might leave the real problem untouched.",
    highlight: "real problem",
  },
  "right-to-left-layouts": {
    project: "orpheus",
    topic: "scale",
    title: "Which side does a collection start on?",
    summary:
      "An archive can hold an Arabic manuscript, a Greek title and an English description. The interface has to make room for all three.",
    highlight: "all three",
  },
  "the-cost-of-a-good-photo": {
    project: "stylespin",
    topic: "data",
    title: "Is it still the same jumper?",
    summary:
      "A more convincing product photo can make a worse listing. The garment a shopper sees has to match the one that arrives.",
    note: "I’d happily use the picture on the right to suggest how to wear this jumper. To sell it, I’d keep the original alongside it. Look at the neckline, the cuffs and what happened to the shoes.",
  },
  "ar-inside-a-tomb": {
    project: "harvard",
    topic: "learn",
    title: "What colour were the carvings?",
    summary:
      "A digital reconstruction of ancient colour had to make sense to someone standing in front of the original carvings at Giza.",
    highlight: "original carvings",
  },
  "watch-bookmark": {
    project: "beamy",
    topic: "respond",
    title: "My finger was in the way.",
    summary:
      "I’d given a bookmark the shortest path to the menu. Then I tried it on my wrist.",
    note: "In Beamy, you hold the book cover to save your place. I put the little bookmark just below the three dots so it only had a short way to travel. On my left wrist, my right index finger hid it as it filled up. Now Beamy reads the wrist setting on Apple Watch. The bookmark fills on the left for me, on the right for someone wearing it on their right wrist. It waits until I lift my finger to fly into the menu.",
  },
  "a-queue-for-large-downloads": {
    project: "gsq-open-data-portal",
    topic: "find",
    title: "Give downloads a place of their own.",
    summary: "A surveyor may collect several geological files before getting back to a reliable connection.",
    note: "Finding a file and downloading it can happen hours apart. I put a download manager alongside search so the collection of files had a home of its own. That adds a place to learn in the interface. In return a surveyor can separate the decision about which files matter from the decision about when to move them.",
  },
  "listening-without-an-account": {
    project: "beamy",
    topic: "start",
    title: "One less account to create.",
    summary:
      "A personal library already belongs to the listener. Why put a new password between them and the first chapter?",
    note: "I use the listener’s iCloud to sync their place between Apple devices. There’s no Beamy account to create before trying a book. It’s a deliberate limit on where that sync works. For a listener who starts a chapter on a Mac and finishes it on an iPhone, the only account involved is one they already use.",
  },
  "the-last-collectible": {
    project: "nametag",
    topic: "respond",
    title: "Two people. One last collectible.",
    summary:
      "The button offered Claim when the page loaded. Someone else could take the last item before you tapped.",
    note: "I designed the states of the Claim Box together. A disconnected wallet needs a next step. An expired drop needs an explanation. A successful claim should make it clear that you already own the item. On a wall of screens the differences look small. To the person deciding whether to try again, they’re the whole interface.",
  },
  "a-seat-in-the-test": {
    project: "envato",
    topic: "learn",
    title: "Let the team sit in on the test.",
    summary:
      "Researchers could watch a customer struggle. I wanted the people making the product to see the same moment.",
    note: "I used a live video stream for observers and Slack for their questions. The team could ask about a confusing moment while it was still fresh, and the participant could continue speaking to one interviewer. The facilitator still had to decide which questions were worth interrupting for.",
  },
  "tune-an-idea": {
    project: "creative-ai",
    topic: "data",
    title: "Keep the promising part.",
    summary:
      "When one generated idea comes close, starting over with a blank prompt costs the designer something.",
    note: "In the Ideaverse prototype, a designer could collect a direction, adjust it with controls and keep versions to discuss with a teammate. I wanted experimentation to feel reversible. We could test that interaction in 2016. The models still couldn’t make the work we wanted consistently enough to launch.",
  },
  "the-third-course": {
    project: "cosmitto",
    topic: "start",
    title: "The third course changes the decision.",
    summary:
      "A training provider could start with two listings. A third gave the upgrade a very specific meaning.",
    note: "A new provider has plenty to do before thinking about a subscription. I designed a path to a larger plan for providers ready to list more than two courses. The question becomes concrete at that point. Is putting the next course in front of buyers worth the price of the upgrade?",
  },
  "one-player-two-themes": {
    project: "oracy",
    topic: "scale",
    title: "Keep Play in the same place after dark.",
    summary:
      "In Oracy, the player changed with the light. Its controls stayed where a listener’s fingers knew to find them.",
    note: "We gave the player an automatic dark appearance. The book cover, the position in the chapter and the playback controls keep the same arrangement as the background changes. It’s a small part of the listening experience that Cipriano Freitas and I built together.",
  },
  "buying-and-receiving": {
    project: "krakatoa",
    topic: "respond",
    title: "Bought and received are two different things.",
    summary:
      "A marketplace can finish a purchase before the item reaches someone’s account on another platform.",
    note: "I gave purchases and transfers separate places in the account dashboard. A buyer looking for a receipt and a buyer checking whether an item reached Steam have different questions. Both should have a clear place to start, even when the answers arrive at different times.",
  },
  "the-location-is-the-key": {
    project: "storyverse",
    topic: "find",
    title: "A story you have to walk to.",
    summary: "In this concept, the map shows where a story lives. You have to go there to read it.",
    note: "I kept discovery and reading separate. A pin gives you a reason to walk around the corner. The words open when you arrive and can see what the writer saw. That makes the story much harder to reach for anyone who can’t visit. I’d only choose this constraint for a story where the place itself carries meaning.",
  },
  "teach-the-handoff": {
    project: "teaching-at-general-assembly",
    topic: "learn",
    title: "Could they run the next session?",
    summary:
      "A workshop can feel successful while the instructor is in the room. I wanted a test that worked after I left.",
    note: "I followed each piece of theory with practice. The useful signal came weeks later, when students could lead their own design sprints and service blueprint sessions. Running a room requires decisions about timing, questions and people that are hard to assess from the finished diagram.",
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
