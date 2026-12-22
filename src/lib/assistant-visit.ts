import type { Reply } from "@/data/answers";
import { BUILD_PRICE, MAINTENANCE_PRICE, PRICE, RETAINER_TERMS } from "@/data/offer";
import { decisionFor, decisionsForProject } from "@/data/decisions";
import { cases } from "@/data/projects";
import { products, isProductKey } from "@/data/products";
import { isPreview } from "./preview";
import { services, serviceKeys, type ServiceKey } from "@/data/services";
import { dollars, formatHours, monthlySaving, number, workflows } from "@/data/workflows";
import type { Conversation } from "./assistant";
import { productService } from "./assistant-project";

export const reviewFigures = "Is this worth it for us?";
export const askSupport = "Do we need maintenance?";
export const showExample = "What did Damir do here?";
export const recall = "Where were we?";
const reuse = "Could this work for us?";
const oldSystems = "Can we keep our old software?";
const why = "Why hire Damir?";
const pricing = "What does it cost?";
const launch = "What happens in week one?";
const impact = "What changes for our team?";
const comparison = "How do the two offers differ?";

export type Interest = { service: ServiceKey; weight: number };
export type Page = { service?: ServiceKey; hint?: ServiceKey; example?: string; path: string; label?: string };

const sections = new Map([
  ["/", "Home"], ["/portfolio", "Work"], ["/decisions", "Design decisions"], ["/services", "Services"],
  ["/about", "About"], ["/contact", "Contact"], ["/blog", "Writing"], ["/testimonials", "Testimonials"],
  ["/links", "Links"], ["/kaboom", "Kaboom!!"], ["/craft", "Craft"],
]);

// Allowlisted topics only. Never collect URLs, referrers, form fields, cursor
// paths or time spent reading. A visit is a weak signal, a chosen service a strong one.
export function pageContext(path: string, choice?: ServiceKey): Page {
  const service = path === "/contact" ? choice : serviceKeys.find((k) => services[k].path === path);
  const [, area, slug] = path.split("/");
  const decision = area === "decisions" && slug ? decisionFor(slug) : undefined;
  const key = decision?.project ?? (area === "portfolio" || area === "products" ? slug : "");
  const project = Object.hasOwn(cases, key) ? cases[key] : undefined;
  const product = isProductKey(key) ? products[key] : undefined;
  const excerpt = decision?.summary ?? project?.summary ?? product?.summary ?? (key && decisionsForProject(key)[0]?.summary);
  return {
    path, service,
    label: sections.get(path) ?? (service ? services[service].name : decision?.title ?? product?.name ?? project?.heading),
    hint: project?.service ?? product?.service,
    example: excerpt ? "Here’s how Damir describes it.\n\n“" + excerpt + "”" : undefined,
  };
}

export function visit(labels: string[], page: Page) {
  const { label } = page;
  return label ? [...labels.filter(name => name !== label).slice(-5), label] : labels;
}

export function interestFor(recent: Interest[]) {
  const weights = new Map<ServiceKey, number>();
  for (const { service, weight } of recent) weights.set(service, (weights.get(service) ?? 0) + weight);
  // Newest wins ties. Only used for suggestions, never to decide a quote.
  return recent.reduce<ServiceKey | undefined>((best, { service }) =>
    !best || weights.get(service)! >= weights.get(best)! ? service : best, undefined);
}

const openers: Record<ServiceKey, string> = {
  automation: "What’s one thing your team would happily never do again?",
  product: "Where are customers getting stuck?",
  data: "What decision should the numbers help you make?",
  ai: "What would you trust AI to do, and what would you want to check?",
  mvp: "What’s the first thing someone should be able to do with your product?",
};

