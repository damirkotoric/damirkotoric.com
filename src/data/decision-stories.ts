import type { DecisionKey } from "./decisions";
import type { ArticleKey } from "./studies";

type Part = [title: string, ...paragraphs: string[]];
export type DecisionStory = {
  searchTitle: string;
  // Some decisions are clearer with the working example first.
  first?: Part;
  second: Part;
  third?: Part;
  gallery: string[];
  caption?: string;
  related?: [DecisionKey, DecisionKey, DecisionKey];
};
export const decisionStories: Record<ArticleKey, DecisionStory> = {
  "camera-permission": {
    searchTitle: "When should an AR app ask for camera access?",
    first: [
      "You’ve just arrived at a museum.",
      "You open the guide and the first thing it wants is access to your camera. A moment ago, you were thinking about a painting. Now you’re making a privacy decision about an app you’ve barely seen.",
      "At Zhejiang University Museum, the camera had a specific job. It recognised the work in front of you so we could put information where it belonged, right next to a detail in the painting.",
    ],
    second: [
      "Let the visitor see it work.",
      "I put a short demonstration ahead of the permission request. A visitor could see a marker open into a note about the artwork. Only then did the guide explain what it needed the camera for and offer a button to enable it.",
    ],
    third: [
      "An extra step I kept.",
      "A returning visitor wants to get straight to the work. On a first visit, I was willing to spend a few seconds on the demonstration. It taught the gesture and gave someone enough information to decide whether to grant access.",
      "I’d test the sequence by stopping just before the system prompt. Can the visitor already tell me why the guide needs the camera?",
    ],
    gallery: ["onboarding-permission", "ar-interaction"],
    caption:
      "In the original screens the demonstration comes first. The enabled camera then reveals points of interest on the artwork.",
    related: ["one-sign-in-flow", "ar-inside-a-tomb", "listening-without-an-account"],
  },
  "three-platforms-two-variants": {
    searchTitle: "One Figma library for web, iOS and Android",
    first: [
      "The hidden work in one button.",
      "Take a button for claiming a collectible. It can be available, waiting for a wallet, busy, claimed or expired. That’s before you account for a drop selling out while someone is looking at it. Now make a version of every state for three platforms.",
      "I was the sole designer on Nametag. I could already see what would happen the next time we changed a state. I’d have to remember everywhere I’d drawn it.",
    ],
    second: [
      "Where the designs could agree.",
      "I used Material Design as the base for web and Android and kept a separate iOS layer. The custom library sat between the platform kits and the screens. A change to the shared component could reach both web and Android while an iPhone kept its own control conventions.",
      "I still drew the actual screens separately. A phone and a browser have different amounts of space, and navigation needs to feel at home in each.",
    ],
    third: [
      "What I saved.",
      "If we changed the way an expired claim looked, I had two versions of the component to update. The web and Android screens inherited one change. I could still make the other one feel right on an iPhone.",
      "We eventually concentrated on the web. The native screens show how far we explored the idea before making that call.",
    ],
    gallery: ["figma-setup", "ds-components"],
    caption:
      "The original map of the Figma files and a side-by-side view of component states in both systems.",
    related: ["watch-bookmark", "one-sign-in-flow", "camera-permission"],
  },
  "testing-the-pay-button": {
    searchTitle: "Testing the Pay button at Booking.com",
    first: [
      "I was looking in the wrong place.",
      "In a Booking.com prototype I took travellers out of the main booking flow, into a separate payment experience and back again. I wanted to see whether that handoff felt disorienting.",
      "Most travellers could use the form. But one had forgotten how many nights they’d booked. Another wanted a summary before paying. I realised the question I should have asked was when they thought the charge would go through.",
    ],
    second: [
      "How I shared the finding.",
      "I wrote a short summary and linked individual findings to points in the recordings. Someone skimming the report could see the concern. A teammate wondering whether people had simply missed a label could go back and watch.",
      "I could count every tap on Pay and still have no idea how many people expected to see one more screen.",
    ],
    third: [
      "The question I’d put in the next test.",
      "I’d stop immediately before the last action and ask the traveller to describe the next screen. Then I’d ask when they expected to be charged. Both answers matter when deciding what to put on the final review screen.",
      "The test would pass when a traveller who wants one last look knows to stop, and a traveller who’s ready to pay knows it’s safe to continue.",
    ],
    gallery: ["user-testing-report", "payment-modal"],
    caption:
      "The research summary and a payment design. The examples here are images. The original participant recordings remain private.",
  },
  "one-sign-in-flow": {
    searchTitle: "Why Nametag gave new collectors a temporary username",
    second: [
      "A live profile at 20% complete.",
      "The artwork could sell out while you were trying to find a username nobody else had taken. We gave you a temporary one so you could get back to the release.",
      "That meant we’d picked a public name for you. I put a notice at the top of the profile explaining that it was already live and the name was temporary. You could change it under “Edit Profile”.",
    ],
    gallery: ["profile", "profile-completion"],
    caption: "The temporary username SpaceAlien19 on a collector’s profile, and the checklist for completing it.",
    related: ["camera-permission", "listening-without-an-account", "three-platforms-two-variants"],
  },
  "undo-audiobook-skips": {
    searchTitle: "Designing Undo for audiobook skips in Beamy",
    first: [
      "I wanted the listener to recognise the sentence.",
      "Imagine an eleven-hour audiobook squeezed onto a timeline 330 points wide. Move your thumb a single point and you’ve skipped two minutes of the story.",
      "Undo could return you to the exact instant you left. But if the first thing you hear is the second half of a word, how do you know you’re back in the right place?",
    ],
    second: [
      "Why two seconds?",
      "I wanted you to hear a few familiar words without sitting through a whole passage again. If you left at 12:00, Beamy starts at 11:58. By the time the narrator picks up the sentence, you already know where you are.",
      "I tried showing Undo only for jumps of a minute or more. But a slip of five seconds can cost you the punchline. Now if you move the playhead, even a little, you can undo it.",
    ],
    third: [
      "What if you only notice later?",
      "You might only realise you’ve missed a chapter after listening for a while. By then, you’ve probably tried to find your place a few times.",
      "Open Places. Alongside your bookmarks you’ll find the places you left after listening for at least ten seconds. That keeps the list clear of spots you only passed through while searching.",
    ],
    gallery: [],
    caption: "Undo in the player, and the bookmarks and listening history in Places.",
    related: ["watch-bookmark", "listening-without-an-account", "pin-or-like-a-loan"],
  },
  "evidence-in-ai-reviews": {
    searchTitle: "Why DoNotStay links an AI warning to the full hotel review",
    second: [
      "The next sentence changes the question.",
      "The guest who mentioned the music also wrote, “Our garden room was quiet.” Before you rule out the hotel, you might ask if a garden room is available.",
      "I wanted people to be able to skim the warnings. Quoting just the line about the band would have left out the most useful detail, so I put the full review one tap away.",
    ],
    gallery: [],
    related: ["percentage-points", "tune-an-idea", "keep-the-task-list-visible"],
  },
  "percentage-points": {
    searchTitle: "How Rankdat compares volunteering rates",
    second: [
      "Two points or twenty?",
      "Australia’s volunteering rate was 35%. New Zealand’s was 37%. Zooming in would make that small difference look dramatic. On a scale from 0 to 100%, it’s easy to miss.",
      "I kept the full scale and labelled the gap. New Zealand’s rate was two percentage points higher than Australia’s. Compare it with Indonesia’s and it was 20 points lower. You can read both answers straight off the chart.",
    ],
    gallery: [],
    caption: "The OECD figures cover volunteering through organisations. Informal help, like shopping for a neighbour, falls outside this measure.",
    related: ["a-queue-for-large-downloads", "evidence-in-ai-reviews", "pin-or-like-a-loan"],
  },
  "tree-test-or-first-click": {
    searchTitle: "Tree testing vs. first-click testing",
    first: [
      "Two ways a search can go wrong.",
      "A researcher wants projections for one part of New South Wales. They might miss the right section because the label is unfamiliar. Or the label might make perfect sense once they notice it.",
      "Those problems call for different changes. I wanted to learn which part of the interface to spend time on before asking engineers to change it.",
    ],
    second: [
      "Take the layout away first.",
      "I used a tree test to see how people navigated a hierarchy of words. The tree removes most of the visual clues from the page. Then a first-click test showed where people started on a homepage with the visual hierarchy back in place.",
      "I ran the studies remotely with 20 target users. Moderated sessions let me watch someone pause or go back when the numbers alone couldn’t explain a choice.",
    ],
    third: [
      "Read the numbers separately.",
      "The tree test returned 71% success. The click test averaged 80% task completion. Treating the gap as a nine-point improvement would be misleading. The methods asked people to do different things.",
      "What I wanted to bring to the team was a recommendation they could act on. An unclear category, a weak visual cue and a missing path into the data each need a different fix.",
    ],
    gallery: ["testing-1", "testing-2"],
    caption: "The remote tree-test report and the homepage used to investigate where people would begin.",
  },
  "ar-inside-a-tomb": {
    searchTitle: "Testing an AR guide inside a tomb at Giza",
    first: [
      "What should someone be looking at?",
      "Standing in a tomb, you can already see the carving. A screen that takes all your attention away from the stone has a lot to justify.",
      "Working through Archimedes Digital with Harvard’s Giza Project, I designed a way to hold a phone up to the wall and see the colours that Egyptologists thought might once have been there. The carving itself supplied the point of reference.",
    ],
    second: [
      "Take the prototype into the room.",
      "During a week-long hackathon in Cairo we tried the prototype inside the tombs. A presentation can show a beautiful reconstruction. Standing in front of the inscription lets you compare the image on a small screen with the thing that brought you into the room.",
      "A vivid image can look more certain than the evidence behind it. It matters that visitors understand they’re seeing a scholarly interpretation of the colours.",
    ],
    third: [
      "The visitor at home has a different problem.",
      "Someone half a world away needs a sense of the space before a detail on a wall means much. The team also captured a 3D scan of the tomb of Meresankh III, allowing a remote visitor to move around the room.",
      "One experience starts with a real wall and adds a detail. The other has to establish the whole room first.",
    ],
    gallery: ["giza-concepts", "giza-360"],
    caption:
      "The mobile concepts and the team’s virtual tour. The two formats start from different distances.",
    related: ["camera-permission", "the-location-is-the-key", "watch-bookmark"],
  },
};
