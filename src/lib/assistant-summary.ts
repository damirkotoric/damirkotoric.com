import { BUILD_PRICE, DAYS, MAINTENANCE_PRICE, BILLING, NOTICE, PRICE } from "@/data/offer";
import { dollars, formatHours, monthlySaving, number } from "@/data/workflows";
import type { Conversation } from "./assistant";
import { currentTask, projectNames, propertyBusiness, restricted } from "./assistant-enquiry";
import { approvalQuestions, newProject } from "./assistant-project";

// An untouched prefill should never become a stale draft. Keep a visitor's
// own words when an answer adds context or changes an earlier estimate.
export function refreshDraft(basis: string, value: string, latest: string) {
  if (basis === latest) return value;
  if (value === basis || !value.trim()) return latest;
  const original = new Set(basis.split("\n").filter(Boolean));
  const edits = basis && value.startsWith(basis) ? value.slice(basis.length).trimStart() : value;
  const notes = edits.split("\n").filter(line => line.trim() && !original.has(line) && !latest.includes(line));
  if (!notes.length) return latest;
  const added = notes.join("\n");
  const room = 1800 - added.length - 2;
  return room > 0 ? [latest.slice(0, room).trimEnd(), added].filter(Boolean).join("\n\n") : added;
}

function estimateDetails(state: Conversation) {
  const item = currentTask(state);
  const e = state.estimate;
  if (e?.volume) {
    const count = number.format(e.volume);
    if (state.sample && state.discussedFee && item && e.minutes && e.rate) {
      const { value } = monthlySaving(e.volume, e.minutes, e.rate);
      return "The " + item.task + " example uses " + count + " " + (item.unit ?? "cases") +
        " a month and estimates " + dollars.format(value) + " in monthly staff time. Could we check that against our numbers?";
    }
    const quantity = item?.unit && e.volume !== 1 ? (item.unit === "viewings" ? "We arrange " : "We handle ") + count + " " + item.unit : "The task comes up " + (e.volume === 1 ? "once" : count + " times");
    let details = quantity + " a month.";
    if (e.minutes && e.minutes > 0) {
      const { hours, value } = monthlySaving(e.volume, e.minutes, e.rate ?? 0);
      details += " Saving " + number.format(e.minutes) + " min each time would free up " + (hours < 1 ? "under an hour" : "about " + formatHours(hours)) + " a month";
      details += e.rate ? ", worth " + dollars.format(value) + " in staff time at $" + number.format(e.rate) + "/hr." : ".";
    } else if (e.rate) {
      details += " Staff time costs $" + number.format(e.rate) + "/hr.";
    }
    return details;
  }
}

// Fold each exchange into local notes, independently of the 30 turns rendered
// in the chat. Never use a previous generated sentence as input. The current
// calculation, timing and support answers can all supersede earlier ones.
export type EnquirySummary = {
  topics: string[];
  details: string[];
  questions: string[];
  message: string;
};

const examples: Record<string, string> = {
  booking: "Booking.com", broker: "BrokerEngine", envato: "Envato",
  rankdat: "Rankdat", weeklyReport: "the weekly traffic report", donotstay: "DoNotStay", stylespin: "StyleSpin", beamy: "Beamy",
};
const interests: Record<string, string> = {
  speed: "how you measure page speed", access: "how you test accessibility", discovery: "SEO and link previews",
  legacy: "keeping our existing software", staffing: "how the work would change for our team",
  judgement: "which decisions still need a person", cash: "how to measure the financial return",
  platforms: "which platforms you can build for", tools: "what we’d pay for AI tools",
  fit: "which task to automate first", systems: "connecting our existing tools",
  clients: "examples of similar work", about: "your experience", value: "how to tell if the project pays off",
};
const list = new Intl.ListFormat("en", { style: "long", type: "conjunction" });
const safe = (text: string) => !restricted.test(text) && !/@|https?:|www\.|\d(?:[ ().-]*\d){8}|[\r\n]/i.test(text);
const firstPerson = /^(?:i|we|my|our)\b/i;
const interrogative = /^(?:what|why|where|who|how|can|could|would|when|does|do|is|will|are|which|has|have)\b/i;

