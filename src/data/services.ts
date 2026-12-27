import { BUILD_PRICE, MAINTENANCE_PRICE } from "./offer";

export const services = {
  product: {
    name: "Product redesign",
    path: "/product-redesign",
    action: "Redesign a product",
    line: "Fix the parts of a mature product that cost people time, trust or money.",
    seo: "Product redesign for SaaS and mobile teams",
    description:
      "Product redesign for complex SaaS and consumer apps. I design and build improvements to your existing product, drawing on my work at Booking.com and BrokerEngine.",
    headline: "Start where people get stuck.",
    pitch:
      "In a checkout test at Booking.com, some guests tapped Pay expecting one more review screen. I’ll look for surprises like that in your product and test the redesign against the original.",
    highlight: "test the redesign against the original",
    example: "brokerengine",
    exampleName: "BrokerEngine",
    artifact:
      "A broker handles dozens of deals, each with 15 stages. At BrokerEngine I redesigned the pipeline, filters and conversations around a single question. Which deal needs me next?",
    steps: [
      [
        "Find the friction",
        "I’ll walk through the task with your customers, look at support requests with your team and agree on a baseline we can measure.",
      ],
      [
        "Test one change",
        "I’ll build a working version of the change with AI. We can compare it with the current version before committing to a full redesign.",
      ],
      [
        "Roll it out in pieces",
        "I’ll bring the change into your existing components, cover the edge cases and agree with your engineers how to measure what happens after release.",
      ],
    ],
    question: "Do we need to rebuild the whole product?",
    answer:
      "Usually the best place to start is one complete task. A full rebuild makes sense only if the existing product prevents us from fixing the underlying problem.",
    cases: ["booking-com", "brokerengine"],
    quote: "Craig Vaughan",
  },
  mvp: {
    name: "MVP development",
    path: "/mvp-development",
    action: "Launch a new product",
    line: "Turn a pitch, a prototype or an early build into an app people can use.",
    seo: "MVP development services for funded startups",
    description:
      "MVP development services for funded startups. I design and build the first working version of your web, iOS or Android app, including AI features.",
    headline: "Your first release in customers’ hands.",
    pitch:
      "I help founders choose what to launch first. I design it and use AI to build it. You get a working build to put in front of people every week.",
    highlight: "working build",
    example: "beamy",
    exampleName: "Beamy",
    artifact:
      "I designed and built an audiobook player for the files you own. Getting a book into the library, finding your place on another device and undoing a slip all matter as much as pressing play.",
    steps: [
      [
        "Narrow the first release",
        "Bring the deck, demo or existing code. We’ll name the person you’re building for, the task they need to finish and what we can leave out.",
      ],
      [
        "Build the core flow",
        "In week one I’ll build a working version of the key interaction. You can try it, show it to a customer and tell me where it falls short.",
      ],
      [
        "Ship the whole experience",
        "I’ll work through onboarding, payments, errors, accessibility and the release itself. If it’s a native app, that includes preparing the store listing and submission.",
      ],
    ],
    question: "Can you take over an AI-generated prototype?",
    answer:
      "Yes. I’ll review it first, keep the parts that hold up and tell you which assumptions we need to test before customers rely on it.",
    cases: ["nametag", "resell-calendar"],
    quote: "Bradley Zarich",
  },
  ai: {
    name: "AI integration",
    path: "/ai-integration-services",
    action: "Add an AI feature",
    line: "Make a useful feature out of a model, with clear limits and a way to recover.",
    seo: "AI integration services for product teams",
    description:
      "I design and build AI features inside existing web and mobile products. Explore real interfaces for reviewing evidence, correcting mistakes and handling delays.",
    headline: "What if the model gets it wrong?",
    pitch:
      "That’s one of the first screens I design. I build AI features into your product so people can check the evidence, correct a mistake and carry on working.",
    highlight: "check the evidence",
    example: "donotstay",
    exampleName: "DoNotStay",
    artifact:
      "I built DoNotStay so travellers could check an AI summary against the reviews. Open “Evening music” to see what a guest heard from their room.",
    steps: [
      [
        "Choose a useful task",
        "We’ll look for a repeated decision where a model can save someone time. If a simpler rule would work better, I’ll say so.",
      ],
      [
        "Design for uncertainty",
        "I’ll prototype the full flow, including the wait, a poor answer and a way to go back. We’ll try examples drawn from your product with your approval.",
      ],
      [
        "Integrate and evaluate",
        "I’ll connect the feature to your existing system and build a set of examples for checking quality, cost and response time as the model changes.",
      ],
    ],
    question: "Who pays for model usage?",
    answer:
      "I cover the tools I use to do my work. Models serving your customers run on your accounts. We’ll agree how to monitor that cost before release.",
    cases: ["beyondwords", "creative-ai"],
    quote: "Patrick O'Flaherty",
  },
  data: {
    name: "Data visualization",
    path: "/data-visualization-services",
    action: "Make complex data usable",
    line: "Give people a way to find, compare and act on the numbers that matter.",
    seo: "Data visualization services for product teams",
    description:
      "Data visualization services for dashboards, open data portals and interactive reports. See work for the NSW and Queensland governments and explore Rankdat.",
    headline: "What decision does this chart help you make?",
    pitch:
      "I design and build dashboards, reports and data portals. We’ll start with a question your users need to answer and work back to the data they can trust.",
    highlight: "data they can trust",
    example: "rankdat",
    exampleName: "Rankdat",
    artifact:
      "Rankdat gives every percentage a unit, a source and something to compare it with. Choose a different country to see the gap change.",
    steps: [
      [
        "Understand the question",
        "Show me the spreadsheet, the report or the task that takes too long. I’ll map who uses it, which comparisons are fair and what could mislead someone.",
      ],
      [
        "Prototype with real values",
        "We’ll use representative data to test scales, filters, accessible tables and the awkward cases, including missing values and long labels.",
      ],
      [
        "Build it into the product",
        "I’ll implement the interface, connect it to your data and check the result with your users on the devices they actually use.",
      ],
    ],
    question: "Can we work with an existing design system?",
    answer:
      "Yes. In NSW and Queensland I used government design systems and CKAN to make large datasets easier to navigate. I’ll start with the conventions your users already know.",
    cases: ["nsw-climate-data-portal", "gsq-open-data-portal"],
    quote: "John Corlett",
  },
  automation: {
    name: "Process automation",
    path: "/business-process-automation-services",
    action: "Automate a workflow",
    line: `${BUILD_PRICE} USD a month to build. Optional maintenance is ${MAINTENANCE_PRICE} a month after launch.`,
    seo: "Business process automation services",
    description:
      `I automate workflows for ${BUILD_PRICE} a month. Optional maintenance is ${MAINTENANCE_PRICE} a month after launch. Estimate your savings and see 12 examples.`,
    headline: "One order. Three systems.",
    pitch:
      "A freight order arrives by email. Someone types it into a spreadsheet, then into dispatch software. I cut out the spreadsheet. Routine orders go straight through.",
    steps: [
      [
        "Audit the work",
        "I’ll follow the work with your team, looking for delays and repeat tasks. Together we’ll pick the one that could save you the most time and money.",
      ],
      [
        "Build a prototype",
        "In week one, your team gets a working version to try. For a freight order, that could mean sending the delivery date straight from an email to dispatch.",
      ],
      [
        "Test the exceptions",
        "What if an address is missing or a rate changes? We’ll try those cases and decide when the system should ask a person to step in.",
      ],
      [
        "Run both in parallel",
        "Your current system stays in charge. I’ll run the same work through the new one and compare results, so we can catch mistakes without booking an order twice.",
      ],
      [
        "Roll it out",
        "Once we’re happy with the results, I’ll switch the workflow over, walk your team through it and leave them a written guide.",
      ],
    ],
    question: "Do you offer AI automation services?",
    answer:
      "Yes. I build AI into the tools your team already uses to automate repetitive work, from sorting incoming requests to summarising calls and updating records. You decide which steps need a person’s approval.",
  },
} as const;

export type ServiceKey = keyof typeof services;
export const serviceKeys = Object.keys(services) as ServiceKey[];
export function isServiceKey(key: unknown): key is ServiceKey {
  return typeof key === "string" && Object.hasOwn(services, key);
}
