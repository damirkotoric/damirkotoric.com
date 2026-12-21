import type { Reply } from "@/data/answers";
import { MAINTENANCE_PRICE } from "@/data/offer";
import { dollars } from "@/data/workflows";

// Ask about ownership and consequences. The value of labour saved says
// nothing about who can fix an outage or what an interruption would cost.
export type Support = {
  owner?: "team" | "uncovered";
  impact?: "low" | "high";
  loss?: number;
  asking?: "owner" | "impact";
};

export const planIntro = "Maintenance is optional. For " + MAINTENANCE_PRICE +
  " USD a month after launch, Damir monitors the workflow he built, fixes issues and answers questions.";
const terms = "That covers up to two days of support a month, with a reply within one working day. Cancel any time. New features are quoted separately.";
const who = ["Our team handles it", "Nobody owns it"];
const risk = ["We’d lose orders", "We can work around it"];
const next = ["What does maintenance cover?", "What’s included in the build?"];

type Advice = Reply & { support: Support };

const urgentSupport = /\b(?:24[ /]7|round.the.clock|immediate (?:fix|support|response)|sla|guaranteed (?:fix|response)|within (?:an?|one) hour|(?:weekend|saturday|sunday|overnight|after.hours) (?:support|cover|response))\b|\b(?:breaks?|fails?|goes down|outage)\b.*\b(?:weekends?|saturday|sunday|overnight|after hours)\b/i;

export function asksAboutSupport(text: string) {
  return urgentSupport.test(text) || /\b(maintenance|upkeep|ongoing support|after (?:launch|handover|the build)|look after it|monitors? (?:it|the workflow)|maintain (?:it|this|the workflow)|if (?:it|something) (?:breaks|stops|goes wrong)|(?:support|care) (?:plan|package)|(?:3k|3,?000)(?: (?:plan|a month|per month|package)|\/mo))\b/i.test(text);
}