const craftTopics = {
  speed: ["Can he guarantee four 100s?", "Scores vary by device and connection. Damir’s homepage reached 100 in all four Google Lighthouse categories in one run. For your site he’d start with the slowest step your customers actually use and measure it before and after the change."],
  access: ["How does he check accessibility?", "Damir pairs automated checks with keyboard navigation, larger text, contrast and reduced motion. A perfect automated score still leaves things for people to test, like whether you can finish a purchase without a mouse."],
  discovery: ["Does he handle SEO?", "Yes. Damir looks at what people search for, writes page titles and descriptions, and checks what search engines can crawl. He also designs a separate image for each page so shared links are easy to tell apart."],
} as const;

const starters: Record<ServiceKey, string> = {
  automation: "What should we automate first?",
  product: "Can he improve an existing app?",
  data: "Has he worked on dashboards?",
  ai: "Has he built AI features?",
  mvp: "Can he build an MVP?",
};

export function welcome(page: Page, interest?: ServiceKey, hasFigures = false): Reply {
  if (page.path === "/kaboom") {
    return { text: "What would you like to know about the game?", choices: ["How do you play?", "Which devices?", "When can I play?"] };
  }
  if (page.path === "/craft") return {
    text: "What would you like to know about the way Damir builds products?",
    choices: Object.values(craftTopics).map(([prompt]) => prompt),
  };
  if (page.example) return { text: "What would you like to know about this project?", choices: [showExample, reuse, pricing] };
  if (page.service === "automation") {
    return { text: openers.automation, choices: [oldSystems, hasFigures ? "Use my numbers" : "Estimate my savings", "How much does it cost?"] };
  }
  if (page.service) return { text: openers[page.service], choices: [starters[page.service], launch, pricing] };
  if (page.path === "/about" || page.path === "/testimonials") {
    return { text: "What would you like to know about Damir?", choices: [why, "Who has he worked with?", "Is he available?"] };
  }
  if (page.path === "/portfolio" || page.path === "/decisions") {
    return { text: "What kind of work would you like to see?", choices: ["Booking.com", "Show me a real automation example", "Which clients has he worked with?"] };
  }
  return {
    text: "What would you like to know about working with Damir?",
    choices: [hasFigures ? "Use my numbers" : interest ? starters[interest] : why, page.path === "/services" ? comparison : pricing, "Is he available?"],
  };
}

export function followUps(page: Page, last: Reply | undefined, state: Conversation, moved: boolean) {
  if (!last || last.handoff) return;
  if (state.support?.asking || (state.estimate && !state.estimate.rate)) return last.choices;
  const hint = page.example ? showExample : page.service ? starters[page.service] :
    page.path === "/contact" ? "Is he available?" : undefined;
  if (moved) return [...new Set([...(hint ? [hint] : []), recall, ...(last.choices ?? [])])].slice(0, 3);
  return last.choices;
}

