import type { DecisionKey, EssayKey } from "./decisions";

type Part = [title: string, ...paragraphs: string[]];
export type DecisionStory = {
  searchTitle: string;
  // A written choice, a piece of evidence, then the trade-off.
  first: Part;
  second: Part;
  third: Part;
  gallery: string[];
  caption: string;
  related: [DecisionKey, DecisionKey, DecisionKey];
};
export const decisionStories: Record<EssayKey, DecisionStory> = {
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
    related: ["one-sign-in-flow", "ar-inside-a-tomb", "testing-the-pay-button"],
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
    related: ["semantic-colours", "right-to-left-layouts", "the-last-collectible"],
  },
  "testing-the-pay-button": {
    searchTitle: "Testing the Pay button at Booking.com",
    first: [
      "I was looking in the wrong place.",
      "In a Booking.com prototype I took travellers out of the main booking flow, into a separate payment experience and back again. I wanted to see whether that handoff felt disorienting.",
      "People were comfortable with the handoff. What caught my attention was how confidently someone could press Pay and still expect another chance to check the booking.",
    ],
    second: [
      "Give a colleague the moment itself.",
      "I wrote a short summary and linked individual findings to points in the recordings. Someone skimming the report could see the concern. A teammate wondering whether people had simply missed a label could go back and watch.",
      "There was a difference between knowing how to advance the interface and knowing the instant money would move. A successful tap could tell us the first part.",
    ],
    third: [
      "The question I’d put in the next test.",
      "I’d stop immediately before the last action and ask the traveller to describe the next screen. Then I’d ask when they expected to be charged. Both answers matter when deciding what to put on the final review screen.",
      "The test would pass when a traveller who wants one last look knows to stop, and a traveller who’s ready to pay knows it’s safe to continue.",
    ],
    gallery: ["user-testing-report", "payment-modal"],
    caption:
      "The research summary and a payment design. The examples here are images. The original participant recordings remain private.",
    related: ["tree-test-or-first-click", "camera-permission", "filters-in-a-busy-workflow"],
  },
  "filters-in-a-busy-workflow": {
    searchTitle: "Redesigning filters in a mortgage CRM",
    first: [
      "Start with the next deal.",
      "A broker has a board full of mortgages. They need the ones settling soon. Then they move to a task list to see which jobs are still open. In their head it’s one piece of work. On screen it’s two different tools.",
      "In the old board, filtering could mean picking from a grid of colours. In the task list, it could mean scanning the descriptions of saved filters.",
    ],
    second: [
      "Keep the language predictable.",
      "I gave the panels a shared structure. A field has a name on the left and a current value on the right. The board can ask about a settlement date. The task list can ask about an assignee. An unfiltered field can simply say Any.",
      "Look closely at the redesign. The panels still open in different places. What carries over is how you read a condition and change it.",
    ],
    third: [
      "The complexity belongs somewhere.",
      "A broker can’t leave a deal stage or a compliance requirement out of a file just because a screen would look tidier. The design problem was to let them ignore most of that information while working on a particular question.",
      "A useful check for a redesign like this is to switch views mid-task. How many things does someone have to learn for a second time?",
    ],
    gallery: ["filter-before", "filter-after"],
    caption:
      "The original board and task filters first, then the two redesigned panels. Enlarge either image to inspect the fields.",
    related: ["three-platforms-two-variants", "a-queue-for-large-downloads", "tree-test-or-first-click"],
  },
  "one-sign-in-flow": {
    searchTitle: "Combining sign-up and sign-in at Nametag",
    first: [
      "A question the software can answer.",
      "A person arrives from a link. They remember seeing Nametag before. They might even remember connecting a wallet. Have they actually created an account?",
      "With separate Sign in and Sign up buttons, the first decision belongs to the person who has the least reliable information. We could check for a matching account once they chose a way in.",
    ],
    second: [
      "Ask how they want to continue.",
      "I designed one entry point around email, social accounts, wallets and a QR code. If Nametag recognised the account, the person could get on with what they came to do. Someone new continued into onboarding.",
      "We also let people finish their profile later. Being able to enter a product and having a complete public identity are different milestones.",
    ],
    third: [
      "The work moves behind the screen.",
      "There’s still a real distinction between a new and a returning person. I had to specify both paths, what a connected wallet looked like and where someone would land after each choice.",
      "The test I’d run is to hand the same link to someone new and someone returning. Both should be able to begin without having to remember the history of their account.",
    ],
    gallery: ["auth-options", "profile-completion"],
    caption: "The original authentication options and the invitation to complete a profile later.",
    related: ["camera-permission", "listening-without-an-account", "the-third-course"],
  },
  "semantic-colours": {
    searchTitle: "Semantic colour tokens at BeyondWords",
    first: [
      "Imagine changing the brand purple.",
      "A button, a link and a selected row can happen to use the same colour today. If every one of them points directly at Purple 600, a request to darken a button becomes a question about every place that swatch appears.",
      "At BeyondWords I was building the component library on shadcn and Tailwind. The team needed to be able to tell what a colour did when they saw its name in a design or in code.",
    ],
    second: [
      "Put a role between a swatch and a screen.",
      "I documented a hierarchy. At the bottom is a precise colour value. A palette gives that value a name. The interface asks for a role, such as interactive, with related roles for hover, active and inverse states.",
      "That extra layer means two controls can look identical today without having to change together next month.",
    ],
    third: [
      "A cost worth noticing.",
      "Someone joining the team has to learn the vocabulary. Too many names turn a small design system into a dictionary nobody wants to use. I put the roles next to component examples so a developer could see what to choose in context.",
      "My test for adding a role is whether I can describe a plausible change that should affect one use and leave the other alone.",
    ],
    gallery: ["semantic-colours", "ui-library-usage"],
    caption: "The token hierarchy, state names and usage notes I handed to the team.",
    related: ["three-platforms-two-variants", "right-to-left-layouts", "one-player-two-themes"],
  },
  "undo-audiobook-skips": {
    searchTitle: "Designing Undo for audiobook skips in Beamy",
    first: [
      "I wanted the listener to recognise the sentence.",
      "My first instinct with an Undo button is to put everything back exactly as it was. But imagine I dropped you into the middle of a sentence in an audiobook. How would you know it was the right sentence?",
      "Say you’re 12 minutes into a chapter and accidentally jump to minute 38. Undo takes you all the way back to minute 12, then rewinds two more seconds. Playback resumes at 11:58. You hear a few words you recognise and the sentence carries on.",
    ],
    second: [
      "A tiny slip can cost you a whole conversation.",
      "Imagine an eleven-hour book on a timeline 330 points wide. Each point represents two minutes of audio. Your thumb barely moves and suddenly you’re listening to people you haven’t met yet.",
      "I tried showing Undo only for jumps of a minute or more. But a slip of five seconds can cost you the punchline. Now if you move the playhead, even a little, you can undo it.",
    ],
    third: [
      "What if you only notice later?",
      "You might only realise you’ve missed a chapter after listening for a while. By then, you’ve probably tried to find your place a few times.",
      "Open Places. Alongside your bookmarks you’ll find the places you left after listening for at least ten seconds. That keeps the list clear of spots you only passed through while searching.",
    ],
    gallery: [],
    caption: "Undo in the player, and the bookmarks and listening history in Places.",
    related: ["after-the-last-entry", "one-player-two-themes", "listening-without-an-account"],
  },
  "evidence-in-ai-reviews": {
    searchTitle: "How to check an AI hotel review summary",
    first: [
      "One guest’s encore is another guest’s alarm clock.",
      "I’d happily stay up for the last set. You might need to be at the airport by four. A hotel can have a wonderful jazz trio, a 9.2 rating and a terrace directly below your window.",
      "I built DoNotStay to find details like this in long lists of reviews. I wanted the person booking to decide how much they mattered.",
    ],
    second: [
      "Keep the evidence beside the warning.",
      "The example has 126 reviews. Twelve mention evening music. That tells us how often guests brought it up. It says very little about the chances of hearing it from a particular room.",
      "So I put the count beside the warning and made the original review available in one tap. Open “Evening music” above. The first sentence backs up the warning. The next one offers a way around it.",
    ],
    third: [
      "“Our garden room was quiet.”",
      "Those five words give you another option. Keep the hotel and ask for a room away from the terrace.",
      "When I review an AI feature, I pick a confident sentence and try to follow it back to its source. I’m especially interested in what the summary left out.",
    ],
    gallery: [],
    caption: "An interactive example from the DoNotStay product tour. Open “Evening music” to read the guest’s words.",
    related: ["percentage-points", "the-cost-of-a-good-photo", "testing-the-pay-button"],
  },
  "percentage-points": {
    searchTitle: "Percent or percentage points on a chart?",
    first: [
      "Both answers can be right.",
      "The 2019 figures in this example put volunteering through organisations at 57% in Indonesia and 37% in New Zealand. Subtract the two numbers and the gap is 20 percentage points.",
      "Now ask how much higher the first rate is relative to the second. Divide the gap by New Zealand’s 37% and you get about 54%. That’s a different question about the same two numbers.",
    ],
    second: [
      "I wanted a comparison you could reverse.",
      "Swap the countries. The gap is still 20 points. But 20 divided by 57 comes to about 35%. A relative comparison needs a named baseline, and the answer changes when you switch it.",
      "In this example I keep the two rates visible, use bars drawn from the same zero and spell out the gap in percentage points. The countries can change without asking the reader to keep track of an invisible denominator.",
    ],
    third: [
      "Keep the original question close.",
      "This measure concerns people aged 15 and older volunteering through organisations. A person helping a neighbour directly might have a very different answer to a broader question about volunteering.",
      "The year, population, source and underlying values take up space. I’d rather give a reader those few words than let a precise number suggest a conclusion the data can’t support.",
    ],
    gallery: [],
    caption: "A fixed OECD snapshot from Rankdat, covering 45 countries. Try a pair with similar values.",
    related: ["tree-test-or-first-click", "evidence-in-ai-reviews", "a-queue-for-large-downloads"],
  },
  "after-the-last-entry": {
    searchTitle: "Designing a raffle countdown and draw",
    first: [
      "A shared link has a long life.",
      "Imagine a friend sends you a raffle link in the morning. By the time you open it the draw has started. A sign-up button is useless now, and a missing page leaves you wondering whether the link was ever real.",
      "The person who entered yesterday has another question entirely. They want to know whether there’s a result.",
    ],
    second: [
      "I designed the transitions together.",
      "In Resell Calendar I mapped the countdown, entry flow, sold-out state, drawing period and result. I expected the result to come back instantly. In my handoff notes I included an extra screen in case it took longer.",
      "Look at the change in the last two screens. While the raffle is underway the visitor learns that participants will get an email. After it finishes there’s a specific place to check.",
    ],
    third: [
      "When zero is a beginning.",
      "The expiry time tells a developer when to close entries. It doesn’t say when the result will be available. Separating those events keeps the interface from claiming to have an answer too early.",
      "When I see a countdown in a design review, I ask to see that same screen one second later and again the next day. It’s a useful way to catch the states that are easy to leave out.",
    ],
    gallery: ["raffle-counter", "raffle-modals"],
    caption:
      "The original countdown and drawing states, followed by the larger set of entry and result screens.",
    related: ["the-last-collectible", "buying-and-receiving", "undo-audiobook-skips"],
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
    related: ["testing-the-pay-button", "a-seat-in-the-test", "percentage-points"],
  },
  "right-to-left-layouts": {
    searchTitle: "Right-to-left layouts in a digital archive",
    first: [
      "The first character might be missing.",
      "A collection can pass a review in English and fail the moment an archivist types a title in another script. A missing glyph is a particularly bad way to introduce a project about preservation.",
      "Orpheus was built for collections that included Latin, Greek, Arabic and minority scripts. I chose the Noto family for its language coverage and worked with the web developers on a shared library in Storybook.",
    ],
    second: [
      "A typeface can only solve part of it.",
      "Reading direction changes where you look for the beginning of a line, where you expect the next item and which way an arrow should point. The original photographs and documents have their own orientation. Mirroring the whole screen would change the very material people came to study.",
      "I wanted the design system to show a collection in more than one language, so the team could discuss those decisions on the same screen.",
    ],
    third: [
      "My smallest useful check.",
      "I’d take one real record, give it a long title, keep the catalogue number and date visible, and read it with someone who uses the language. Where does the eye go first? Can they distinguish the number from the title?",
      "These details belong in the component examples. Otherwise every new collection has to discover the same problems again.",
    ],
    gallery: ["internationalisation", "storybook"],
    caption: "The collection layouts in multiple languages and the UI library in Storybook.",
    related: ["three-platforms-two-variants", "semantic-colours", "ar-inside-a-tomb"],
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
    related: ["camera-permission", "a-bronze-map", "the-location-is-the-key"],
  },
};
