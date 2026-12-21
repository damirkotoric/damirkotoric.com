import { PRICE, PRICE_USD, RETAINER_TERMS } from "@/data/offer";
import { dollars } from "@/data/workflows";
import type { Conversation, Turn } from "./assistant";

export const newProject = /\b(?:different|separate|another|new|unrelated) project\b|\b(?:switch(?:ing)? (?:topics|projects)|start over)\b/i;
export const asksStart = /\b(?:availability|available|start date|when.{0,35}(?:start|begin|free))\b/i;

// The product a visitor asks for is stronger evidence than the sector
// they work in. Use the same routing for the session and the answer.
export function productService(text: string) {
  if (/\b(?:mvp|new product|launch an app|marketplace|(?:ordering|customer|client|supplier|web) portal)\b/i.test(text)) return "mvp";
  if (/\b(?:redesign|existing app|product retainer|checkout|conversion rate|cart abandonment)\b/i.test(text)) return "product";
  if (/\b(?:ai (?:integration|features?|assistant|copilot)|chatbots?|(?:summari[sz]e|summari[sz]ing) (?:patient|clinical) notes)\b/i.test(text)) return "ai";
  if (/\b(?:data visuali[sz]ation|dashboards?)\b/i.test(text)) return "data";
}

export const approvalQuestions: Record<string, string> = {
  productSupport: "Who would handle fixes and updates to our product after launch, and what would that cost?",
  agreement: "Could you review our NDA before we share any details?",
  ownership: "Who would own the source code and design files?",
  compliance: "Could we review the compliance requirements before proceeding?",
  dataFlow: "What data would leave our systems and which providers would receive it?",
};

export function projectOpening(text: string, state: Conversation): Turn | undefined {
  if (state.service === "product" && /\bcheckout\b/i.test(text)) {
    return { state: { ...state, topic: "checkout" }, text: /rebuild/i.test(text)
      ? "Usually, yes. Damir can check what your current store lets you change, then test one step with customers before considering a rebuild."
      : "Damir can compare completion rates at each step and test the biggest drop first. Do shoppers leave when entering their address, choosing delivery or paying?",
      choices: ["Has he done anything similar?", "What would it cost?"] };
  }
  if (state.service === "ai" && /\b(?:patient|clinic|clinical|medical)\b/i.test(text)) {
    return { state: { ...state, topic: "ai" }, text: "For a clinical summary, a useful first test is a fictional note and a draft beside it. Can a clinician quickly spot missing details and check each statement against the source? Please don’t share patient records here." };
  }
  if (state.service === "mvp" && state.ordering) {
    return { state: { ...state, topic: "mvp" }, text: "Start with one repeat customer placing a real order. Damir could prototype the order form and confirmation first. Do customers need to change quantities, delivery dates or both?" };
  }
  if (state.service === "mvp" && /\bmarketplace\b/i.test(text)) {
    return { state: { ...state, topic: "mvp" }, text: "For a marketplace, start with one successful match. Damir could prototype how someone finds a provider, makes a request and gets a response. That gives both sides something to try in week one.", choices: ["What would it cost?", "Has he done anything similar?"] };
  }
  if (state.service === "data" && /\bsales\b/i.test(text)) {
    return { state: { ...state, topic: "data" }, text: "A rep might need to know which deal to follow up today. A manager might need to see where deals stall. Damir can prototype one of those views with sample data and see if the team makes a better decision.", choices: ["Has he done anything similar?", "What would it cost?"] };
  }
}