// The general conversation state is unchanged by a page-specific answer.
// Tag only subjects the visitor actually asked to discuss.
type ContextualReply = Reply & { subject?: string };
const discussed: Record<string, string> = {
  retainer: "the " + PRICE + " monthly retainer", build: "automation at " + BUILD_PRICE + " a month",
  trial: "the trial and refund", first: "what you could test in week one", remote: "working remotely across time zones",
  rankdat: "Rankdat’s spreadsheet imports", weeklyReport: "the weekly traffic report",
  available: "Damir’s availability", maintenance: "optional maintenance", legacy: "keeping your existing software",
  mvp: "building a first version of your product", product: "redesigning your product", data: "data visualisation", ai: "AI integration",
};
export function contextualReply(text: string, state: Conversation, page: Page, interest?: ServiceKey,
  visited: string[] = [], topics: string[] = [], isPrivate = false): ContextualReply | undefined {
  const service = page.service ?? page.hint ?? (state.automation ? "automation" : interest);
  if (/\b(?:log(?:ged|ging|s)?|record(?:ed|ing|s)?|sav(?:e[ds]?|ing)|stor(?:e[ds]?|ing)|keep|read|see|private|privacy|share[ds]?)\b/i.test(text)
    && /\b(?:chat|chats|conversations?|messages?|transcripts?|what i (?:type|ask|write))\b/i.test(text)) {
    if (isPreview || isPrivate) return { text: "Saving is off in this tab. Your new messages stay here. If you use Ask Damir, you can review a separate question before sending it by email." };
    return { text: "Damir saves chats by default to see what people ask and improve the site. Choose Stop saving to keep new messages private in this tab. Please leave out personal or confidential details." };
  }
  if (/what (?:pages|.*(?:looked at|visited|browsed)|do you know about me)|where have (?:i|we) been|browsing history|tracking me|what (?:are you tracking|can you see)/i.test(text)) {
    const recent = visited.length ? "Recent pages in this tab include " + new Intl.ListFormat("en").format(visited.map(name => "“" + name + "”")) + ". " : "";
    const lead = interest ? "My best guess is " + services[interest].name + ". " + openers[interest] : "What are you hoping to get done?";
    return {
      text: recent + "I use those topics, our chat and any figures you try here. Refreshing clears that context.\n\n" + lead,
      choices: [recall, interest ? starters[interest] : why],
    };
  }
  if (page.path === "/craft" && !/price|cost|how much|hire|available/i.test(text)) {
    const key = /lighthouse|four 100s|page ?speed/i.test(text) ? "speed"
      : /accessib|wcag|screen reader/i.test(text) ? "access"
      : /\bseo\b|open graph|search engines/i.test(text) ? "discovery" : undefined;
    if (key) return { subject: key, text: craftTopics[key][1] };
  }
  if (page.path === "/kaboom" || /\bkaboom\b/i.test(text)) {
    if (/when.*(?:play|game|coming)|launch date|release|waitlist|sign up|game available/i.test(text)) {
      return { text: "There’s no release date on the page yet. " + (isPreview ? "The waitlist is off in this private preview." : "Join the waitlist with your email to hear when you can play.") };
    }
    if (/platforms?|devices?|android|iphone|ipad|mac\b/i.test(text)) {
      return { text: "Damir’s building the game for iPhone, iPad and Mac." };
    }
    if (/how (?:do|can|does).*play|kaboom|game\b/i.test(text)) {
      return { text: "You take turns firing across a pixel landscape. Every shot reshapes the ground. The tour takes you from Edo Japan to Bali to New York." };
    }
  }
  if (page.example && /^(?:what did (?:damir|he|you) do (?:here|on this project)|tell me about (?:this|this project|this page)|what(?:’s|'s| is) this (?:project|about)|explain this(?: project| page)?)[?.!]*$/i.test(text)) {
    return { text: page.example, subject: "clients", choices: [reuse, launch] };
  }
  if (text === reuse && service) return {
    text: "Here’s how Damir would start.\n\n“" + services[service].steps[0][1] + "”", subject: service, choices: [launch, pricing],
  };
  if (/^(?:what (?:do you remember|are we talking about|have (?:i|we) (?:looked at|discussed|talked about)|did we (?:talk about|discuss)|was i looking at)|where were we|recap|summari[sz]e (?:our|the) (?:chat|conversation))[?.!]*$/i.test(text)) {
    const item = workflows.find(w => w.id === state.workflow) ?? state.task;
    const lines = [];
    if (state.business) lines.push("You work in " + state.business + ".");
    if (state.timing) lines.push(state.timing === "flexible" ? "Your timing is flexible." : "You’d like to start " + state.timing + ".");
    if (item) lines.push("We were looking at " + item.task.toLowerCase() + ".");
    const e = state.estimate;
    if (e?.volume && e.minutes && e.rate && e.minutes > 0) {
      const { hours, value } = monthlySaving(e.volume, e.minutes, e.rate);
      lines.push((state.sample ? "The example uses " : "We used ") + number.format(e.volume) + " " + (item?.unit ?? "tasks") + " a month. That frees up " + formatHours(hours) + ", worth " + dollars.format(value) + " in staff time each month.");
    }
    if (state.support?.owner) lines.push(state.support.owner === "team" ? "Your team can look after the workflow." : "Nobody owns the fixes yet.");
    if (state.support?.impact) lines.push(state.support.impact === "high" ? "A day offline would put work at risk." : "You can work around a day offline.");
    const subjects = [...new Set([...(state.service ? [state.service] : []), ...topics])].map(t => discussed[t]).filter(Boolean);
    if (subjects.length) lines.push("We talked about " + new Intl.ListFormat("en").format(subjects) + ".");
    if (!lines.length && service) lines.push("We can pick up with " + services[service].name + ". " + openers[service]);
    const choices = [];
    if (!topics.includes("first")) choices.push(launch);
    if (!topics.includes(state.automation ? "build" : "retainer")) choices.push(pricing);
    if (!topics.includes("available")) choices.push("Is he available?");
    return { text: lines.join(" ") || "We haven’t picked a project yet. What are you working on?", choices: e?.volume ? ["Use my numbers", impact] : choices.slice(0, 2) };
  }
  if (/old software|legacy|outdated|ancient (?:software|system)|dinosaur|no api|old (?:tools?|system|erp)|replace (?:our|the) (?:system|software)|doesn.t have an api/i.test(text)) {
    return {
      text: "If the old system still does its job, keep it. Look for an export, an import or a supported connection first. Damir can test one real handoff with sample data before you commit.\n\nWhich two tools make someone type the same thing twice?",
      subject: "legacy", choices: ["We copy data from email to Excel", "We use a CRM", impact],
    };
  }
  if (/what changes for our team|too many (?:cooks|people)|handoffs?|avoid hiring/i.test(text)) {
    return {
      text: "Some jobs disappear. A live list of open bugs can replace four daily reports. Other jobs get smaller. Standard orders book themselves and your team handles the exceptions.\n\nWhat would stop happening if you switched off one of your spreadsheets tomorrow?",
      subject: "staffing", choices: ["Can you automate an entire job?", oldSystems, "How does that help our bottom line?"],
    };
  }
  if (text === comparison || /build (?:vs\.?|or) retainer|which (?:offer|service|package)|difference.*retainer/i.test(text)) {
    return {
      text: "One repeatable process in your existing tools? The automation build is " + BUILD_PRICE + " a month, with optional monitoring and fixes after launch for " + MAINTENANCE_PRICE + " a month.\n\nDesigning and building a product together? The retainer is " + PRICE + " a month. " + RETAINER_TERMS,
      subject: "comparison", choices: [starters.automation, starters.mvp],
    };
  }
  if (text === "What about my project?" || /^(?:what (?:do you think i.m interested in|(?:might|would|could) (?:interest me|you recommend)|do you (?:suggest|recommend))|based on (?:what|my|the pages).*(?:recommend|suggest)|what (?:should|would) (?:i|we) (?:look at|explore) next)[?.!]*$/i.test(text)) {
    const pick = interest ?? service;
    return { text: pick ? "A good starting point is " + services[pick].name + ". " + openers[pick] : "Are you building something new or trying to fix a bottleneck in something you already have?", choices: pick ? [starters[pick], pricing] : [starters.mvp, starters.automation] };
  }
  if (/^what (?:happens|would (?:you|he|damir) do) in week (?:one|1)/i.test(text) && service && service !== "automation") {
    return { subject: "first", text: "For " + services[service].name + ", here’s Damir’s plan.\n\n“" + services[service].steps[0][1] + "”\n\nYou get a build to try and a written update.", choices: [pricing, "How does the trial work?"] };
  }
  if (text === "Who has he worked with?") return { subject: "clients", text: "At Booking.com, Damir led design across mobile payments, accessibility and performance. At Envato, he helped redesign the developer API. Which one interests you?", choices: ["Booking.com", "Envato"] };
}

export function visitorService(text: string): ServiceKey | undefined {
  const product = productService(text);
  if (product) return product;
  if (/\b(automation|automate|invoices?|freight|dispatch|change orders?|workflows?|maintenance|legacy|old software)\b/i.test(text)) return "automation";
}
