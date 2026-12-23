import type { EraKey } from "@/data/era-notes";
/** Image keys refer to the original project archive. Editors can lead with a
 * small selection and leave the remaining assets available for a closer look. */
export type Chapter = {
  title: string;
  copy: string;
  era?: EraKey;
  feature?: "deal" | "components";
  plates: string[][];
  more?: [label: string, ...sections: string[]];
};
export type Story = {
  cover: string;
  coverEra?: EraKey;
  chapters: Chapter[];
  source?: [string, string];
  resultTitle: string;
  resultEra?: EraKey;
};
export const stories: Record<string, Story> = {
  "booking-com": {
    cover: "payment-prototype",
    chapters: [
      {
        title: "One button, two intentions.",
        copy: "In a remote test I watched people enter a separate payment flow and return to the booking. People were comfortable with that handoff. The surprise came at the last tap. They expected to review the details once more before any money moved.",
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
    coverEra: "brokerengine",
    chapters: [
      {
        title: "Which deal needs me next?",
        copy: "A mortgage passes through fifteen stages. On the old deal page, the stage was on the left and its deadline was tucked away in the top right. I put them together so a broker could see at a glance what was due next.",
        feature: "deal",
        plates: [],
      },
      {
        title: "The work between stages.",
        more: ["Explore the message composer", "Messaging & Communication"],
        copy: "A deal can stall while somebody waits for a document or a reply. I designed a task view across deals and a threaded conversation for each client. That gave the team a place for internal comments alongside the messages they sent out.",
        plates: [["tasks"], ["messaging"], ["comments"]],
      },
      {
        title: "Three years of small decisions.",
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
        plates: [["giza-concepts"]],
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
    cover: "ui-library",
    chapters: [
      {
        title: "The first five minutes.",
        more: ["Explore account setup and publishing", "SaaS Design"],
        copy: "An editor has to get into the product before they can choose a voice. I worked on the invitation, account setup, two-factor authentication and plan screens alongside article management and publishing.",
        plates: [["onboarding-1", "security"]],
      },
      {
        title: "A shared set of parts.",
        more: ["See how I organised colour", "Semantic Colours"],
        copy: "We started with shadcn and Tailwind CSS. I documented each component, its variants and the rules for using it. Semantic colour names let the team agree on what a state meant before deciding how it looked.",
        plates: [["ui-library-component-details"], ["ui-library-usage"]],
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
        title: "Sign in or sign up?",
        more: ["Walk through onboarding", "Onboarding & Auth"],
        copy: "We removed that choice. Pick an email address, social account, wallet or QR code. The product looks for a matching account and either lets you in or starts onboarding. Completing a profile can wait.",
        plates: [["auth-options"], ["profile-completion"]],
      },
      {
        title: "When the last item goes.",
        more: ["Explore the collectibles", "Product Design", "Component Architecture"],
        copy: "A simple button to claim a digital collectible needed dozens of states. Is there a wallet connected? Has the drop expired? Did someone else just take the last one? I laid out those possibilities together so the team could review each path.",
        plates: [["claim-box"]],
      },
      {
        title: "What we shared across platforms.",
        more: ["See the mobile concepts and library", "iOS & Android Concepts", "Design System"],
        era: "nametag",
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
        copy: "The most helpful download is the smallest one that still answers the question. I designed a search and selection flow so someone interested in a particular part of New South Wales could get the files for that area.",
        plates: [["faceted-search"], ["scale-download"]],
      },
      {
        title: "Test the words first.",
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
        title: "Two ways to find a dataset.",
        more: ["Explore the portal", "The Challenge"],
        copy: "A surveyor might know exactly where a site is but have no idea what the dataset is called. A researcher might know precisely which record they need. I designed a map for the first person and a set of search filters for the second.",
        plates: [["faceted-search"]],
      },
      {
        title: "A place for large downloads.",
        more: ["See Queensland’s design framework", "Design & Delivery"],
        copy: "Geological files can be large and field connections unreliable. A dedicated download manager gave people a single place to keep track of the files they had chosen, using familiar controls from Queensland’s design system.",
        plates: [["downloads"], ["dataset"]],
      },
    ],
    resultTitle: "From the first meeting to a prototype.",
    resultEra: "queensland",
  },
};