export function projectQuestion(text: string, state: Conversation): Turn | undefined {
  const reply = (topic: string, message: string, handoff = false): Turn =>
    ({ state: { ...state, topic }, text: message, handoff });
  // Do not infer commitments from a similar portfolio example.
  if (/\b(?:engineers?|developers?|engineering team|dev team)\b/i.test(text) && /\b(?:collaborate|work with|review|hand ?over|handoff)\b/i.test(text)) {
    const code = /\b(?:code|files|rights|ownership)\b/i.test(text);
    return reply("engineers", "Yes. Damir works with your design system and reviews changes with your engineers before release." +
      (code ? " Ask him to confirm in writing which source code, design files and licences transfer to you." : ""), code);
  }
  if (/\b(?:nda|non[- ]disclosure|confidentiality agreement)\b/i.test(text)) {
    return reply("agreement", "Damir would need to review the agreement first. You can ask him to do that by email and keep the project details out of this chat.", true);
  }
  if (/\b(?:who owns?|ownership|hand (?:over|off)|ip rights|intellectual property|rights to the (?:code|design))\b/i.test(text) && /\b(?:code|design|ip|rights|product|files|work|intellectual property)\b/i.test(text)) {
    return reply("ownership", "The published terms don’t specify ownership. Ask Damir to confirm what transfers to you, including source code, design files and any third-party licences, in writing before you start.", true);
  }
  if (/\b(?:hipaa|gdpr|soc ?2|compliance|compliant)\b/i.test(text)) {
    return reply("compliance", "I can’t confirm compliance. Damir and your privacy team would need to review the data flow, vendors and agreements first. Please keep real customer or patient records out of this chat.", true);
  }
  if (/\b(?:data|records|notes|documents|files|information)\b/i.test(text) && /\b(?:sent to|send to|shared with|stored|leave our|openai|third.party|training|providers?)\b/i.test(text)) {
    return reply("dataFlow", "That depends on the system you choose. No provider is agreed yet. Before a pilot, map what gets sent, who can access it and how long it’s kept. Use fictional examples until your team approves that setup.", true);
  }
  if (state.topic === "mvp" && state.ordering && /^(?:both|quantit(?:y|ies)|delivery dates?)\b/i.test(text)) {
    return reply("orderFields", "Then a useful first test is reordering from a previous order. Damir could check that the customer and the team both see exactly what changed before they confirm.", true);
  }
  if (state.topic === "tool" && /\b(?:design only|design it|we(?:.ll| can| will) (?:build|implement)|in.house)\b/i.test(text)) {
    return reply("designOnly", "Damir could prototype one report with sample data, then review the design with your engineers. He can confirm whether a design-only engagement fits.", true);
  }
  if (state.topic === "tool" && /\b(?:inside|implement|build|both|directly)\b/i.test(text)) {
    return reply("implementation", "You’d need hands-on implementation. Damir should confirm the platform and data connections before you plan around that.", true);
  }
  const tool = text.match(/\b(?:Power BI|Tableau|Looker|Metabase|Qlik|Snowflake)\b/i)?.[0];
  if (tool) {
    return reply("tool", "Damir would need to confirm what he can do in " + tool + ". Do you need someone to build the reports inside " + tool + ", or design the dashboard for your team to implement?");
  }
  if (state.topic === "remote" && /\b\d{1,2}(?::\d\d)?\s*(?:[ap]\.?m|to \d|[-–]\s*\d)|\b(?:mornings|afternoons|evenings)\b/i.test(text) && !text.includes("?")) {
    return reply("hours", "Damir can check that window against his calendar. Include your local time zone in the message so he can confirm.", true);
  }
  if (/\b(?:overlap|working hours|time difference)\b/i.test(text) && !/\b(?:save|saved|saving|savings)\b/i.test(text)) {
    return reply("remote", "Damir needs to confirm a specific time. What hours suit you in your local time? He can check the overlap and agree on a regular window for calls.", true);
  }
  if (/\b(?:guarantee\w*|promise|replicate|expect the same)\b/i.test(text) && /\b(?:booking\.com|conversion|checkout|lift|uplift|revenue)\b/i.test(text)) {
    return reply("conversion", "No one can guarantee a lift. Booking.com estimated €35M in annual impact across three teams’ experiments. For your checkout, Damir would find where shoppers drop out and test one change against completed purchases.");
  }
  if (/\b(?:climate|environmental|public sector|government)\b/i.test(text) && /\b(?:dashboards?|portals?|data|relevant work|examples?|similar)\b/i.test(text)) {
    return reply("climate", "Damir designed the NSW Climate Data Portal for the NSW Government. Researchers, emergency services and residents could select just the region they needed to download. For an accessible dashboard, he’d also test the same task by keyboard and at high zoom.");
  }
  if (/\b(?:relevant work|similar (?:work|project|experience)|done (?:anything|something|this) (?:like|similar)|worked on anything like)\b/i.test(text)) {
    const example = state.service === "product" ? "At Booking.com he worked on mobile payments, accessibility and performance. For a checkout, he’d look at where customers drop out and test one change against completed purchases."
      : state.service === "data" ? "Damir has worked on data visualisations for the NSW and Queensland governments. What decision does your team need to make?"
      : state.service === "ai" ? "In DoNotStay, Damir paired each AI verdict with the original reviews so people could check the evidence."
      : state.service === "mvp" ? "Damir designed and built Beamy, an audiobook player for iPhone and Mac. What’s the first task your customers need to finish?"
      : undefined;
    if (example) return reply("clients", example);
  }
  if (state.service === "product" && state.topic === "checkout" && !text.includes("?")) {
    if (/\b(?:pay|paying|payment|payments|card)\b/i.test(text)) return reply("payment", "Start by separating declined cards from people who leave before submitting. Damir can test how easy it is to recover from an error on mobile.", true);
    if (/\b(?:address|shipping|delivery)\b/i.test(text)) return reply("delivery", "Compare exits before and after the delivery price appears. Then test a shorter address form and earlier delivery costs separately.", true);
  }
  const budget = text.match(/\b(?:budget(?: is| of)?|can (?:spend|afford)|have|up to|limit is)\s*(?:about |around )?\$\s*([\d,]+(?:\.\d+)?)\s*(k)?\b/i);
  if (budget && !state.automation) {
    const amount = Number(budget[1].replace(/,/g, "")) * (budget[2] ? 1000 : 1);
    if (amount > 0 && Number.isFinite(amount) && /(?:\bmonthly|per month|a month|\/mo)\b/i.test(text)) return monthlyBudget(amount);
    if (Number.isFinite(amount)) {
      const months = Math.floor(amount / PRICE_USD);
      const coverage = months === 0
        ? "That’s " + dollars.format(PRICE_USD - amount) + " below the " + PRICE + " upfront fee for one month."
        : dollars.format(amount) + " covers " + (months === 1 ? "one month" : months + " full months") +
          " at " + PRICE + " per month. " + RETAINER_TERMS;
      const result = reply("budget", coverage + (months
        ? " Ask Damir to check the scope and final bill against your cap before counting on a launch."
        : " Could you test demand with a smaller manual version first?"), months > 0);
      result.state.budget = amount;
      return result;
    }
  }
  function monthlyBudget(amount: number) {
    const result = reply("monthlyBudget", "At " + dollars.format(amount) + " a month, " +
      (amount >= PRICE_USD ? "you’d cover the " : "you’d be below the ") + PRICE + " monthly fee. " + RETAINER_TERMS, amount >= PRICE_USD);
    result.state.budget = amount;
    return result;
  }
  if (state.topic === "budget" && state.budget && /\b(?:monthly|a month|per month)\b/i.test(text)) return monthlyBudget(state.budget);
  if (state.service === "mvp" && /\b(?:go live|live in|ship|launch|ready by|deadline|deliver|how long|timeline)\b/i.test(text) && !/\b(?:cost|price|after launch|start)\b/i.test(text)) {
    return reply("timeline", "You can test a working version in week one. A launch date depends on scope. What’s the one thing a customer must be able to finish on day one?");
  }
  if (state.topic === "budget" && /\b(?:instead|alternative|total|cap|other option|recommend|suggest)\b/i.test(text)) {
    return reply("alternative", "With a fixed cap, try the core task with a few customers using tools you already have. " +
      (state.ordering ? "For orders, try a form, a shared order list and a manual confirmation." : "A simple form and a manual response can tell you whether people want the service before you fund a custom build."));
  }
}
