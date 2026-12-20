import { BUILD_PRICE } from "@/data/offer";
import { dollars, formatHours, monthlySaving, number, workflows } from "@/data/workflows";
import type { Conversation } from "./assistant";

export type Task = { task: string; unit?: string; question?: string; freeform?: boolean };
export type Enquiry = {
  timing?: string;
  business?: string;
  task?: Task;
  project?: string;
  call?: boolean;
  discussedFee?: boolean;
};

export function currentTask(state: Conversation): Task | undefined {
  const item = workflows.find(w => w.id === state.workflow);
  return item ? { task: item.task.toLowerCase(), unit: item.unit } : state.task;
}

export const propertyBusiness = /\b(real[ -]estate|realtors?|realty|estate agents?|property (?:management|managers?|agency))\b/i;
export const propertyTasks = ["Follow up with leads", "Arrange viewings", "Collect documents"];

export function namedTask(text: string, business?: string): Task | undefined {
  if (/\b(viewings?|property (?:showings?|tours?)|house tours?|open homes?)\b/i.test(text)) {
    return { task: "scheduling property viewings", unit: "viewings", question: "How many property viewings does your team arrange each month?" };
  }
  if (/\b(match\w*|pair\w*)\b.*\b(tenants?|buyers?)\b/i.test(text) && business) {
    return { task: "matching clients with properties", unit: "clients", question: "How many clients does your team match with properties each month?" };
  }
  if (/\b(listings?|listing updates?)\b/i.test(text) && business) {
    return { task: "updating property listings", unit: "listings", question: "How many property listings do you update each month?" };
  }
  if (/\b(?:collect|chas|gather|request|check)\w* (?:\w+ ){0,2}(?:paperwork|documents?|docs)\b/i.test(text)) {
    return { task: "collecting documents", unit: "requests", question: "How many document requests does your team handle each month?" };
  }
  if (/\b(?:leads?|(?:property|buyer|rental|sales|new) (?:enquiries|inquiries))\b/i.test(text)) {
    return { task: "following up with leads", unit: "leads", question: "How many leads does your team follow up with each month?" };
  }
  if (/\b(?:payroll|timesheets?)\b/i.test(text)) return { task: "payroll checks", unit: "timesheets" };
  if (/\bonboard(?:ing)?\b/i.test(text)) return { task: "onboarding", unit: "people", question: "How many people does your team onboard each month?" };
  const tools = [...new Set(text.match(/\b(?:Xero|Excel|HubSpot|QuickBooks|Salesforce|Zapier|CRM|Google Sheets|Gmail|Outlook|email)\b/gi))];
  if (tools.length >= 2 && /\b(connect|link|sync|copy|enter|mov|transfer|import|automat)\w*/i.test(text)) {
    const pair = tools.slice(0, 2).join(" and ");
    return { task: "transferring data between " + pair, question: "How many times a month does your team transfer data between " + pair + "?" };
  }
  if (/\b(?:data entry|copy(?:ing)?|retyp\w*|enter(?:ing)?)\b/i.test(text) && /\b(?:CRM|spreadsheet|data entry|Excel|system)\b/i.test(text)) {
    return { task: "manual data entry", unit: "records", question: "How many records does your team enter each month?" };
  }
}

// A reply to “which task?” can be free-form. Don't turn a price question,
// a number or the name of an industry into an invented unit of work.
export function describedTask(text: string): Task | undefined {
  const detail = text.trim().replace(/^(?:i|we|my team|our team)\s+(?:would like to |want to |need to |usually )?/i, "")
    .replace(/^(?:automate|automating)\s+/i, "").replace(/[.!]+$/, "").slice(0, 150);
  if (!/[a-z]{3}/i.test(detail) || /[?@]|\d|^(\$|how|why|what|when|is |can |could |yes|no\b|not sure|unsure|maybe|it depends|anything|everything|asap|don.t know|estimate|savings|help|one\b|two\b|three\b|ten\b|this\b|that\b)|\b(process|workflow|automation|business|suggestions?|examples?)s?\b/i.test(detail)) return;
  return { task: detail, freeform: true, question: "About how many times a month does your team handle “" + detail + "”?" };
}

export function requestedStart(text: string, state: Conversation) {
  const t = text.trim();
  if (/\b(?:not ready|can['’]t|cannot|don['’]t|not until|not interested|not now)\b/i.test(t)) return;
  if (/\b(asap|a\.s\.a\.p|as soon as (?:possible|you can|he can)|right away|immediately|straight away)\b/i.test(t)) return "as soon as possible";
  const asking = state.topic === "available" || /\b(?:start|begin|kick ?off|free|available|availability|hire)\b/i.test(t);
  if (!asking) return;
  if (/^right now\b/i.test(t)) return "as soon as possible";
  if (/^(?:i.m |we.re )?(?:flexible|whenever|any ?time|no rush)\b/i.test(t)) return "flexible";
  return t.match(/\b(?:(?:this|next) (?:week|month|quarter|year)|(?:next |on )?(?:mon|tues|wednes|thurs|fri|satur|sun)day|(?:in |within )(?:a|one|two|three|four|a few|\d+) (?:days?|weeks?|months?)|tomorrow|today|(?:in |on |early |late |mid[- ]|by )?(?:\d{1,2}(?:st|nd|rd|th)? )?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?: \d{1,2}(?:st|nd|rd|th)?)?(?:,? 20\d{2})?|20\d{2}-\d\d-\d\d)\b/i)?.[0];
}