function asQuestion(text: string) {
  return text.replace(/\bhas (?:damir|he)\b/ig, "have you").replace(/\bdoes (?:damir|he)\b/ig, "do you").replace(/\b(can|could|would|will) (?:damir|he)\b/ig, "$1 you")
    .replace(/\b(is|are) (?:damir|he)\b/ig, "are you").replace(/\b(?:damir[’']s|his)\b/ig, "your")
    .replace(/^[a-z]/, c => c.toUpperCase()).replace(/[.?!]*$/, "?");
}

// Keep the opening brief and recent specifics within the form's character limit.
function withDetail(previous: string[], detail: string) {
  if (previous.some(s => s.toLowerCase() === detail.toLowerCase())) return previous;
  const next = [...previous, detail];
  while (next.length > 2 && next.join(" ").length > 410) next.splice(1, 1);
  return next;
}

function projectDetail(sentence: string, subject: string | undefined, state: Conversation) {
  if (sentence.includes("?") || sentence.length < 7 || sentence.length > 280) return false;
  if (!firstPerson.test(sentence) && !/^(?:the |a |an )?(?:project|goal|product|app|budget|team|deadline|target|customers|users|clients|based in|looking for)\b/i.test(sentence)) return false;
  if (/^(?:i.m|we.re) (?:sold|in[.!]?$)|^i have a question\b|^(?:i|we) (?:don.t know|am not sure|are not sure)\b/i.test(sentence)) return false;
  if (/\b(?:asap|start|call|hire|book a meeting|talk to damir|not ready)\b/i.test(sentence)) return false;
  if (state.business && propertyBusiness.test(sentence) && subject === "automation" && !/\bin |based|\d/i.test(sentence)) return false;
  if (subject === "estimate" && /\d|per (?:hour|month)|each month/i.test(sentence)) return false;
  if (subject === "maintenance") return /\b(?:\d+|support|coverage|weekend|software|system|API)\b/i.test(sentence);
  return subject !== "explore";
}

export function summariseEnquiry(previous: EnquirySummary | undefined, visitor: string, before: Conversation,
  state: Conversation, contextual?: { subject?: string }): EnquirySummary {
  const empty = { topics: [], questions: [], details: [], message: "" };
  const last = previous ?? empty;
  // Greetings, unknowns and page-specific answers can leave state.topic
  // pointing at the previous turn. Only record the topic of the actual reply.
  let subject = contextual ? contextual.subject : state === before ? undefined : state.topic;
  if (!safe(visitor) || (contextual && !subject) || subject === "secretary") return last;
  // An approximate match with a case study isn't evidence the visitor
  // asked about that client. Keep the visitor's actual question instead.
  if (subject && examples[subject] && !/rankdat|weekly traffic report|seo report|booking|envato|broker ?engine|do ?not ?stay|beamy|stylespin|example|case stud/i.test(visitor)) subject = undefined;
  const prior = newProject.test(visitor) ? empty : last;
  const topics = new Set(prior.topics);
  let { details, questions } = prior;
  if (subject === "explore") {
    topics.delete("available");
    topics.delete("contact");
  } else if (subject === "price" || subject === "term") {
    topics.add(state.automation ? "build" : "retainer");
    if (state.awaitingStart) topics.add("available");
  } else if (subject === "buildOnly") {
    topics.delete("maintenance");
    topics.delete("inclusion");
    topics.add("buildOnly");
    topics.add("build");
  } else if (subject) {
    topics.add(subject);
  }
  // A project description or a question outside the reviewed answers may
  // contain the most important part of the brief. Omit small talk and keep
  // quantitative replies in the structured estimate, where they can change.
  const clean = visitor.trim().replace(/\s+/g, " ");
  const platforms = subject === "platforms" && clean.match(/\b(?:iOS|Android|macOS|watchOS|tvOS|iPadOS|CarPlay)\b/gi);
  if (platforms) {
    questions = withDetail(questions, "Can you build for " + list.format([...new Set(platforms)]) + "?");
    topics.delete("platforms");
  }
  if (subject && approvalQuestions[subject]) {
    const request = clean.split(/(?<=[.!?])\s+/).find(s => interrogative.test(s) && s.length <= 180);
    const question = request ? asQuestion(request) : approvalQuestions[subject];
    questions = withDetail(questions, question);
  }
  if (subject === "legacy" && /\b(?:no api|doesn.t have an api|without an api)\b/i.test(clean) && !/\b(?:what if|suppose|assuming)\b/i.test(clean)) {
    questions = withDetail(questions, "Can we keep our existing software even without an API?");
    topics.delete("legacy");
  }
  if (subject === "hours" && clean.length <= 120) details = withDetail(details, "My preferred hours are " + clean.replace(/[.!]+$/, "") + ".");
  if (subject === "orderFields") details = withDetail(details, "Repeat customers need to change " +
    (/both/i.test(clean) ? "quantities and delivery dates." : /quantit/i.test(clean) ? "quantities." : "delivery dates."));
  if (subject === "tool") questions = withDetail(questions, "Can you work with our existing reporting tools?");
  if (subject === "designOnly") details = withDetail(details, "We need the design and can build it ourselves.");
  if (subject === "implementation") details = withDetail(details, "We need help implementing the reports.");
  if (subject === "payment" || subject === "delivery") details = withDetail(details, "Customers drop out at the " + subject + " step.");
  if (subject === "monthlyBudget") {
    topics.delete("budget");
    topics.add("retainer");
  }
  if (subject === "timeline" && interrogative.test(clean) && clean.length < 180) questions = withDetail(questions, asQuestion(clean));
  if (subject === "estimate" && state.half) topics.add("conservative");
  if (subject === "estimate" && state.maintenance && !state.sample) topics.add("maintenance");
  for (const sentence of clean.split(/(?<=[.!?])\s+/)) {
    // The answer engine picks one reply, even when the visitor asked
    // several questions together.
    if (interrogative.test(sentence)) {
      if (/\b(?:remote(?:ly)?|time ?zones?)\b/i.test(sentence)) topics.add("remote");
      if (subject === "term" && sentence.length <= 180) questions = withDetail(questions, asQuestion(sentence));
      else if (subject !== "trial" && /\b(?:first week|week (?:one|1))\b/i.test(sentence)) topics.add("first");
      if (subject && ["approval", "engineers", "conversion", "freightProof", "climate"].includes(subject) && sentence.length <= 220) {
        questions = withDetail(questions, asQuestion(sentence));
      }
    }
    if (subject === "hours") continue;
    if ((subject === "budget" || subject === "monthlyBudget") && /\$|\bbudget\b/i.test(sentence)) {
      if (/\b(?:mvp|app|portal|platform|dashboard)\b/i.test(sentence) && firstPerson.test(sentence) && !sentence.includes("?")) {
        const goal = sentence.match(/\bto ((?:launch|build|develop|redesign|ship) .{2,160})$/i);
        details = withDetail(details, goal ? "I’d like to " + goal[1].replace(/[.!]*$/, ".") :
          sentence.replace(/\$[\d,.]+\s*k?\s*(?:total\s*)?/i, "a budget ").trim());
      }
      continue;
    }
    if (projectDetail(sentence, subject, state)) {
      details = withDetail(details, sentence.replace(/^[a-z]/, c => c.toUpperCase()).replace(/[.!]*$/, "."));
    } else if ((!subject || (subject === "platforms" && !platforms) || ((projectNames[subject] || subject === "checkout") && sentence.split(" ").length >= 8))
        && sentence.length <= 240 && interrogative.test(sentence) &&
        !/^(?:can i ask|can we talk|are you there|how are you|what.s up)\b/i.test(sentence)) {
      questions = withDetail(questions, asQuestion(sentence));
      if (subject === "platforms") topics.delete("platforms");
    }
  }
  // A concrete description takes precedence over a generic service label.
  // A later fact (e.g. a time zone) must not displace an earlier project.
  if (subject && projectNames[subject] && (details !== prior.details || questions !== prior.questions)) topics.delete(subject);
  if (subject === "checkout" && !details.length && !questions.length) questions = withDetail(questions, "Could you help us improve our checkout?");
  if (!subject && topics.size === last.topics.length && details === last.details && questions === last.questions) return last;
  const notes = { topics: [...topics], details, questions };
  const direct = !last.message && !state.timing && !state.call && !state.business && !state.estimate && !state.project &&
    /^(?:can|could|would|will|do) you\b.*\?$/i.test(clean);
  return { ...notes, message: direct ? clean.slice(0, 1800) : compose(state, notes) };
}

function compose(state: Conversation, notes: Omit<EnquirySummary, "message">) {
  const { topics, details, questions } = notes;
  const has = (topic: string) => topics.includes(topic);
  const item = state.sample ? undefined : currentTask(state);
  const e = state.sample ? undefined : state.estimate;
  const parts: string[] = [];
  const background = details.join(" ");
  const intro = state.business && !propertyBusiness.test(background) ? "I work in " + state.business + ". " : "";
  if (background) parts.push(background);
  if (state.service && (state.call || state.email) && !background && !has(state.service)) {
    parts.push("I’d like to discuss " + projectNames[state.service] + ".");
  }
  const projects = topics.filter(t => t !== "automation" && projectNames[t]).map(t => projectNames[t]);
  if (item && safe(item.task)) {
    parts.push(intro + (item.freeform ? "We’d like help with “" + item.task + "”. Could you automate that?" : "Could you help us automate " + item.task + "?"));
  } else if (projects.length) {
    parts.push(intro + "I’d like to discuss " + list.format(projects) + ".");
  } else if (state.project && safe(state.project) && !Object.values(projectNames).includes(state.project) && !background.includes(state.project)) {
    parts.push(intro + "I’d like to discuss " + state.project.replace(/^(A|An|The) /, s => s.toLowerCase()) + ".");
  } else if (!background && !questions.length && (state.business || e || (state.sample && !state.discussedFee) || has("automation"))) {
    parts.push(intro + "I’d like to see which part of our workflow would be worth automating.");
  }
  const figures = (!state.sample || state.discussedFee) && estimateDetails(state);
  if (figures) parts.push(figures);
  const support = state.support;
  const risk = [];
  if (support?.owner) risk.push(support.owner === "team" ? "We have someone who can look after it." : "Nobody on our team owns the fixes yet.");
  if (support?.loss) risk.push("A day offline could cost us " + dollars.format(support.loss) + ".");
  else if (support?.impact) risk.push(support.impact === "high" ? "A day offline would put work at risk." : "We can work around a day offline.");
  if (risk.length) parts.push(risk.join(" "));
  const quote = !!(state.discussedFee && e?.volume && e.minutes && e.rate);
  const ask: string[] = [];
  const compare = has("comparison") || (has("retainer") && has("build"));
  if (compare) {
    ask.push("Would automation at " + BUILD_PRICE + " a month or the " + PRICE + " monthly product retainer suit us better?");
  } else if (has("retainer")) {
    const price = "I’m looking at your " + PRICE + " monthly retainer for " + DAYS + ", billed " + BILLING + " with " + NOTICE + " after week one.";
    parts.push(price + (has("first") ? " What could we test in week one?" : ""));
  } else if (has("build") && !quote) {
    parts.push("I’m considering automation at " + BUILD_PRICE + " a month.");
  }
  if (quote) ask.push("Do those estimates look realistic for one month of development at " + BUILD_PRICE + (state.maintenance ? " with maintenance" : "") + "?");
  if (has("conservative") && e?.volume) ask.push("Would it still pay off if we saved half as much time?");
  if (has("inclusion") && !has("maintenance")) ask.push("How would the figures change with optional maintenance?");
  if (has("buildOnly")) ask.push("Could we take the handover and handle maintenance ourselves?");
  if (state.budget) parts.push("Our budget is " + dollars.format(state.budget) + (has("monthlyBudget") ? " a month." : "."));
  if (has("budget")) ask.push("What could we do within that budget?");
  if (has("trial")) ask.push("How would the trial and refund work for us?");
  if (has("first") && (!has("retainer") || compare)) ask.push("What could we test by the end of week one?");
  if (has("remote")) ask.push("How would we handle time zones and weekly updates if we work remotely?");
  if (has("maintenance")) ask.push("Would you recommend the optional " + MAINTENANCE_PRICE + " monthly maintenance plan for us?");
  const work = topics.map(t => examples[t]).filter(Boolean);
  const more = topics.filter(t => !(t === "clients" && work.length) && !(t === "systems" && item)).map(t => interests[t]).filter(Boolean);
  if (work.length) more.push("your work on " + list.format(work));
  if (more.length) parts.push("I’d like to hear more about " + list.format(more) + ".");
  if (!parts.length && !ask.length && !questions.length && (has("services") || has("pitch"))) ask.push("Where could you help our team most?");
  if (ask.length) parts.push(ask.join(" "));
  if (questions.length) parts.push(questions.join(" "));
  const next = [];
  if (state.timing) next.push(state.timing === "flexible" ? "I’m flexible on timing." : "I’d like to start " + state.timing + ".");
  if (state.email) next.push("Could you reply by email?");
  else if (state.call) next.push("Could we schedule a call?");
  else if (state.timing || has("available")) next.push("What’s your availability?");
  else if (has("contact")) next.push("Could we discuss next steps?");
  else if (!ask.length && !questions.length && !more.length && !item && parts.length && !has("first")) next.push("Could we discuss what you’d recommend?");
  if (next.length) parts.push(next.join(" "));
  if (!parts.length) return "";
  // Fit whole paragraphs. Always leave space for the requested next step.
  let message = "Hi Damir,";
  const closing = parts.pop()!;
  for (const part of parts) {
    if (message.length + part.length + closing.length + 4 <= 1800) message += "\n\n" + part;
  }
  return message + "\n\n" + closing;
}
