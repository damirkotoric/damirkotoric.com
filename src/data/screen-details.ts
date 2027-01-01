// Crops are in original pixels. The ink uses a 400-unit-wide view of each crop.
// A ring is [centre x, centre y, horizontal radius, vertical radius].
export type ScreenDetail = {
  bounds: [number, number, number, number];
  title: string;
  copy: string;
  note: string;
  ring: [number, number, number, number];
  above?: boolean;
  overview?: boolean;
  tour?: { id: string; href: string; label: string };
};

export const screenDetails: Record<string, ScreenDetail> = {
  "brokerengine/messaging": {
    bounds: [1453, 941, 453, 161],
    title: "Wait for the reply.",
    copy: "A client might send a thought in several short messages. I put a typing indicator beside their photo so the broker could see another message was on its way.",
    note: "Still typing",
    ring: [74, 102, 35, 24],
  },
  "brokerengine/comments": {
    bounds: [1202, 637, 710, 413],
    title: "Keep the question with the payslip.",
    copy: "A deal can involve dozens of documents. I gave each one its own thread so the team could pick up a question about a payslip without searching the whole deal history.",
    note: "One file, one thread",
    ring: [108, 180, 99, 18],
  },
  "brokerengine/compose-component": {
    bounds: [2473, 1485, 633, 243],
    title: "Leave a note.",
    copy: "The prompt disappears as soon as you type. I kept the Note label in the toolbar and turned the writing area yellow so the broker could still tell what they were writing.",
    note: "Stays in view",
    ring: [80, 30, 64, 26],
    above: true,
  },
  "booking/payment-modal": {
    bounds: [917, 392, 1526, 1036],
    title: "What does this tap do?",
    copy: "In this version, the card and amount sit above “Pay now”. I wanted to know whether travellers understood that tapping it would commit them to the payment.",
    note: "The point of no return",
    ring: [200, 230, 94, 28],
  },
  "nametag/claim-box": {
    overview: true,
    bounds: [1191, 886, 386, 199],
    title: "Can I keep my email private?",
    copy: "Even after someone met the requirements, there was one more choice. I kept the claim button active with the box unticked so sharing an email with the creator stayed optional.",
    note: "Optional",
    ring: [36, 46, 22, 23],
    above: true,
  },
  "beyondwords/dashboard": {
    overview: true,
    bounds: [1452, 1157, 747, 293],
    title: "Is 67.5% good?",
    copy: "Last month, listeners finished 64.6% of an article on average. This month they reached 67.5%. That’s a gain of 2.9 percentage points. The original mockup labels it 2.9%. I’d correct that label today.",
    note: "Up 2.9 points",
    ring: [98, 113, 81, 18],
  },
  "nsw-cdp/scale-download": {
    overview: true,
    bounds: [320, 1293, 820, 260],
    title: "How much of NSW?",
    copy: "I put the region selector above the file formats. A researcher studying one stretch of coast could narrow the area before choosing a download.",
    note: "Choose a region here",
    ring: [351, 76, 20, 19],
  },
  "gsq/downloads": {
    overview: true,
    bounds: [1973, 587, 927, 527],
    title: "Two terabytes in one go?",
    copy: "Even on fibre, that’s a big download. I put a second option below the total so a team could ask for the files to go straight to their cloud storage.",
    note: "Straight to S3",
    ring: [96, 196, 87, 20],
  },
  "cosmitto/booking-flow": {
    overview: true,
    bounds: [2087, 900, 767, 793],
    title: "Will the whole team fit?",
    copy: "In the booking design for a later release, I showed how many places were left for the selected dates. Someone booking for four could see they needed a different session.",
    note: "Only three spots left",
    ring: [200, 372, 186, 31],
  },
  "creative-ai/ideaverse-finetune": {
    overview: true,
    bounds: [240, 680, 733, 340],
    title: "Keep part of a good result.",
    copy: "I gave each influence a slider. A designer could lock in the ones they liked and keep experimenting with the rest.",
    note: "Hold these steady",
    ring: [358, 90, 18, 39],
    above: true,
  },
  "krakatoa/faceted-search": {
    overview: true,
    bounds: [200, 880, 700, 430],
    title: "How much does wear affect the price?",
    copy: "The same skin can cost twice as much in mint condition. I lined up a price beside each grade so players could compare them before opening individual listings.",
    note: "Price by condition",
    ring: [352, 125, 31, 118],
  },
  "resell-calendar/raffle-counter": {
    overview: true,
    bounds: [1566, 859, 633, 334],
    title: "The countdown hit zero. Now what?",
    copy: "Someone arriving after the draw has a different question. I replaced the timer with the date of the draw and a reminder to check their email.",
    note: "Check your inbox",
    ring: [295, 183, 57, 18],
  },
  "orpheus/red-monastery": {
    bounds: [439, 1590, 2320, 1000],
    title: "Inside the Red Monastery.",
    copy: "I put a 360° view above the photo gallery so visitors could see where the murals sit inside the church.",
    note: "Look around",
    ring: [200, 87, 48, 15],
    tour: {
      id: "red-monastery-tour",
      href: "https://www.360cities.net/image/red-monastery-sohag-egypt/vr",
      label: "Start 360° tour of the Red Monastery. Panorama by Matjaz Kacicnik on 360Cities (opens in a new tab)",
    },
  },
  "zhejiang/onboarding-permission": {
    overview: true,
    bounds: [1707, 1440, 727, 413],
    title: "Why does a museum need my camera?",
    copy: "Once visitors had seen the tour in action, I explained exactly what the camera would do. They could read the reason before the phone asked for permission.",
    note: "The reason comes first",
    ring: [201, 178, 177, 41],
  },
};
