import { AVAILABILITY } from "./availability";
import { BUILD_PRICE, BUILD_USD, MAINTENANCE_PRICE, PRICE, RETAINER_TERMS, DAYS, REFUND, REFUND_PERCENT, PRICE_USD } from "./offer";
import { isPreview } from "@/lib/preview";
import { EMAIL } from "./socials";
import { workflows, monthlySaving, dollars, number } from "./workflows";

export type Reply = {
  text: string;
  choices?: string[];
  estimateQuestion?: string;
  handoff?: boolean;
};
export type Topic = Reply & { id: string; examples: string[] };

export const automationAnswers: Record<string, Reply> = {
  price: {
    text: "Damir charges " + BUILD_PRICE + " USD a month for automation. The total depends on how long the build takes.\n\nAfter launch, optional maintenance is " + MAINTENANCE_PRICE + " USD a month. Damir watches for errors and fixes the workflow if a tool changes.",
    choices: ["What does maintenance cover?", "Estimate my savings", "How does the trial work?"],
  },
  trial: {
    text: "You pay " + BUILD_PRICE + " USD for the first month up front. Try a prototype with your own sample data in week one. Stop at the end of that week and Damir refunds " + dollars.format(BUILD_USD * REFUND_PERCENT / 100) + " the same day. That’s " + REFUND + " of your first month’s payment. Your cost is " + dollars.format(BUILD_USD * (100 - REFUND_PERCENT) / 100) + ".",
  },
  term: {
    text: "Damir charges " + BUILD_PRICE + " USD a month. The build runs month to month. If you stop after week one, Damir refunds " + REFUND + " of your first month’s payment. Confirm the timeline and notice period with him before you start.",
    choices: ["How does the trial work?", "What does maintenance cover?"],
  },
  first: {
    text: "Pick one job the team keeps doing by hand. Damir times it, builds a prototype in week one and tests it with your team. At handover you get the workflow in your own tools, a walkthrough and written instructions.",
    choices: ["How much does it cost?", "What does maintenance cover?"],
  },
  value: {
    text: "Say you get 50 hours back every month at $50 an hour. That’s $2,500 of staff time. Four months of use would cover one month of development at " + BUILD_PRICE + ", before software costs. How often does your team do the task?",
    choices: ["Estimate my savings", "What does maintenance cover?"],
  },
};

const vocabulary: Record<string, string[]> = {
  accounting: ["accounts payable", "manual invoice matching", "invoice processing", "check invoices", "automate invoices", "automate invoice processing", "invoices purchase orders bills", "bookkeeping accounting duplicate payments", "vendor receipts"],
  healthcare: ["medical referrals", "patient referrals", "handle referrals", "clinic", "patients intake appointments", "dental practice", "hospitals clinics reception", "healthcare administration"],
  legal: ["legal services", "law firm lawyer", "signed contracts leases", "lease agreement renewal deadline"],
  insurance: ["insurance adjuster", "claims paperwork", "claim missing evidence", "policy coverage"],
  freight: ["freight order entry", "book a load", "orders into dispatch"],
  logistics: ["logistics billing", "freight trucking carrier", "proof of delivery", "delivery slips shipments", "drivers couriers"],
  hospitality: ["hospitality travel agency", "hotels guest feedback", "hotel reviews booking complaints", "hotel", "hospitality automation", "hotel use ai", "resort housekeeping", "room reservations", "group bookings", "rooming list"],
  ecommerce: ["ecommerce retail shop", "product returns refunds", "return order online shop", "exchange items warehouse shopify", "size exchange"],
  construction: ["construction builder", "architectural plans drawings", "building contractors", "site crew blueprint revisions"],
  government: ["government council administration", "public sector department", "permit applications", "municipal permits"],
  manufacturing: ["manufacturing factory", "assembly line", "faulty batch recall", "production quality control parts", "batch tracing", "supplier certificates"],
  mortgages: ["mortgages borrowers", "mortgage business", "mortgage", "lending brokers", "bank loan application", "payslips missing documents"],
  software: ["customer support requests", "bugs tickets helpdesk", "software help desk", "tech support zendesk", "customer service team"],
};

