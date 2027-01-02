/** Fictional, GST-inclusive Australian dollars. The audit, planner and inbox share these rules. */
export const cabins = {
  glen: {
    name: "Glen", rooms: "Studio", length: 8, width: 4, price: 119000,
    material: "Western red cedar",
    description: "A cedar studio with a glazed corner, a built-in daybed and a compact kitchen.",
    alt: "A cedar studio with a glass corner among the tree ferns.",
  },
  ridge: {
    name: "Ridge", rooms: "One bedroom", length: 12, width: 4, price: 169000,
    material: "Charred timber",
    description: "A separate bedroom and an open living room under a pitched roof, with full-height glazing at the gable.",
    alt: "A black timber cabin on a mountain lake, with warm light in its glazed gable.",
  },
  bay: {
    name: "Bay", rooms: "Two bedrooms", length: 16, width: 5, price: 249000,
    material: "Silver timber",
    description: "Bedrooms at opposite ends open onto a shared living space, with a sheltered deck along the front.",
    alt: "A long silver timber cabin with sliding doors facing a rocky bay.",
  },
};
export type Model = keyof typeof cabins;
export const models = Object.keys(cabins) as Model[];
export const extras = {
  deck: "Extended deck",
  solar: "Solar & battery",
  tank: "Rainwater system",
};
export type Extra = keyof typeof extras;
export const options = Object.keys(extras) as Extra[];
export function cost(model: Model, option: Extra) {
  return { deck: cabins[model].length * 1000, solar: 16000, tank: 7500 }[option];
}
export type Access = "clear" | "tight" | "unknown";
export type Design = {
  model: Model;
  upgrades: Extra[];
  km: number;
  access: Access;
  budget: number;
};
export type Enquiry = Design & { id: string; name: string; town: string; contact: string };
export const standardRate = 40;
export const includedKm = 50;
export const lastKm = 300;
export const initial: Design = { model: "ridge", upgrades: ["deck"], km: 120, access: "clear", budget: 200000 };
const dollars = new Intl.NumberFormat("en-AU", { maximumFractionDigits: 0 });
export const money = (n: number) => "$" + dollars.format(n);
export const modelPhoto = (id: Model, small = false) => "/media/week/" + id + (small ? "-small.webp" : ".avif");

export function estimate(design: Design, rate: number) {
  const { model, upgrades, km, access, budget } = design;
  const cabin = cabins[model];
  const lines = [
    { label: cabin.name + " · " + cabin.length * cabin.width + " m²", amount: cabin.price },
    ...options.filter(o => upgrades.includes(o)).map(o => ({ label: extras[o], amount: cost(model, o) })),
  ];
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const distance = Math.max(0, km - includedKm);
  const review = km > lastKm ? "Outside delivery area"
    : access === "tight" ? "Restricted access"
    : access === "unknown" ? "Access unconfirmed" : null;
  const freight = review ? null : distance * rate;
  const total = freight === null ? null : subtotal + freight;
  const over = total === null ? null : Math.max(0, total - budget);
  return { cabin, lines, subtotal, distance, review, freight, total, over };
}

// The original numbers are fixed. Editing a rate recalculates the comparison, never the source.
type Previous = Pick<Design, "model" | "upgrades" | "km"> & { town: string; original: number; note: string };
export const previous: Previous[] = [
  { town: "Miena", model: "ridge", upgrades: ["deck"], km: 170, original: 181000, note: "The delivery line was empty." },
  { town: "Swansea", model: "bay", upgrades: ["solar"], km: 210, original: 267400, note: "The old price list put the solar package at $12,000." },
  { town: "Cygnet", model: "glen", upgrades: [], km: 100, original: 123000, note: "The first 50 km should have been included." },
  { town: "Kingston", model: "ridge", upgrades: [], km: 30, original: 169000, note: "Standard delivery was included." },
  { town: "Bothwell", model: "glen", upgrades: ["tank"], km: 120, original: 129300, note: "The rainwater system and 70 km of freight were included." },
  { town: "Bicheno", model: "bay", upgrades: ["deck"], km: 240, original: 272600, note: "The deck and 190 km of freight were included." },
];
export function audit(rate: number) {
  return previous.map(row => {
    const price = estimate({ ...initial, ...row }, rate);
    const revised = price.total!;
    return { ...row, ...price, revised, difference: revised - row.original };
  });
}

