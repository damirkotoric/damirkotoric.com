import { automationAnswers, topics, type Reply } from "@/data/answers";
import { automationReturn, firstYearCost, MONTHS_IN_USE } from "@/lib/automation";
import { dollars, formatHours, monthlySaving, number, workflows } from "@/data/workflows";
import { adviseOnSupport, asksAboutSupport, planIntro, type Support } from "./maintenance";
import { currentTask, describedTask, namedTask, projectNames, propertyBusiness, propertyTasks, readyToTalk, requestedStart, restricted, type Enquiry } from "./assistant-enquiry";
export { summariseEnquiry, refreshDraft, type EnquirySummary } from "./assistant-summary";

const stop = new Set(("a about am an and are as at be but by can could damir damirs do does for from he her him his i id if in into is it its just like me my of on or our please tell that the their them there this to us we what when who will with would you your has a have get lot run help need").split(" "));
const terms = (s: string) => Array.from(new Set(
  s.toLowerCase().replace(/['’]s\b/g, "").match(/[a-z]+/g)?.filter((w) => !stop.has(w)) ?? [],
));

// Local semantic retrieval with the distilled Potion embeddings. All inference
// happens in this tab and no user text is part of a URL or network request.
export function makeIndex(bytes?: ArrayBuffer) {
  const vectors = new Map<string, Int8Array>();
  if (bytes) {
    const first = new Uint8Array(bytes).indexOf(10);
    const words = new TextDecoder().decode(bytes.slice(0, first)).split(" ");
    if (first > 0 && words.length * 64 + first + 1 === bytes.byteLength) {
      words.forEach((word, i) => vectors.set(word, new Int8Array(bytes, first + 1 + 64 * i, 64)));
    }
  }
  function encode(text: string) {
    const words = terms(text);
    const vector = new Float32Array(64);
    for (const word of words) {
      const v = vectors.get(word);
      if (v) for (let k = 0; k < 64; k++) vector[k] += v[k];
    }
    const norm = Math.hypot(...vector) || 1;
    for (let k = 0; k < 64; k++) vector[k] /= norm;
    return { words, vector };
  }
  const entries = topics.map((topic) => ({ topic, examples: topic.examples.map(encode) }));
  return (text: string) => {
    const q = encode(text);
    let best = 0;
    let answer: string | undefined;
    for (const { topic, examples } of entries) {
      for (const ex of examples) {
        if (!ex.words.length || !q.words.length) continue;
        const matches = ex.words.filter((term) => q.words.includes(term)).length;
        const overlap = matches / Math.sqrt(q.words.length * ex.words.length);
        const cosine = q.vector.reduce((v, n, k) => v + n * ex.vector[k], 0);
        const score = Math.max(overlap, .71 * cosine + .29 * overlap);
        if (score > best && (matches || cosine > .78)) {
          best = score;
          answer = topic.id;
        }
      }
    }
    return best >= .54 ? answer : undefined;
  };
}

let localIndex: Promise<ReturnType<typeof makeIndex>> | undefined;
export function loadIndex() {
  return localIndex ??= fetch("/assistant/potion-en-v1.bin", { cache: "force-cache", signal: AbortSignal.timeout(8000) })
    .then(async (response) => makeIndex(response.ok ? await response.arrayBuffer() : undefined))
    .catch(() => makeIndex());
}

type Estimate = { volume?: number; minutes?: number; rate?: number };
export type Calculation = Required<Estimate> & { maintenance: boolean; workflow?: string; sample?: boolean };
export type Conversation = Enquiry & {
  topic?: string;
  workflow?: string;
  estimate?: Estimate;
  automation?: boolean;
  maintenance?: boolean;
  sample?: boolean;
  support?: Support;
};
export type Turn = Reply & { state: Conversation };

function estimateReply(n: Estimate, context: Conversation): Turn {
  const state = { ...context, topic: "estimate", estimate: n, automation: true };
  const workflow = currentTask(state);
  if (!workflow && !(n.volume && n.minutes && n.rate)) {
    return {
      state,
      text: n.volume ? "What task does your team do " + number.format(n.volume) + " times a month?" : state.business
        ? "Which part of your " + state.business + " work should we estimate? Pick a task or describe one in your own words."
        : "Which task would you like to automate? Give me one specific thing your team does repeatedly.",
      choices: state.business ? propertyTasks : undefined,
    };
  }
  if (n.volume === undefined) {
    return { state, text: workflow?.question ?? "Roughly how many " + (workflow?.unit ?? "tasks") + " does your team handle each month?" };
  }
  if (n.minutes === undefined) {
    const count = n.volume === 1 ? "Once" : number.format(n.volume) + " " + (workflow?.unit ?? "times");
    return { state, text: count + " a month. How many minutes could you save each time, allowing for any checks you’d still do?" };
  }
  const { hours, value } = monthlySaving(n.volume, n.minutes, n.rate ?? 0);
  const saved = hours < 1 ? "under an hour" : "about " + formatHours(hours);
  const total = "That’s " + saved + " back every month. ";
  if (n.rate === undefined) {
    return { state, text: total + "What does an hour of staff time cost in USD?" };
  }
  return {
    state,
    estimateQuestion: "Could we automate " + (workflow?.task.toLowerCase() ?? "a recurring task") + "? We do this " +
      (n.volume === 1 ? "once" : number.format(n.volume) + " times") + " a month and hope to save " + number.format(n.minutes) +
      " min each time. Staff time costs $" + number.format(n.rate) + " USD an hour. How would you test whether that’s realistic?",
    text: total + "At $" + number.format(n.rate) + "/hr that’s " + dollars.format(value) +
      " in staff time per month, before fees and running costs.",
    choices: ["Is that worth the fee?"],
  };
}

function evaluateEstimate(state: Conversation, maintenance = false, half = false): Turn | undefined {
  const n = state.estimate;
  if (n?.minutes === undefined || n.rate === undefined || n.volume === undefined) return;
  if (!n.volume) return { state, text: "There’s no recurring work in this estimate yet. How often does the task come up each month?" };
  if (n.minutes <= 0) return { state, text: "The review takes at least as long as the original task. Which part still needs someone to step in?" };
  if (!n.rate) return { state, text: "What does one hour of this work cost your team in USD?" };
  const { hours, value } = monthlySaving(n.volume, half ? n.minutes / 2 : n.minutes, n.rate);
  const result = automationReturn(value, maintenance);
  const subject = half ? "At half the time saved" : state.sample ? "In this example" : "On your figures";
  const trial = subject + ", that’s " + formatHours(hours).replace("<1 hour", "under an hour") +
    " a month, worth " + dollars.format(value) + " in staff time.";
  const plan = maintenance ? planIntro + " With " + MONTHS_IN_USE + " months of maintenance" : "For the build alone";
  const question = estimateReply(n, state).estimateQuestion;
  const handoff = !state.sample && !half && result.balance > 0;
  const decision = maintenance ? "With maintenance, the first year costs " : "The one-time build costs ";
  const payback = result.roundedMonths === 1 ? "The time saved would cover it in the first month of use." : result.payback;
  return {
    state: { ...state, topic: "estimate", automation: true, maintenance, discussedFee: true },
    estimateQuestion: state.sample ? undefined : question,
    ...(handoff ? {
      handoff: true,
      text: "Yes, on your figures. " + decision + dollars.format(result.yearCost) + ". " + payback + " " + result.summary +
        " That assumes a month to build and excludes software costs.\n\nDamir can check the estimate against a real example and confirm when he could start.",
    } : {
    text: trial + "\n\n" + plan + ", you’d pay " + dollars.format(result.yearCost) + " in year one. " + result.payback +
      " " + result.summary + " That assumes one month to build and excludes software costs.",
    choices: maintenance ? ["Do we need maintenance?", "What about the build alone?", "How does that help our bottom line?"] :
      [half ? "What happens in week one?" : "What if we save half as much?", "How does that help our bottom line?", "What happens after launch?"],
    }),
  };
}

export function withFigures(state: Conversation, figures: Calculation): Conversation {
  const { workflow, maintenance, sample, ...estimate } = figures;
  return {
    timing: state.timing, call: state.call, business: state.business,
    task: workflow ? undefined : state.task,
    automation: true, workflow, estimate, maintenance, sample,
    support: state.workflow === workflow ? state.support : undefined,
  };
}

function calculate(text: string, previous: Conversation) {
  const counts = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
  const t = text.trim().toLowerCase().replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/^(?:about|roughly|around|approximately|maybe)\s+/, "")
    .replace(/\b(\d+(?:\.\d+)?)k\b/g, (_, n) => String(Number(n) * 1000))
    .replace(/\b[a-z]+\b(?= (?:hours?|minutes?|mins?|hrs?)\b)/g, (word) => counts.includes(word) ? String(counts.indexOf(word)) : word);
  const n = { ...previous.estimate };
  if (/^(adjust|reset|restart|new|another).*estimate\b/.test(t)) return estimateReply({}, { ...previous, discussedFee: false });
  const effort = t.match(/(\d+(?:\.\d+)?)\s*(hours?|minutes?|mins?|hrs?)\s+(?:(?:every|per|each|a)\s+)?(day|daily|week|weekly|month|monthly)\b/);
  if (effort && +effort[1] > 0 && +effort[1] <= 10000 && !/sav(e|ing)/.test(t)) {
    const time = +effort[1] * (effort[2].startsWith("h") ? 60 : 1);
    const volume = effort[3].startsWith("d") ? 20 : effort[3].startsWith("w") ? 4 : 1;
    const period = volume === 20 ? "20 working days" : volume === 4 ? "four weeks" : "one month";
    const hours = time * volume / 60;
    return {
      state: { ...previous, automation: true },
      text: "Over " + period + ", that’s " + number.format(hours) + " hours. Cut the work in half and you’d get " +
        number.format(hours / 2) + " hours back. Damir can test that assumption on one real example before you budget for it.",
      choices: ["Estimate my savings", "What would week one look like?", "How much does it cost?"],
    };
  }
  const request = /\b(estimate|calculate|roi|savings)\b|how (much|many).*(save|hours)|time (could|can).*save/i.test(t);
  const monthly = t.match(/(\d+(?:\.\d+)?)\s*(?:[a-z-]+\s+){0,4}(?:\/\s*)?(?:month|monthly|mo)\b/);
  const workflow = currentTask(previous);
  const quantity = workflow?.unit && t.match(new RegExp("^(\\d+)\\s+" + workflow.unit + "[.!]?$"));
  const perHour = t.match(/(?:\$|usd\s*)?(\d+(?:\.\d+)?)\s*(?:usd\s*)?(?:per |an |\/\s*)(?:hr|hour)\b/);
  const diff = t.match(/(\d+(?:\.\d+)?)\s*(?:min(?:ute)?s?)?\s*(?:down to|to|→|->)\s*(\d+(?:\.\d+)?)\s*min/);
  const saved = t.match(/(?:sav(?:e|es|ing)|cut|free up|reduce by)\s*(?:about\s*)?(\d+(?:\.\d+)?)\s*min/) ??
    t.match(/(\d+(?:\.\d+)?)\s*min(?:ute)?s?\s*(?:saved|less|faster|off)/);
  const simple = t.match(/^\$?\s*(\d+(?:\.\d+)?)\s*(?:times?|min(?:ute)?s?|usd|dollars?|\/hr)?\s*(?:each)?[.!]?$/);
  if (monthly && !/(?:hours?|minutes?|min|dollars?|usd)\b|\$/.test(monthly[0]) && !t.includes("$" + monthly[0])) n.volume = +monthly[1];
  else if (quantity) n.volume = +quantity[1];
  if (perHour && (previous.estimate || monthly || request || t.includes("$"))) n.rate = +perHour[1];
  if (diff) n.minutes = +diff[1] - +diff[2];
  else if (saved) n.minutes = +saved[1];
  if (simple && (previous.estimate || workflow)) {
    if (t.includes("$") || t.includes("usd") || t.includes("dollar") || t.includes("/hr")) n.rate = +simple[1];
    else if (t.includes("min")) n.minutes = +simple[1];
    else if (t.includes("time") || n.volume === undefined) n.volume = +simple[1];
    else if (n.minutes === undefined) n.minutes = +simple[1];
    else n.rate = +simple[1];
  }
  if (!request && n.rate === previous.estimate?.rate && n.minutes === previous.estimate?.minutes && n.volume === previous.estimate?.volume) return;
  if (n.volume !== undefined && (!Number.isInteger(n.volume) || n.volume <= 0 || n.volume > 1e6)) delete n.volume;
  if (n.minutes !== undefined && (n.minutes <= 0 || n.minutes > 1440)) delete n.minutes;
  if (n.rate !== undefined && (n.rate <= 0 || n.rate > 10000)) delete n.rate;
  return estimateReply(n, previous);
}

function identify(text: string) {
  const t = text.toLowerCase();
  if (/who are you|are you (real|damir|human|an? (ai|robot|person|bot))|your name|have a name|introduce yourself|chat private|who am i talking|how does this chat work/.test(t)) return "secretary";
  if (/\b(donotstay|do not stay)\b/.test(t)) return "donotstay";
  if (/\bbroker ?engine\b/.test(t)) return "broker";
  if (/booking\.com/.test(t)) return "booking";
  if (/\b(should|would|can).*(avoid|never) automat|leave to a human|ai (gets?|got) it wrong|trust (the )?ai/.test(t)) return "judgement";
  if (
    /\b(headcount|layoffs?|fewer (people|staff)|(?:lose|losing) (?:their |my |our )?jobs?)\b/.test(t) ||
    /\b(whole|entire) (role|job|team|department|workflow|process)\b|\bend[ -]to[ -]end automation\b/.test(t) ||
    /\b(replac\w*|eliminat\w*|cut|reduc\w*|remov\w*|automat\w*|get rid of) (?:our |my |a |the )?(team|staff|employees?|people|roles?|jobs?)\b/.test(t) ||
    /\b(?:\d+|ten) (people|staff|employees|clerks) (?:down )?to (?:\d+|one)\b|one person do the work of/.test(t) ||
    /\b(?:10|ten)[ -]to[ -](?:1|one) (?:example|staffing|team|people|person|coordinator)\b/.test(t)
  ) return "staffing";
  if (/automate first|start with automation|worth automating|designer for automation|good (fit|candidate) for automation/.test(t)) return "fit";
  if (/\b(lead(s| generation| qualification)|sales (enquir|inquir|team))/.test(t)) return "leads";
  if (/\b(why (should (we|i) )?(hire|choose)|why (damir|him)|sell me|convince me|give me (the|your) pitch)\b/.test(t)) return "pitch";
  if (/\b(too expensive|why (should (we|i) )?pay|justify (the|your|his) (price|fee)|worth (it|the money|the fee|the cost|the price)|is (he|damir) worth|the catch)\b/.test(t)) return "value";
  if (/\btrial|refund (terms|policy)|money back/.test(t) && !/refunds? (a |an )?(order|customer|item)/.test(t)) return "trial";
  if (/\b(cheaper|one.off|discount|fixed price|cancel|commitment|minimum|smaller budget|under \$)/.test(t)) return "term";
  if (/\b(api costs|pays? for (the )?ai|ai tools|model costs)/.test(t)) return "tools";
  if (/\b10(?:[, ]?000|k)\s*(?:(?:a|per|each|\/)\s*)?(?:month|mo)\b/.test(t)) return "price";
  if (/\b(how much|pricing|prices?|charge|rates?|cost to hire|fees?|retainer|what.*cost)\b/.test(t) && !/sav(e|ing)/.test(t)) return "price";
  if (/\b(available|availability|start date|taking (on )?new|book (a )?call|when.*start)/.test(t)) return "available";
  if (/weeks? one|week 1\b|first week|how (would|do) we start|what.*do first|how (long|quickly).*take/.test(t)) return "first";
  if (/\b(who is damir|background|cv|resume)\b|résumé|^(?:tell me about )?(?:your|his|damir[’']s) experience[?.!]*$/.test(t)) return "about";
  if (/\b(where.*based|time ?zone|remote)/.test(t)) return "remote";
  if (/\b(real (world )?(automation )?example|case stud(y|ies).*automation|automation case stud(y|ies))/.test(t)) return "donotstay";
  if (/\bcase stud(y|ies)\b/.test(t)) return "clients";
  if (/\b(ios|android|macos|tvos|ipados|watchos|carplay|mobile platforms)\b/.test(t)) return "platforms";
  if (/what.*services|^what (is it that|do(es)?) (damir|he|you) (actually )?do\??$|^(can|could) (you|damir|he) help (us|me|our team)\??$|^what can (damir|he|you) (do|help)( (me|us))?( with)?\??$/.test(t)) return "services";
}

// Long descriptions often contain only one useful noun. Prioritise a concrete
// workflow over a generic verb like “help” or “automate”.
const clues: Record<string, RegExp> = {
  freight: /\b(freight orders?|order entry|book a load)\b/,
  logistics: /\b(shipments?|couriers?|deliveries|delivery notes?|freight|logistics|dispatch|trucking)\b/,
  accounting: /\b(invoices?|accounts? payable|bookkeeping|accounting|bills?|accountants?)\b/,
  ecommerce: /\b(e-?commerce|product returns?|return confirmations?|(?:product|size) exchanges?|refunds?|shopify|retail)\b/,
  hospitality: /\b(hospitality|hotels?|resorts?|guest reviews?|group bookings?|rooming lists?|room reservations?)\b/,
  healthcare: /\b(healthcare|referrals?|hospitals?|medical|dentists?|patients?|clinics?)\b/,
  software: /\b(bug reports?|daily reports?|bug status reports?|support (?:tickets?|escalations?)|help ?desk|zendesk)\b/,
  insurance: /\b(insurers?|insurance|claims?)\b/,
  legal: /\b(lawyers?|law firms?|legal|leases?)\b/,
  manufacturing: /\b(manufactur\w*|factory|batch tracing|batch traceability|supplier certificates?)\b/,
  construction: /\b(construction|change orders?|contractors?|blueprints?)\b/,
  government: /\b(government|permits?|public sector)\b/,
  mortgages: /\b(mortgages?|payslips?|loan applications?|lending)\b/,
  payroll: /\b(payroll|timesheets?)\b/,
  systems: /\b(crm|spreadsheets?|data entry|xero|excel|salesforce|hubspot|zapier|quickbooks)\b/,
  data: /\b(dashboards?|data visuali[sz]ation|charts?|analytics)\b/,
  ai: /\b(chatbots?|ai integrations?)\b/,
};

export function answer(text: string, state: Conversation, match: ReturnType<typeof makeIndex>, automationPage = false): Turn {
  const topic = (id?: string) => topics.find((item) => item.id === id);
  const unknown = {
    state, text: "I don’t have a reliable answer to that. What part of the project are you trying to figure out?",
    choices: ["What does Damir do?", "What does it cost?"],
  };
  if (/^(hi|hello|hey|good morning|ahoy|i have a question|can i ask (you )?a question)( there)?[?!. ,]*$/i.test(text)) {
    return { ...unknown, text: "Hi, I’m Damir’s AI assistant. What would you like help with?" };
  }
  if (/\b(tell me a joke|make me laugh)\b/i.test(text)) {
    return { state, text: "Someone automated a two-hour meeting. It’s a button now. Nobody’s pressed it." };
  }
  if (/^(thank(s| you)|cheers)[.! ,]*$/i.test(text)) return { state, text: "You’re welcome." };
  if (restricted.test(text)) return unknown;
  const buildOnly = /\b(build (?:alone|only|on its own)|without (?:the )?maintenance|just the build)\b/i.test(text);
  const support = !buildOnly && asksAboutSupport(text);
  const payback = /\b(pay ?back|pays? (?:off|for itself)|break ?even|recoup)\b/i.test(text);
  const comparison = support && /\b(add|include|with maintenance|savings|numbers|difference|cost in total)\b/i.test(text)
    && !/\b(should|need|worth|recommend)\b/i.test(text);
  const half = /\bhalf (?:as much|the (?:time|savings))\b/i.test(text);
  const check = /\b(my (?:numbers|estimate|figures)|our (?:numbers|estimate|figures)|calculator|is (?:this|that|it) worth it for us)\b/i.test(text);
  const identified = identify(text);
  const namedWorkflow = Object.keys(clues).find((id) => clues[id].test(text.toLowerCase()));
  const business = propertyBusiness.test(text) ? (/property manag/i.test(text) ? "property management" : "real estate") : state.business;
  const timing = requestedStart(text, state);
  const wantsContact = readyToTalk(text);
  const task = namedTask(text, business);
  if (/\b(?:not ready|not interested|just (?:looking|browsing|exploring)|don.t want to (?:book|talk|contact|hire))\b/i.test(text) && !identified?.match(/^(price|value|term)$/)) {
    return { state: { ...state, timing: undefined, call: false, topic: "explore" },
      text: "Of course. What would you like to figure out first?" };
  }
  if (timing || wantsContact) {
    const call = state.call || /\b(call|meeting)\b/i.test(text);
    const workflow = workflows.find(w => w.id === namedWorkflow)?.id;
    const next = { ...state, timing: timing ?? state.timing, business, call, topic: timing ? "available" : "contact",
      task: task ?? state.task, workflow: workflow ?? state.workflow };
    const known = currentTask(next) || state.project;
    const message = call ? "Damir can arrange a call with you directly."
      : timing ? "Damir can confirm " + (timing === "as soon as possible" || timing === "flexible" ? "his earliest start date." : "whether " + timing + " works.")
      : "Damir can confirm the scope and agree on a start date with you.";
    return { state: next, handoff: true, text: message + (timing && !known && !call
      ? " What would you like him to work on?"
      : " You can edit the message before you send it.") };
  }
  if (identified === "available" && state.topic === "available") {
    return { state, handoff: true, text: state.timing
      ? "Only Damir can confirm a date. Your preferred timing is in the message for him."
      : "Damir has room for one new client. He’ll need to confirm the exact date with you." };
  }
  const product = /\b(mvp|product (?:redesign|retainer)|redesign|ai integration|data visuali[sz]ation|mobile app)\b/i.test(text);
  const automated = support || buildOnly || /\b(automat(?:e|ing|ion)|workflows?)\b/i.test(text) ||
    workflows.some((item) => item.id === namedWorkflow) ||
    (!product && (automationPage || !!state.automation));
  if (/bottom line|cash savings|real money|save money without|keep (?:all )?(?:my|our|the) (?:staff|team)|nobody leaves|(?:same|unchanged) payroll|payroll (?:stays|doesn.t)|avoid overtime|without (?:layoffs|(?:cutting|reducing) headcount)/i.test(text)) {
    const plan = !buildOnly && (support || !!state.maintenance);
    const { cashTarget, yearCost } = automationReturn(0, plan);
    const target = dollars.format(cashTarget);
    return {
      state: { ...state, automation: true, topic: "cash", maintenance: plan },
      text: "An empty inbox is lovely. Your accountant will want a second number.\n\n" +
        "To cover " + dollars.format(yearCost) + (plan ? " for the build and maintenance" : " for the build") +
        " in year one, you’d need " + target + " a month in extra profit or avoided costs for " + MONTHS_IN_USE + " months, before software. " +
        "Could you drop a contractor fee, cut paid overtime or take on more orders? Count only costs you’d actually stop paying or new profit you’d earn.",
      choices: ["Estimate my savings", "What’s included in the build?"],
    };
  }
  if (automated && /\b(first year|year (?:one|1)|annual cost)\b/i.test(text) && /\b(pay|costs?|fees?|price|total|how much)\b/i.test(text)) {
    return {
      state: { ...state, automation: true, topic: "price" },
      text: "The build alone costs " + dollars.format(firstYearCost(false)) + " USD. Allow one month to build it. Add optional maintenance for the next " +
        MONTHS_IN_USE + " months and the first year comes to " + dollars.format(firstYearCost(true)) + " USD. Software costs extra.",
      choices: ["What does maintenance cover?", "Estimate my savings"],
    };
  }
  if (buildOnly || comparison || (payback && support)) {
    const verdict = evaluateEstimate(state, !buildOnly);
    if (verdict) return verdict;
  }
  if (!buildOnly && !product && !payback && !check && !half) {
    const advice = adviseOnSupport(text, state.support, state.topic === "maintenance");
    if (advice) {
      const { support, ...reply } = advice;
      return { ...reply, state: { ...state, automation: true, topic: "maintenance", support } };
    }
  }
  if (/guarantee/i.test(text)) return unknown;
  if (check || half || ((identified === "value" || payback) && automated)) {
    const verdict = evaluateEstimate(state, state.maintenance, half);
    if (verdict) return verdict;
    if (check || half) return estimateReply(state.estimate ?? {}, state);
  }
  const hard = buildOnly ? "term"
    : payback ? "value"
    : /included in the build/i.test(text) ? "first" : identified;
  const waitingForTask = !!state.estimate && !currentTask(state) && !state.estimate.rate;
  const custom = task ?? (waitingForTask && !hard && !namedWorkflow && !business?.includes(text.toLowerCase())
    ? describedTask(text) : undefined);
  const result = hard ?? namedWorkflow ?? (custom ? "automation" : undefined) ?? match(text) ??
    (/\b(automate|automating|automation|workflow|repetitive)\b/i.test(text) ? "automation" : undefined);
  const industry = workflows.find((item) => item.id === namedWorkflow || (!custom && item.id === result));
  const automation = !!industry || ["automation", "systems", "payroll", "leads", "fit", "staffing"].includes(result ?? "") ||
    (automated && !["ai", "data", "product", "mvp"].includes(result ?? ""));
  // A detour into price or support must not erase a half-finished estimate.
  // A different workflow does need its own figures.
  const changed = industry ? industry.id !== state.workflow : custom && custom.task !== state.task?.task;
  const workflow = industry?.id ?? (custom ? undefined : state.workflow);
  const prior = changed ? { timing: state.timing, call: state.call, estimate: waitingForTask ? state.estimate : undefined } : state;
  const base: Conversation = { ...prior, business, task: workflow ? undefined : custom ?? prior.task, workflow, automation,
    project: projectNames[result ?? ""] ?? prior.project,
    support: prior.support && { ...prior.support, asking: undefined } };
  if (!hard || hard === "price" || hard === "leads") {
    const estimate = calculate(text, base);
    if (estimate) return { ...estimate, state: { ...estimate.state, sample: false } };
    if (waitingForTask && currentTask(base)) return estimateReply(base.estimate ?? {}, base);
    if (!hard && business && !workflow && (propertyBusiness.test(text) || custom || result === "automation")) {
      if (custom) return estimateReply({}, base);
      return { state: { ...base, topic: "automation", automation: true },
        text: "Where does your team lose the most time — replying to property enquiries, booking viewings or chasing documents?",
        choices: [...propertyTasks.slice(0, 2), "Estimate my savings"] };
    }
    if (!hard && task && result === "automation") return estimateReply({}, base);
    if (!hard && state.topic === "available" && state.timing && !text.includes("?") && !automation && !namedWorkflow) {
      const project = text.trim().replace(/[!.]+$/, "").slice(0, 220);
      return { state: { ...base, topic: "contact", project }, handoff: true,
        text: "That gives Damir a starting point. You can send him the project details and your preferred timing together." };
    }
  }
  const offer = automation && result ? automationAnswers[result] : undefined;
  if (offer) return { ...offer, state: { ...base, topic: result } };
  const found = topic(result);
  if (!found && waitingForTask) {
    return { state, text: state.business
      ? "Think of the last property enquiry you handled. What did you have to type, send or chase by hand?"
      : "Think back to yesterday. What did someone on your team have to copy, check or send more than once?",
      choices: state.business ? propertyTasks : ["Check invoices", "Follow up with leads", "Collect documents"] };
  }
  if (!found && state.estimate && (!state.estimate.volume || !state.estimate.minutes || !state.estimate.rate)) {
    const prompt = estimateReply(state.estimate, state);
    return { ...prompt, state, text: "A rough estimate is fine. " + prompt.text };
  }
  if (!found) return unknown;
  const { text: reply, choices, handoff } = found;
  return { text: reply, choices, handoff, state: { ...base, topic: found.id } };
}