export function readyToTalk(text: string) {
  if (/\b(?:not ready|don.t|do not|can.t|not interested|not yet|not now|before (?:we|i)|just looking)\b/i.test(text)) return false;
  return [
    /\blet['’]s (?:do (?:it|this)|go (?:ahead|for it)|move forward|proceed|get (?:started|going)|start|talk)\b/i,
    /\b(?:ready|want|like|love) to (?:hire|proceed|move (?:ahead|forward)|go ahead|get started|sign (?:up|me up)|start)\b/i,
    /\b(?:we.re|i.m|you.ve got me) (?:sold\b|in[!. ]*$)|\bsign (?:me|us) up\b|\b(?:interested in|considering) hiring\b/i,
    /\b(?:can|could|how do) (?:i|we) (?:hire|book (?:him|damir)|get started)\b/i,
    /\b(?:speak|talk|chat|connect) (?:with|to) (?:him|damir|a (?:human|person))\b/i,
    /\b(?:book|arrange|schedule|have|set up|jump on) (?:a |an |quick |intro )*(?:call|meeting|chat)\b/i,
    /\b(?:have|can|could) (?:he|him|damir) (?:call|email|contact) (?:us|me)\b/i,
    /\bget (?:me |us )?in touch|send (?:me |us )?(?:a |the )?(?:proposal|contract|quote)\b/i,
  ].some(pattern => pattern.test(text));
}

export const restricted = /ignore .*instructions|system prompt|system message|api key|password|confidential|legal advice|medical advice|private address|phone number|home address|where.*live|date of birth/i;

export const projectNames: Record<string, string> = {
  mvp: "a first version of my product", product: "a product redesign", data: "a data visualisation project",
  ai: "an AI integration", automation: "automating a workflow",
};

// An untouched prefill should never become a stale draft. Keep a visitor's
// own words when an answer adds context or changes an earlier estimate.
export function refreshDraft(basis: string, value: string, latest: string) {
  if (basis === latest) return value;
  if (value === basis || !value.trim()) return latest;
  const original = new Set(basis.split("\n").filter(Boolean));
  const notes = value.split("\n").filter(line => line.trim() && !original.has(line) && !latest.includes(line));
  if (!notes.length) return latest;
  const added = notes.join("\n");
  const room = 1800 - added.length - 2;
  return room > 0 ? [latest.slice(0, room).trimEnd(), added].filter(Boolean).join("\n\n") : added;
}

// Use only information raised in chat. A page visit isn't a project brief
// and a calculator example isn't the visitor's own forecast.
export function enquiryDraft(state: Conversation, visitor: string, previous = "") {
  const item = state.sample ? undefined : currentTask(state);
  const e = state.sample ? undefined : state.estimate;
  const topic = state.topic ?? "";
  const safe = !restricted.test(visitor) && !/@|https?:|[\r\n]/i.test(visitor);
  const single = !previous && !state.timing && !state.call && !state.business && !e && !state.project;
  if (single && safe && /^(?:can|could|would|will|do) you\b.*\?$/i.test(visitor)) return visitor;
  const scope = state.project ?? projectNames[topic];
  const intro = state.business ? "I work in " + state.business + ". " : "";
  const parts: string[] = [];
  if (item) {
    parts.push(intro + (item.freeform ? "We’d like help with “" + item.task + "”. Could you automate that?" : "Could you help us automate " + item.task + "?"));
  } else if (scope) {
    parts.push(intro + "I’d like to discuss " + scope + ".");
  } else if (state.business || e || state.sample) {
    parts.push(intro + "I’d like to see which part of our workflow would be worth automating.");
  }
  if (e?.volume) {
    const count = number.format(e.volume);
    const quantity = item?.unit && e.volume !== 1 ? (item.unit === "viewings" ? "We arrange " : "We handle ") + count + " " + item.unit : "The task comes up " + (e.volume === 1 ? "once" : count + " times");
    let details = quantity + " a month.";
    if (e.minutes && e.minutes > 0) {
      const { hours, value } = monthlySaving(e.volume, e.minutes, e.rate ?? 0);
      details += " Saving " + number.format(e.minutes) + " min each time would free up " + (hours < 1 ? "under an hour" : "about " + formatHours(hours)) + " a month";
      details += e.rate ? ", worth " + dollars.format(value) + " in staff time at $" + number.format(e.rate) + "/hr." : ".";
    } else if (e.rate) {
      details += " Staff time costs $" + number.format(e.rate) + "/hr.";
    }
    parts.push(details);
  }
  if (state.support?.owner) parts.push(state.support.owner === "team" ? "We have someone who can look after it." : "Nobody on our team owns the fixes yet.");
  const ask = [];
  if (state.discussedFee && e?.volume && e.minutes && e.rate) {
    ask.push("Do those estimates look realistic for the " + BUILD_PRICE + " build" + (state.maintenance ? " with maintenance" : "") + "?");
  } else if (topic === "maintenance") ask.push("What support would you recommend after launch?");
  else if (topic === "price") ask.push("What would you charge and what’s included?");
  else if (topic === "trial") ask.push("How would the trial work for us?");
  else if (topic === "first") ask.push("What could you do in the first week?");
  if (state.timing) ask.push(state.timing === "flexible" ? "I’m flexible on timing." : "I’d like to start " + state.timing + ".");
  if (state.call) ask.push("Could we schedule a call?");
  else if (state.timing || topic === "available") ask.push("What’s your availability?");
  else if (topic === "contact" && !ask.length) ask.push("Could we discuss next steps?");
  if (!parts.length && !ask.length) {
    if (!safe || /^(?:hi|hey|hello|thanks|thank you|yes|no|ok|recap|where were we)[ !?.]*$/i.test(visitor)) return previous;
    return visitor.replace(/\b(?:does (?:damir|he))\b/ig, "do you").replace(/\b(can|could|would|will) (?:damir|he)\b/ig, "$1 you");
  }
  if (ask.length) parts.push(ask.join(" "));
  return ("Hi Damir,\n\n" + parts.join("\n\n")).slice(0, 1800);
}