// Same contact AND the same request are required before a repeat is suppressed.
export const sample: Enquiry[] = [
  { id: "TC-108", name: "Eli Chen", contact: "eli", town: "Kettering", model: "glen", upgrades: ["solar"], km: 40, access: "clear", budget: 155000 },
  { id: "TC-107", name: "Rose Bell", contact: "rose", town: "Miena", model: "ridge", upgrades: ["deck"], km: 170, access: "unknown", budget: 200000 },
  { id: "TC-106", name: "Jo Martin", contact: "jo", town: "Dover", model: "bay", upgrades: ["tank", "deck"], km: 110, access: "clear", budget: 260000 },
  { id: "TC-105", name: "Sam Hill", contact: "sam", town: "Coles Bay", model: "bay", upgrades: ["solar", "deck"], km: 230, access: "clear", budget: 310000 },
  { id: "TC-104", name: "Tom Hart", contact: "tom", town: "Geeveston", model: "glen", upgrades: ["tank"], km: 100, access: "tight", budget: 165000 },
  { id: "TC-103", name: "Nina Park", contact: "nina", town: "Huonville", model: "ridge", upgrades: ["tank", "solar"], km: 70, access: "clear", budget: 218000 },
  { id: "TC-102", name: "Ada Cook", contact: "ada", town: "Stanley", model: "ridge", upgrades: [], km: 350, access: "clear", budget: 190000 },
  { id: "TC-101", name: "Eli Chen", contact: "eli", town: "Kettering", model: "glen", upgrades: ["solar"], km: 40, access: "clear", budget: 155000 },
];
export function enquiry(design: Design): Enquiry {
  return { ...design, name: "Your cabin", id: "TC-109", contact: "visitor", town: "Your site" };
}
export const states = { ready: "Estimate sent", access: "Site check", budget: "Over budget", duplicate: "Duplicate" };
export type State = keyof typeof states;
export type Change = Pick<Design, "model" | "upgrades">;
type Alternative = { path: string; note: string; change: Change };

// Only share the choices that affect this estimate. A link never carries a buyer's identity.
function designPath(design: Design, rate: number) {
  const values = new URLSearchParams({
    cabin: design.model, extras: design.upgrades.join(","), km: String(design.km),
    budget: String(design.budget), rate: String(rate),
  });
  return "/services/week-one?" + values + "#planner";
}

export function savedDesign(params: URLSearchParams) {
  const model = models.find(m => m === params.get("cabin"));
  const picks = params.get("extras")?.split(",").filter(Boolean) ?? [];
  const upgrades = options.filter(o => picks.includes(o));
  const km = Number(params.get("km") ?? -1);
  const budget = Number(params.get("budget"));
  const rate = Number(params.get("rate"));
  if (!model || upgrades.length !== picks.length || !Number.isInteger(km) || km < 0 || km > lastKm || km % 10 ||
      !Number.isInteger(budget) || budget < 100000 || budget > 350000 || budget % 5000 ||
      !Number.isInteger(rate) || rate < 20 || rate > 70 || rate % 5) return { design: initial, rate: standardRate };
  return { design: { ...initial, model, upgrades, km, budget }, rate };
}

// Preserve bedrooms first, then as many requested options as possible.
// At most three models × eight subsets. Use the same freight and deck rules as the buyer.
export function findAlternative(lead: Design, rate: number): Alternative | undefined {
  const combinations = lead.upgrades.reduce<Extra[][]>((sets, item) =>
    [...sets, ...sets.map(set => [...set, item])], [[]]);
  for (const model of [...models].reverse()) {
    const cabin = cabins[model];
    if (cabin.price > cabins[lead.model].price) continue;
    const best = combinations.map(upgrades => {
      const design = { ...lead, model, upgrades };
      return { design, amount: estimate(design, rate).total ?? Infinity };
    }).filter(item => item.amount <= lead.budget)
      .sort((a, b) => b.design.upgrades.length - a.design.upgrades.length || b.amount - a.amount)[0];
    if (!best) continue;
    const { design, amount } = best;
    const dropped = lead.upgrades.filter(o => !design.upgrades.includes(o));
    const price = money(amount);
    let note;
    if (model === lead.model && dropped.length === 1) {
      const change = dropped[0] === "deck" ? "Keeping the standard deck" : "Leaving out the " + extras[dropped[0]].toLowerCase();
      note = change + " brings it down to " + price + ".";
    } else {
      const items = design.upgrades.map(o => extras[o].toLowerCase());
      const spec = items.length ? " with the " + items.join(" and ") : " with the standard fittings";
      note = "The " + cabin.name + spec + " comes to about " + price + " delivered.";
    }
    return { path: designPath(design, rate), note, change: { model, upgrades: design.upgrades } };
  }
}