function ownerOf(text: string, asked: boolean): Support["owner"] {
  if (/\b((?:nobody|no[ -]?one)(?=[.!]?$| (?:here |on our team )?(?:can |to |would )?(?:own|handle|monitor|fix|maintain|look after))|uncovered|no (?:it\b|team|staff|devs?|developers?|engineers?|owner|tech|in.house)|don'?t have (?:an? |any )?(?:team|anyone|dev|developer|engineer|it\b|staff)|can'?t (?:fix|handle|monitor|maintain)|just me|need (?:help|someone) (?:to |with )?(?:fix|monitor|maintain|support)\w*|damir would)\b/.test(text)
    || (asked && /^(?:no|nope|we can't|we don't|no idea)[.!]?$/.test(text))) return "uncovered";
  // Running a business process says nothing about who fixes the automation.
  const team = /\b(?:our|my|in.house) (?:it|team|ops|devs?|developers?|engineers?|staff|cto)\b|\b(?:we|i)\b/;
  const takesCare = /\b(?:handle|maintain|monitor|fix|cover|own|manage|look after|repair)s? (?:the )?(?:fixes|maintenance|support|repairs|monitoring|automation|workflow|failures|outages)\b/;
  if (!text.includes("?") && team.test(text) && takesCare.test(text) && !/\b(?:not|won't|don't|can't|might|could|would need)\b/.test(text)) return "team";
  if (asked && /^(?:me|us|we|it|myself|the team|ops|an? engineer|our it team|i(?: would| can| will|'d| do)|we do|we can|yes|yeah|(?:we have (?:an? )?(?:internal )?|our |my )(?:it team|developer|engineer|cto)|(?:we|our team|our it team) (?:can )?(?:handle|fix|cover|maintain|manage|look after)s? it(?: ourselves)?)[.!]?$/.test(text)) return "team";
  if (/\b(?:our|my) (?:team|it team|engineers?) (?:can )?(?:handle|fix|maintain|look after)s? it[.!]?(?: |$)/.test(text)) return "team";
}

function impactOf(text: string): Support["impact"] {
  if (/\b(can'?t (?:afford|wait|work)|no (?:backup|work ?around)|can(?:not|'t) (?:do it|continue)|would (?:be )?catastrophic)\b/.test(text)) return "high";
  if (/\b(work ?around|can (?:do it by hand|wait|do it manually|catch up|run it manually|handle it manually)|manually for a day|low (?:impact|risk|stakes)|nothing|not (?:much|critical|a big deal)|no (?:big deal|impact|loss|problem)|minor|inconvenien\w*|a nuisance|barely|wouldn'?t (?:matter|hurt|cost|lose))\b/.test(text)) return "low";
  if (/\b(los(?:e|ing|t) (?:us |our |a |the )?(?:orders?|clients?|sales|customers?|revenue|money|bookings?|business)|miss\w* (?:a |our )?(?:deadline|payment|shipment|order|payroll)s?|critical|expensive|high (?:impact|risk|stakes)|shut\w* down|grind to a halt|(?:work|orders?|payments?|sales|invoices?|business|production) (?:would )?(?:stop|stall)|disaster|disastrous|hurt|a lot|penalt\w*)\b/.test(text)) return "high";
}

function readAnswers(input: string, previous: Support) {
  const text = input.toLowerCase().replace(/’/g, "'").replace(/(\d),(?=\d{3}\b)/g, "$1");
  const support = { ...previous };
  const owner = ownerOf(text, previous.asking === "owner");
  const impact = impactOf(text);
  if (owner) support.owner = owner;
  if (impact) support.impact = impact;
  if (impact === "low") delete support.loss;
  // A price, order count or payroll estimate isn't a loss per day.
  if (!asksAboutSupport(text) && (previous.asking === "impact" || /down(?:time)?|offline|lose|(?:a|per) day/.test(text))) {
    const loss = text.match(/(?:\$|usd\s*)(\d+(?:\.\d+)?)\s*(k)?\b/) ?? text.match(/^(\d+(?:\.\d+)?)\s*(k)?[.!]?$/);
    if (loss && !/per (?:month|year|hour)|\/(?:mo|hr)|a month/.test(text)) {
      const value = Number(loss[1]) * (loss[2] ? 1000 : 1);
      if (value <= 1e12) {
        support.loss = value;
        if (!value) support.impact = "low";
      }
    }
  }
  return support;
}

export function adviseOnSupport(text: string, previous: Support = {}, introduced = false): Advice | undefined {
  const explicit = asksAboutSupport(text);
  if (!explicit && !introduced && !previous.asking) return;
  const advice = /\b(need|worth|recommend|should|justify|make sense|right for|buy|opt in|a good idea|necessary)\b/i.test(text);
  const askingForTerms = /\b(cover|included|includes|how much|price|what (?:is|does|do)|explain|cancel|cancellation|notice|fixes|response time|hours of support|new features|costs?)\b/i.test(text);
  const uncertain = /^(?:maybe|i don['’]?t know|not sure|unsure|it depends|hard to say)[.!]?$/i.test(text);
  const support = readAnswers(text, previous);
  const changed = support.owner !== previous.owner || support.impact !== previous.impact || support.loss !== previous.loss;
  const followUp = /\b(it|that|this|support|plan)\b/i.test(text) && (advice || askingForTerms);
  if (urgentSupport.test(text)) {
    return { support: { ...support, asking: undefined }, handoff: true,
      text: "The optional maintenance plan promises a reply within one working day. It doesn’t include guaranteed 24/7 cover or a fixed repair time. If a Saturday outage would stop work, agree on a fallback and weekend cover with Damir before you commit." };
  }
  if (!explicit && !changed && !uncertain && !followUp) return;
  if ((explicit || followUp) && askingForTerms && !advice && !changed) {
    return { support: { ...support, asking: undefined }, text: planIntro + "\n\n" + terms, choices: ["Do we need maintenance?", "What’s included in the build?"] };
  }

  const intro = introduced ? "" : planIntro + "\n\n";
  if (!support.owner) {
    if (advice && previous.asking === "owner") return {
      support, text: "It depends on who can fix a failed run and what a day offline would cost. Is someone on your team able to handle fixes?", choices: who,
    };
    return {
      support: { ...support, asking: "owner" },
      text: intro + (uncertain ? "Think of the last time one of your tools broke. Who got the call?" : "If it stopped working tomorrow, who would notice and fix it?"),
      choices: who,
    };
  }
  const owned = support.owner === "team";
  if (!support.impact) {
    const lead = support.loss
      ? "At " + dollars.format(support.loss) + " a day, check how much of that loss you could prevent. Would orders be lost or just delayed?"
      : uncertain ? "Would work pile up, or could someone take over by hand until it’s fixed?"
      : (owned ? "Good. Your team gets a walkthrough and a written guide. " : "") + "What happens if it’s down for a day?";
    return { support: { ...support, asking: "impact" }, text: intro + lead, choices: risk };
  }
  let verdict: string;
  if (support.impact === "low") {
    verdict = owned
      ? "You could take the handover. Your team can handle fixes and a day offline is manageable. Have them practise the fallback with Damir before launch."
      : "You can work around a delay. Someone still has to fix the problem. Maintenance gives that job to Damir. Could anyone on your team take it on?";
    if (!owned && previous.asking === "owner" && previous.impact === "low") {
      verdict = "Compare the monthly price with the cost of training someone internally and giving them time to handle fixes. Which is harder for you to spare, the budget or the time?";
    } else if (!owned) return { support: { ...support, asking: "owner" }, text: intro + verdict, choices: who };
  } else if (owned) {
    verdict = "You’ve got someone to take the first call. Try a failure drill before launch. If the team can spot the fault but needs Damir to repair it, that’s a good reason to add maintenance.";
  } else {
    verdict = "That puts maintenance on the shortlist. You’ve got work at risk and nobody watching for failures. Damir can monitor it and handle fixes. He replies within one working day, so agree on a fallback for anything that can’t wait.";
  }
  return { support: { ...support, asking: undefined }, text: intro + verdict, choices: next };
}
