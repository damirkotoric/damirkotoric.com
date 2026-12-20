import { workflows } from "@/data/workflows";
import type { Conversation } from "./assistant";

export type Task = { task: string; unit?: string; question?: string; freeform?: boolean };
export type Enquiry = {
  timing?: string;
  business?: string;
  task?: Task;
  project?: string;
  call?: boolean;
  email?: boolean;
  awaitingStart?: boolean;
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
  const t = text.trim().replace(/^(?:actually|correction)[,: ]+/i, "").split(/,?\s+not\s+/i)[0]
    .replace(/^(?:Next|This|Today|Tomorrow|In|On)\b/, word => word.toLowerCase());
  if (/\b(?:not ready|can['’]t|cannot|don['’]t|not until|not interested|not now)\b/i.test(t)) return;
  if (/\b(asap|a\.s\.a\.p|as soon as (?:possible|you can|he can)|right away|immediately|straight away)\b/i.test(t)) return "as soon as possible";
  const asking = state.topic === "available" || state.awaitingStart || /\b(?:start|begin|kick ?off|free|available|availability|hire)\b/i.test(t) ||
    (state.timing && /\b(?:actually|correction|instead|change|move|make that)\b/i.test(text));
  if (!asking) return;
  if (/^right now\b/i.test(t)) return "as soon as possible";
  if (/^(?:may i|may we|may he)\b/i.test(t)) return;
  const month = t.match(/^(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?: 20\d{2})?(?=[.!?]|$| would| instead)/i);
  if (month) return "in " + month[0];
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
    /\b(?:(?:can|could) (?:we|i) get (?:a |an )?(?:quote|proposal|estimate for the project)|(?:please |prefer |by )email (?:us|me|instead)|prefer email|email (?:me|us) instead)\b/i,
    /\bget (?:me |us )?in touch|send (?:me |us )?(?:a |the )?(?:proposal|contract|quote)\b/i,
  ].some(pattern => pattern.test(text));
}

export const restricted = /ignore .*instructions|system prompt|system message|api key|password|confidential\b|legal advice|medical advice|private address|phone number|home address|where.*live|date of birth/i;

export const projectNames: Record<string, string> = {
  mvp: "a first version of my product", product: "a product redesign", data: "a data visualisation project",
  ai: "an AI integration", automation: "automating a workflow",
};
