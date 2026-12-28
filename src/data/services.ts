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
    example: "checkout",
    steps: [
      [
        "Watch people use it",
        "I’ll watch customers use your product and read the questions they send to support. Where do they lose confidence? What do they already love?",
      ],
      [
        "Design the right scope",
        "Sometimes a clearer checkout is enough. Sometimes the whole product needs a rethink. I’ll build a working prototype so customers can try the new design alongside the current one.",
      ],
      [
        "Plan the launch",
        "I’ll work with your engineers on the build, from the shared components to the awkward edge cases. We’ll decide what to launch together and how to tell if it helped.",
      ],
    ],
    question: "How do you decide what to keep?",
    answer:
      "I ask regular customers to show me their shortcuts and routines. If they can finish a task in seconds today, I want to see them do it just as quickly in the new design.",
    cases: ["brokerengine", "booking-com"],
    quote: "Veniamin Kleshchenkov",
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
    steps: [
      [
        "Pick the first use case",
        "Show me your pitch, prototype or code. We’ll pick the first group of customers and decide what they need on day one.",
      ],
      [
        "Put it in their hands",
        "In the first week I’ll build something a customer can try. We’ll watch them use it and decide what needs work before launch.",
      ],
      [
        "Open for business",
        "I’ll get sign-up, payments and support ready, check accessibility and handle the release. For a native app, that includes the store listing and submission.",
      ],
    ],
    question: "Can you take over an AI-generated prototype?",
    answer:
      "Yes. I’ll review it first, keep the parts that hold up and tell you which assumptions we need to test before customers rely on it.",
    cases: ["nametag", "resell-calendar"],
    quote: "Chris Thelwell",
  },
  ai: {
    name: "AI integration",
    path: "/ai-integration-services",
    action: "Add an AI feature",
    line: "Bring the AI tasks people do in another tab into your product.",
    seo: "AI integration services for product teams",
    description:
      "I design and build AI features inside existing web and mobile products. Explore real interfaces for reviewing evidence, correcting mistakes and handling delays.",
    headline: "What are your users pasting into ChatGPT?",
    pitch:
      "Maybe it’s a call transcript they need to turn into a brief. Or three quotes they want to compare. I design and build AI features that let people do that work inside your product.",
    highlight: "inside your product",
    example: "donotstay",
    exampleName: "DoNotStay",
    artifact:
      "Open “Evening music” and read the second sentence. The guest’s room was quiet. That’s a test I’d keep for the AI. It should flag the late music without claiming that every room was noisy.",
    steps: [
      [
        "Choose a useful task",
        "Show me what people copy out of your app and what they bring back. We’ll choose a task and measure how long it takes today.",
      ],
      [
        "Try it on real examples",
        "In week one, I’ll build a prototype using examples you approve. We’ll check what the AI missed, what it added without evidence and how long corrections took.",
      ],
      [
        "Connect it to your product",
        "If the prototype saves time after those checks, I’ll connect it to your data and permissions. We’ll keep the tricky cases to test future changes.",
      ],
    ],
    question: "What will it cost to run the AI feature?",
    answer:
      "It depends on how much information each request uses and how often people use the feature. I’ll test a typical batch and estimate your monthly bill before launch. You pay the AI provider directly. I cover my own development tools.",
    cases: ["beyondwords", "creative-ai"],
    quote: "Roelof Pieters",
  },
  data: {
    name: "Data visualization",
    path: "/data-visualization-services",
    action: "Make complex data usable",
    line: "Give people a way to find, compare and act on the numbers that matter.",
    seo: "Data visualization services for product teams",
    description:
      "Data visualization services for dashboards, open data portals and interactive reports. See work for the NSW and Queensland governments and explore Rankdat.",
    headline: "See the difference.",
    pitch:
      "I design and build interactive charts, maps and dashboards so people can spot a change, see who it affects and trace it back to the source.",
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
    quote: "Patrick O'Flaherty",
  },
  automation: {
    name: "Process automation",
    path: "/business-process-automation-services",
    action: "Automate a workflow",
    line: "Stop copying the same details between emails, spreadsheets and software.",
    seo: "Business process automation services",
    description:
      `I automate workflows for ${BUILD_PRICE} a month. Optional maintenance is ${MAINTENANCE_PRICE} a month after launch. Estimate your savings and see 12 examples.`,
    headline: "One order. Three systems.",
    pitch:
      "Take a freight order. Your team copies it from an email into a spreadsheet, then into dispatch software. In this example, I send the details straight to dispatch and flag exceptions for review.",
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
        "Once we have the address, I’ll run the order through both systems and compare the results. Only your current system can book the delivery.",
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
