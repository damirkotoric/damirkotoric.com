import type { StudyKey } from "./studies";

/** Image keys refer to the original project archive. Editors can lead with a
 * small selection and leave the remaining assets available for a closer look. */
export type Chapter = {
  title: string;
  copy: string;
  anchor?: string;
  study?: [slug: StudyKey, label: string];
  feature?: "cards" | "deal" | "components";
  plates: string[][];
  more?: [label: string, ...sections: string[]];
};
export type Story = {
  cover: string;
  chapters: Chapter[];
  source?: [string, string];
  resultTitle: string;
};
export const stories: Record<string, Story> = {
  "booking-com": {
    cover: "payment-prototype",
    chapters: [
      {
        title: "What’s left to check?",
        copy: "These screens from 2024 show the steps leading up to payment. You’ve picked a place, checked the dates and chosen a room. Back when I worked on checkout, I wanted to know whether the booking overview felt like a final review to guests.",
        plates: [["booking-ui-1", "booking-ui-2", "booking-ui-4", "booking-ui-3"]],
      },
      {
        title: "One button, two intentions.",
        study: ["testing-the-pay-button", "Take the payment test"],
        copy: "In a remote test, most travellers could use the payment form. But one had forgotten how many nights they’d booked. Others wanted a final look at the details before tapping Pay. I shared those moments with the team so we could see what was missing.",
        plates: [["prototype"], ["user-testing-report"]],
      },
      {
        title: "A test anyone could watch.",
        more: ["Inside the design workshop", "Conversion Optimisation"],
        copy: "I sent the team a short report with links to the exact moments in the recordings. Anyone could see what a traveller expected. It gave us a way to discuss where to put the commitment in a flow that had to work across four platforms, more than 50 currencies and over a dozen ways to pay.",
        plates: [["payment-presentation"], ["payment-vision"]],
      },
      {
        title: "Deciding what to ship.",
        copy: "I led design on mobile payments, accessibility and performance. We ran A/B tests for roughly a month per change. A rise in bookings was one signal. We also checked whether more people dropped out or needed to contact support.",
        plates: [["payment-modal"]],
      },
    ],
    resultTitle: "What the €35M covers.",
  },
  brokerengine: {
    cover: "comparison",
    chapters: [
      {
        title: "Which deal needs me next?",
        copy: "It’s Monday morning. A broker opens the board to decide who to call first. Each card represents a mortgage, and each one has room for three dates. How do you spot the deadline that matters?",
        feature: "cards",
        plates: [],
      },
      {
        title: "What’s due on that deal?",
        copy: "The red clock tells a broker which deal to open. Inside, they need to know what’s due. The old page put the stage on the left and its deadline in the top right. I moved the deadline directly under the stage name.",
        feature: "deal",
        plates: [],
      },
      {
        title: "The work between stages.",
        anchor: "task-board",
        more: ["Explore the filters, messages and notes", "Deal pipeline and filters", "Messaging & Communication"],
        copy: "A deal can stall while somebody waits for a document or a reply. I designed a task view across deals and a threaded conversation for each client. That gave the team a place for internal comments alongside the messages they sent out.",
        plates: [["tasks"]],
      },
      {
        title: "A library built around brokers.",
        more: ["Inside the component library", "Design System"],
        copy: "I extended Ant Design to handle the details brokers ran into every day. Once I’d worked out how a control should behave, I added it to the library so the team could reuse it across BrokerEngine.",
        feature: "components",
        plates: [],
      },
    ],
    source: [
      "Read AFG’s announcement",
      "https://www.afgonline.com.au/afg-acquires-brokerengine-to-drive-further-growth-in-the-australian-mortgage-broker-market/",
    ],
    resultTitle: "The pitch to AFG.",
  },
  harvard: {
    cover: "giza-hero",
    chapters: [
      {
        title: "A week in Cairo.",
        more: ["See the Giza field test", "Giza AR"],
        copy: "Harvard Egyptologists had worked out how the carvings might originally have looked. I designed a way for a visitor to see their interpretation in place. During a week-long hackathon we took the prototype into the tombs to try it against the real inscriptions.",
        plates: [["giza-concepts"], ["cover"]],
      },
      {
        title: "For visitors half a world away.",
        more: ["Explore two more AR projects", "Parthenon AR", "Historic Blenheim AR"],
        copy: "A colleague standing in the tomb could point a phone at the stone. Someone at home needed to understand the room first. The team captured a three-dimensional scan of the tomb of Meresankh III. The virtual tour lets you move through the space before inspecting a detail.",
        plates: [["giza-360"]],
      },
      {
        title: "Finding a book at Harvard.",
        more: ["Explore the library designs", "Harvard Library AR", "New Alexandria"],
        copy: "For Harvard University Libraries, I applied the same idea to wayfinding. Find the building on a map, switch to directions over the view through the camera, then explore its collection once inside.",
        plates: [["library-wayfinding", "library-gutenberg"]],
      },
    ],
    source: [
      "See the virtual tour in The Guardian",
      "https://www.theguardian.com/travel/2020/apr/15/egyptian-tomb-ancient-wonders-open-for-virtual-tour-in-lockdown",
    ],
    resultTitle: "A visit from home.",
  },
  beyondwords: {
    cover: "beyondwords-ui",
    chapters: [
      {
        title: "From draft to audio.",
        more: ["See the account setup screens", "SaaS Design"],
        copy: "Imagine you’re editing the morning news. You need to hear how a voice reads the lead, make a change and listen again. I put the voice settings beside the article so you could do all three in one place. Once you publish, you can find the story in your team’s article list.",
        plates: [["articles"]],
      },
      {
        title: "A shared set of parts.",
        anchor: "design-system",
        more: ["See how I organised colour", "Semantic Colours"],
        copy: "We started with shadcn and Tailwind CSS. I documented each component, its variants and the rules for using it. Semantic colour names let the team agree on what a state meant before deciding how it looked.",
        plates: [["ui-library"], ["ui-library-component-details"], ["ui-library-usage"]],
      },
      {
        title: "Did anybody listen?",
        more: ["See the homepage concept", "Homepage Concept"],
        copy: "I used chart components from the same library to put listening time, engagement and audience growth in one dashboard. That gave publishers a way to look beyond the number of audio files they had made.",
        plates: [["dashboard"]],
      },
    ],
    resultTitle: "One system for publishing.",
  },
  nametag: {
    cover: "space",
    chapters: [
      {
        title: "Pick a name later.",
        more: ["See how collectors joined", "Onboarding & Auth"],
        copy: "Nametag released digital collectibles in limited runs. New collectors could sign in, claim a piece and choose a username later. I designed a notice to tell them their profile was already live under a temporary name.",
        plates: [["profile"], ["profile-completion"]],
      },
      {
        title: "When the last item goes.",
        anchor: "claim-states",
        more: ["Explore the collectibles", "Product Design", "Component Architecture"],
        copy: "A simple button to claim a digital collectible needed dozens of states. Is there a wallet connected? Has the drop expired? Did someone else just take the last one? I laid out those possibilities together so the team could review each path.",
        plates: [["claim-box"]],
      },
      {
        title: "What we shared across platforms.",
        more: ["See the mobile concepts and library", "iOS & Android Concepts", "Design System"],
        copy: "I used Material Design for the web and Android concepts. On iPhone I gave buttons, icons and navigation their familiar iOS shapes. We eventually focused on the browser extension so people could show their collections on Twitter and Discord.",
        plates: [["mobile-concepts-1"], ["ds-components"]],
      },
    ],
    source: [
      "Read the funding announcement",
      "https://finance.yahoo.com/news/okx-ventures-gsrv-co-lead-032400725.html",
    ],
    resultTitle: "What happened after launch.",
  },
  "nsw-climate-data-portal": {
    cover: "dataset-page",
    chapters: [
      {
        title: "Just the data for one region.",
        more: ["Explore the research and reports", "The Challenge", "Design Direction"],
        copy: "A researcher might want rainfall projections for one region of New South Wales. I designed a way to select that region and download just those files. For residents looking for a summary, I also designed a report they could read without opening a dataset.",
        plates: [["faceted-search"], ["scale-download"]],
      },
      {
        title: "Test the words first.",
        study: ["tree-test-or-first-click", "Compare the two navigation tests"],
        copy: "Could somebody find the right branch of the navigation with only the labels to guide them? I used a tree test for the structure, then a click test to see where people started a task on the homepage.",
        plates: [["testing-1"], ["testing-2"]],
      },
      {
        title: "Watch where people pause.",
        more: ["See the usability tests", "User Testing"],
        copy: "In moderated sessions on Zoom, I could see where participants got stuck. I brought the observations and recommendations back to the engineers and government stakeholders, working within the NSW design system and the open-source CKAN platform.",
        plates: [["testing-summary"]],
      },
    ],
    resultTitle: "What 20 people told us.",
  },
  "gsq-open-data-portal": {
    cover: "map-region-selector",
    chapters: [
      {
        title: "Where does the search start?",
        more: ["Watch the GSQ technical session", "Inside the Queensland portal"],
        copy: "My research focused on what people knew before they opened the portal. A surveyor might know the patch of land but have no idea what the report was called. An analyst might already have a report number. I designed and tested two ways into the catalogue, starting with a place on the map or a search term.",
        plates: [["faceted-search"]],
      },
      {
        title: "One sheet or the whole survey?",
        copy: "This geological map of Queensland comes in five files. I put the total size, 7.8 GB, on the download button and listed each file’s size below. A surveyor who only needs one sheet can take just that file or add it to the queue for later.",
        plates: [["dataset"]],
      },
      {
        title: "Back at the office.",
        more: ["See Queensland’s design framework", "Design & Delivery"],
        copy: "A surveyor might find files from several surveys in a single trip. In this example the queue holds three datasets totalling 2 TB. Back at the office, the team could review the list and remove anything they didn’t need before starting the transfer.",
        plates: [["downloads"]],
      },
    ],
    resultTitle: "From the first meeting to a prototype.",
  },
};