export interface Result {
  lead: Enquiry;
  price: ReturnType<typeof estimate>;
  state: State;
  reason: string;
  task: string;
  reply: string;
  owner: string;
  alternative?: Alternative;
  followedUp?: boolean;
  quote?: "review" | "sent";
  note?: string;
}
export function processBatch(input: Enquiry[], rate: number): Result[] {
  const known = new Map<string, string>();
  return input.map((lead): Result => {
    const { contact, town, model, upgrades, access, budget, km, name } = lead;
    const signature = JSON.stringify([contact, town, model, [...upgrades].sort(), access, budget, km]);
    const match = known.get(signature);
    const price = estimate(lead, rate);
    const { cabin, over, total, review } = price;
    const start = "Hi " + (contact === "visitor" ? "there" : name.split(" ")[0]) + ",\n\n";
    const finish = "\n\nMaya\nTarn Cabins";
    const base = { lead, price };
    if (match) return {
      ...base, state: "duplicate", owner: "Sales", task: "Keep " + match,
      reason: "The same buyer submitted the same specifications twice. Only " + match + " gets a reply.", reply: "",
    };
    known.set(signature, lead.id);
    if (total === null) {
      const request = km > lastKm
        ? "Your site is beyond our standard delivery area. Could you send the site address so I can get a transport price?"
        : access === "tight" ? "Could you send the width at the narrowest point of your driveway and a photo of the turn in from the road?"
          : "Could you send a photo of the entrance and the width of the narrowest part of your driveway?";
      return {
        ...base, state: "access", owner: "Logistics", task: km > lastKm ? "Request a freight price" : "Check the delivery route",
        reason: review + ". Confirm delivery before quoting a total.",
        reply: start + "Thanks for choosing " + cabin.name + ". " + request + finish,
      };
    }
    if (over) {
      const alternative = findAlternative(lead, rate);
      const next = alternative?.note ?? "Is there any flexibility in the budget before we draw up a proposal?";
      return {
        ...base, alternative, state: "budget", owner: "Sales", task: "Discuss alternatives",
        reason: money(over) + " over budget. Check the options with the buyer first.",
        reply: start + "We estimate " + money(total) + " for " + cabin.name + " including delivery. That’s " + money(over) + " above your budget. " + next + " We’ll email a final quote after we talk through your options and site access." + finish,
      };
    }
    return {
      ...base, state: "ready", owner: "Sales", task: "Confirm the details by phone",
      reason: "The buyer has a rough estimate. Check the design and truck access on the call before you approve a final quote.",
      reply: start + "Your " + cabin.name + " comes to about " + money(total) + " including delivery and GST. I’ve attached your floor plan and the breakdown. Site works, foundations, permits and utility connections are separate.\n\nThis is a rough estimate. We’ll email a final quote after a quick call to confirm your design and site access. When suits you?" + finish,
    };
  });
}

export type Action = "access" | "agree" | "followUp" | "call" | "back" | "edit" | "send";

// These transitions are local to the sample inbox. Never dispatch an email.
// Re-price confirmed changes with the same checks as a new enquiry.
export function advance(row: Result, rate: number, action: Action, note = ""): Result {
  if (row.state === "duplicate" || row.quote === "sent") return row;
  if (action === "access" && row.state === "access" && row.lead.km <= lastKm) {
    return processBatch([{ ...row.lead, access: "clear" }], rate)[0];
  }
  if (action === "agree" && row.state === "budget" && row.alternative) {
    return processBatch([{ ...row.lead, ...row.alternative.change }], rate)[0];
  }
  if (action === "followUp" && row.state !== "ready" && !row.followedUp) {
    return { ...row, followedUp: true, task: "Waiting for a reply" };
  }
  if (row.state !== "ready" || row.price.total === null) return row;
  if (action === "call" && !row.quote) {
    return { ...row, quote: "review", task: "Review the final quote" };
  }
  if (action === "back" && row.quote === "review") {
    return { ...row, quote: undefined, task: "Confirm the details by phone" };
  }
  if (action === "edit" && row.quote === "review") return { ...row, note: note.slice(0, 280) };
  if (action === "send" && row.quote === "review") {
    return { ...row, quote: "sent", note: row.note?.trim(), task: "Final quote sent" };
  }
  return row;
}

export function status(row: Result) {
  if (row.quote === "sent") return "Quote sent";
  if (row.quote === "review") return "For review";
  if (row.followedUp) return "Follow-up sent";
  return states[row.state];
}
export const recipient = ({ lead }: Result) => lead.contact + "@example.com";
export function emailSubject(row: Result) {
  return "Your " + row.price.cabin.name + (row.quote ? " final quote" : row.state === "ready" ? " estimate" : " enquiry");
}
export function emailBody(row: Result, note = row.note) {
  if (!row.quote || row.price.total === null) return row.reply;
  const { name, contact } = row.lead;
  const greeting = "Hi " + (contact === "visitor" ? "there" : name.split(" ")[0]) + ",\n\n";
  return greeting + "Thanks for the call. I’ve attached the floor plan and final quote for your " + row.price.cabin.name +
    ". The total is " + money(row.price.total) + " including delivery and GST. Site works, foundations, permits and utility connections are separate." +
    (note?.trim() ? "\n\n" + note.trim() : "") + "\n\nMaya\nTarn Cabins";
}

export function salesRows(rows: Result[]) {
  const values = [
    ["Request", "Name", "Email", "Location", "Cabin", "Options", "Distance (km)", "Access", "Budget (AUD)", "Cabin and extras (AUD)", "Delivery (AUD)", "Estimate (AUD)", "Status", "Team", "Next action", "Final quote sent (AUD)"],
    ...rows.map(row => {
      const { lead, price, state, owner, task } = row;
      return [
        lead.id, lead.name, recipient(row), lead.town, price.cabin.name, lead.upgrades.map(o => extras[o]).join(" + "), lead.km, lead.access, lead.budget,
        price.subtotal, price.freight ?? "", state === "duplicate" ? "" : price.total ?? "", status(row), owner, task, row.quote === "sent" ? price.total : "",
      ];
    }),
  ];
  return values.map(row => row.map(field => '"' + String(field).replaceAll('"', '""') + '"').join(",")).join("\r\n") + "\r\n";
}