const hooks: Record<string, string> = {
  accounting: "Paying a bill twice is awfully generous.",
  ecommerce: "“Did you get my return?” is a question you can get ahead of.",
  freight: "The customer already typed the order. Once should do it.",
  logistics: "Take a freight company that still enters every delivery twice.",
  software: "A report can be out of date before the meeting starts.",
  legal: "Page 47 is a terrible place to keep a deadline.",
  government: "The best time to spot a missing plan is before someone hits Submit.",
  healthcare: "Give the front desk more time for the person standing there.",
  mortgages: "Nobody enjoys asking for a payslip that’s already in the inbox.",
  hospitality: "The wedding party is looking at three venues. Who gets the first quote out?",
  insurance: "One clear request beats six rounds of email.",
  manufacturing: "The truck is loaded. Where’s the test certificate?",
  construction: "Extra work has a habit of disappearing between the site and the invoice.",
};

// Only these reviewed answers and local calculations can be displayed.
// The model retrieves a topic. It cannot make up prices, clients or commitments.
export const topics: Topic[] = [
  {
    id: "pitch",
    examples: ["convince me", "sell me on damir", "give me the pitch", "why should we hire you", "why choose him", "why damir", "what makes him different"],
    text: "Give him the bit of your business that makes you wince. A checkout where buyers disappear. A team spending Fridays copying numbers. He’ll put a price on it, build a fix and see if the number moves. That last part is the whole point.",
    choices: ["Show me a real automation example", "Is he worth it?"],
  },
  {
    id: "fit",
    examples: ["where do I start with automation", "what should we automate first", "what is worth automating", "why hire a designer for automation", "what makes a good candidate for automation"],
    text: "Start with a report everyone writes and nobody reads. Drop it. If the boss needs one number from it, put that number where they already work.\n\nWhat does your team keep doing out of habit?",
    choices: ["Can you automate an entire job?", "Estimate my savings", "What would you leave to a human?"],
  },
  {
    id: "staffing",
    examples: ["can you automate an entire job", "replace a team", "eliminate a role", "reduce headcount", "automate a whole department", "fewer staff", "end to end automation"],
    text: "Imagine 10 clerks retyping 360 delivery notes a day. Connecting dispatch to billing can eliminate that role. If 95% match automatically, one coordinator has 18 to check. At 20 minutes each, that’s six hours.\n\nTest the busiest day first. If 10% need checking, that’s 12 hours and you’d need two people. What usually holds up a job on your team?",
    choices: ["Freight billing", "Estimate my savings", "How does that help our bottom line?"],
  },
  {
    id: "judgement",
    examples: ["what would you leave to a human", "what should we avoid automating", "what if AI gets it wrong", "human approval review", "how reliable is it", "can I trust AI"],
    text: "Let the software read the invoice. Let a person release the money. Damir can start with past examples, track the mistakes and keep the source beside every suggestion so someone can check it in seconds.",
  },
  {
    id: "value",
    examples: ["is he worth it", "why pay so much", "too expensive", "justify the price", "worth the money", "what is the catch"],
    text: "Start with the bill you already pay. At $60 an hour you’d need about " + Math.ceil(PRICE_USD / 60) + " hours back each month to cover the " + PRICE + " product retainer in staff time. What would one more paying customer be worth?",
    choices: ["Estimate my savings", "How does the trial work?"],
  },
  {
    id: "price",
    examples: ["how much does it cost", "how much does he charge", "price pricing", "what are the rates", "budget hourly rate fees", "how much to hire", "monthly retainer", "charge per month", "minimum commitment"],
    text: "Product work costs " + PRICE + " USD a month for " + DAYS + ". It’s month to month. " + RETAINER_TERMS,
    choices: ["How does the trial work?", "What would I get in week one?"],
  },
  {
    id: "trial",
    examples: ["first week trial", "try before committing", "refund policy", "money back", "stop after a week", "what if it doesn't work out"],
    text: "The first week costs " + dollars.format(PRICE_USD - PRICE_USD * REFUND_PERCENT / 100) + " USD if you stop then. You pay " + dollars.format(PRICE_USD) + " up front and Damir refunds " + dollars.format(PRICE_USD * REFUND_PERCENT / 100) + " (" + REFUND + ") that day.",
    choices: ["What happens in week one?"],
  },
  {
    id: "term",
    examples: ["one off project", "short sprint", "small budget", "cheaper discount", "one week only", "how long contract cancellation", "month to month", "notice period", "fixed price"],
    text: "Product work runs month to month at " + PRICE + " USD. " + RETAINER_TERMS,
    choices: ["How does the trial work?"],
  },
  {
    id: "first",
    examples: ["what happens in week one", "first week deliverables", "weekly progress updates", "what do I get", "process onboarding steps", "how does it work", "get started"],
    text: "You and Damir choose one task your customers need to complete. In the first week he builds a working prototype you can try with them. Each week you get a new build and a short Slack update on what changed and what needs your input.",
    choices: ["How much does it cost?", "Can we work remotely?"],
  },
  {
    id: "available",
    examples: ["available availability schedule", "taking new clients", "when can you start", "book a call meeting", "start date book time", "free next month"],
    text: "Damir is " + AVAILABILITY.label.toLowerCase() + ". When would you like to start?",
  },
  {
    id: "remote",
    examples: ["remote worldwide location", "time zone collaboration", "timezone overlap", "where is he based", "async meetings communication"],
    text: "Damir has worked remotely since 2018. He agrees on a window for live conversations and puts decisions in writing. No one needs to set an alarm for a status update. Send him your time zone to check the overlap.",
  },
  {
    id: "about",
    examples: ["who is damir", "background experience career", "tell me about damir", "years designing", "his history", "tell me about your experience", "see his cv", "resume", "résumé"],
    text: "Damir’s a product designer with a thing for the bottom line. He’s been at it since 2009, including stints at Booking.com and Envato. These days he uses AI to turn ideas into apps you can actually try.",
    choices: ["Which clients has he worked with?", "What can he help me with?"],
  },
  {
    id: "services",
    examples: ["services", "what can he do", "what can you help with", "what does damir do", "what does he actually do", "what do you offer", "hire designer", "help my team", "I need design help", "can you handle our work"],
    text: "Got an idea? He can get the first version out. Got a product? He can find the part costing you customers. He also builds AI features, data tools and automations. What would you most like to fix?",
    choices: ["We have a new product idea", "We spend too much time on admin", "How much does it cost?"],
  },
  {
    id: "platforms",
    examples: ["which platforms devices", "web ios android", "watchos macos", "ipad tvos carplay", "apple watch iphone apps", "mobile app designer"],
    text: "He designs and builds for the web, iOS and Android. He also designs for macOS, iPadOS, watchOS, tvOS and CarPlay. For a specific device, ask him about the build you have in mind.",
  },
  {
    id: "clients",
    examples: ["portfolio examples", "clients past work", "references testimonials", "companies worked with", "track record", "measurable impact results", "examples of prior projects", "projects shipped", "show me a case study", "case studies", "can we see some work"],
    text: "Two numbers worth a look. Booking.com estimated €35M in annual impact from conversion tests across three teams. At Envato, developers built 30+ apps using the redesigned API. Which story shall we get into?",
    choices: ["Booking.com", "Envato", "Show me a real automation example"],
  },
  {
    id: "booking",
    examples: ["booking.com", "booking conversion experiments", "checkout conversion rate", "booking payments", "booking dot com"],
    text: "The humble Pay button had quite a career. Damir worked on mobile payments, accessibility and performance at Booking.com. Across three teams, the experiments had an estimated €35M annual impact.",
  },
  {
    id: "envato",
    examples: ["envato", "developer experience api", "envato design sprints"],
    text: "The best review of a developer tool is what people build with it. At Envato, developers built more than 30 apps using the API Damir helped redesign.",
  },
  {
    id: "broker",
    examples: ["brokerengine", "broker engine", "mortgage timeline"],
    text: "Damir brought 15 stages of a mortgage into one timeline at BrokerEngine, so brokers could see which loans needed attention. There’s no published hours-saved figure for that redesign.",
  },
  {
    id: "product",
    examples: ["product redesign", "improve existing app", "ux audit", "design system", "website redesign", "fix onboarding conversion", "redesign dashboard"],
    text: "Where do customers hesitate, give up or ask for help? Damir can redesign that step and measure whether more people finish it.",
  },
  {
    id: "mvp",
    examples: ["mvp", "new product idea", "build an app", "prototype development", "startup founder", "launch product from scratch", "first version", "build my app"],
    text: "Launch the smallest thing someone would miss if you took it away. Damir can help you pick that first feature, design it and get it into customers’ hands. You get a build to try every week.",
  },
  {
    id: "data",
    examples: ["dashboards data visualisation", "data visualization analytics reporting", "dashboards", "dashboard", "charts graphs metrics", "complex datasets"],
    text: "What decision should the numbers make easier? That’s where Damir starts. Take Rankdat. Pick two countries, compare them and check what’s behind the rankings.",
  },
  {
    id: "ai",
    examples: ["AI integration", "AI", "chatbot", "build a chatbot", "experience with AI", "artificial intelligence", "add ai features", "ai chatbot", "llm api", "AI assistant development", "image generation"],
    text: "Give AI a job with a clear finish line. Damir built DoNotStay to read hotel reviews for him. One click, about ten seconds, and he can see the verdict and the evidence.",
    choices: ["How much time does DoNotStay save?", "Who pays for AI tools?"],
  },
  {
    id: "tools",
    examples: ["who pays for ai tools", "api costs", "model fees", "software subscriptions included"],
    text: "Damir covers his own design and AI tools. Model usage inside your product runs on your accounts, so you pay those charges directly.",
  },
  {
    id: "systems",
    examples: ["spreadsheet", "spreadsheets", "copy data from email", "data entry", "connect systems", "CRM follow ups", "CRM", "sync orders", "integrations", "Excel imports"],
    text: "There’s a good chance that copy and paste routine can retire. Start by matching one incoming record to the right row in your system. Check for duplicates and send anything ambiguous to a person. Damir would need to confirm what your tools allow.",
    choices: ["Estimate my savings", "How would we start?"],
  },
  {
    id: "leads",
    examples: ["lead generation", "lead qualification", "sales enquiries", "leads follow up", "sales team"],
    text: "Start with the leads you’ve already paid for. Match each enquiry to your CRM, flag duplicates and draft the first reply for approval. Five minutes saved on 300 enquiries a month gives your team 25 hours back. For traffic or ad buying, ask Damir what’s in scope.",
    choices: ["Estimate my savings", "How would we start?"],
  },
  {
    id: "payroll",
    examples: ["payroll", "timesheets", "wages", "expenses expense reports"],
    text: "Start with the checks before payroll. Flag missing hours and duplicate entries, then let a person approve the numbers. Even five minutes saved across 600 timesheets a month would give you 50 hours back.",
    choices: ["Estimate my savings", "How would we start?"],
  },
  {
    id: "automation",
    examples: ["automate a workflow", "automation services", "repetitive admin tasks", "cut manual work", "data entry", "spreadsheets emails crm follow ups", "save time paperwork", "process automation"],
    text: "Which task takes up most of your team’s time? Think of the last time someone had to copy details between two tools or chase a missing document.",
    choices: ["Check invoices", "Handle referrals", "Estimate my savings"],
  },
  {
    id: "rankdat",
    examples: ["rankdat", "real automation example", "automation case studies", "real world example automation result"],
    text: "Damir built Rankdat to compare countries using public data. When he uploads a spreadsheet, it checks the figures and flags country names it can’t match before calculating the rankings. He’s published 26 rankings covering 1,846 country entries.",
    choices: ["Show me the weekly traffic report", "How much time did that save?", "What does a build cost?"],
  },
  {
    id: "weeklyReport",
    examples: ["Damir’s weekly traffic report", "his automated SEO report"],
    text: "Here’s the visitor count from Damir’s 21 December 2026 report, comparing one week with the next.\n\nPortfolio   91 → 85\nBeamy   27 → 49\nDoNotStay   638 → 278\n\nBeamy was the only site to gain visitors. The full report combines Vercel, Google and Bing, so Damir can check whether search traffic changed too.",
    choices: ["How much time did that save?", "What does a build cost?"],
  },
  {
    id: "donotstay",
    examples: ["donotstay", "do not stay", "donotstay hotel reviews", "hotel verdict", "how much time does donotstay save"],
    text: "Damir used to spend 10–20 minutes per hotel looking for complaints about noise. His Chrome extension, DoNotStay, scans the reviews in about 10 seconds and shows the guest’s own words behind each warning.",
    choices: ["Estimate my savings"],
  },
  {
    id: "contact",
    examples: ["contact damir", "talk to human", "ask him directly", "send an email", "email address", "speak to damir", "get in touch", "how do I hire him"],
    text: "To get a reply, send Damir a separate enquiry with your email address. You can edit it before sending, or email him directly at " + EMAIL + ".",
    handoff: true,
  },
  {
    id: "secretary",
    examples: ["are you real", "are you an ai", "how does this chat work", "who am i talking to", "are you damir", "is chat private"],
    text: isPreview
      ? "I’m Damir’s AI assistant. I look up answers from this site in your browser. Chats aren’t saved in this preview."
      : "I’m Damir’s AI assistant. I look up answers from this site in your browser. Damir gets an email with your chat questions and my replies, so please leave out private details.",
    choices: ["What can Damir help with?", "Estimate my savings"],
  },
  {
    id: "beamy",
    examples: ["beamy", "audiobooks", "audio player mac iphone"],
    text: "Damir built Beamy to listen to his own audiobook files. There’s no Beamy account or Beamy server. It uses your iCloud account to sync your place, so you can pause on your iPhone and carry on from the same sentence on your Mac.",
  },
  {
    id: "stylespin",
    examples: ["stylespin", "fashion shoots", "clothes clothing product photos"],
    text: "Damir built StyleSpin for people selling clothes online. They could upload a photo of a garment on a hanger and see how it might look on a person. He started in 2025 and stopped working on it in 2026.",
  },
  ...workflows.map((item): Topic => {
    const { hours, value } = monthlySaving(item.volume, item.before - item.after, item.rate);
    const workload = number.format(item.volume) + " " + item.unit + " a month";
    const change = item.review
      ? "At " + workload + ", cutting average handling time from " + item.before + " minutes to " + item.after + " minute"
      : item.after === 0
      ? "At " + workload + ", removing the " + item.before + "-minute task"
      : "Going from " + item.before + " to " + item.after + " minutes across " + workload;
    return {
      id: item.id,
      examples: [item.industry, item.task, ...vocabulary[item.id]],
      text: hooks[item.id] + " " + item.action + "\n\n" + change + " frees up about " + number.format(Math.round(hours)) +
        " hours. That’s " + dollars.format(value) + " in staff time at " + dollars.format(item.rate) + "/hr. How many do you handle a month?",
      choices: ["Estimate my savings", "How would we start?"],
    };
  }),
];
