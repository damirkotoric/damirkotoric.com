import {
  cost, estimate, findAlternative, includedKm, lastKm, models, money, options,
  type Change, type Design, type Extra,
} from "./quoting";

export type Answer = { text: string; change?: Change };

// Scope “with” and “without” to the options that follow them. Keep any
// options the buyer didn’t mention when applying the answer to the planner.
function requestedOptions(question: string) {
  const request: Partial<Record<Extra, boolean>> = {};
  const clauses = question.split(/\b(with|keep|add|include|plus|without|take off|remove|drop|skip|leave out|get rid of|no)\b/);
  for (let i = 0; i < clauses.length; i += 2) {
    const include = i === 0 || ["with", "keep", "add", "include", "plus"].includes(clauses[i - 1]);
    const words = clauses[i];
    if (/\b(deck|terrace|patio)\b/.test(words)) request.deck = include && !words.includes("standard deck");
    if (/\b(solar|battery|batteries|panels?)\b/.test(words)) request.solar = include;
    if (/\b(rainwater|rain|water|tanks?)\b/.test(words)) request.tank = include;
  }
  return request;
}

// A small, local FAQ. Keep all money and eligibility decisions in the quote engine.
export function answer(message: string, current: Design, rate: number): Answer {
  const q = message.toLowerCase().replaceAll("’", "'").replaceAll(",", "");
  const byRooms = /(?:two|2)[ -]?bed/.test(q) ? "bay" : /(?:one|1)[ -]?bed/.test(q) ? "ridge" : /studio/.test(q) ? "glen" : current.model;
  const model = models.find(m => new RegExp("\\b" + m + "\\b").test(q)) ?? byRooms;
  const site = q.match(/\b(\d{1,4})\s*(?:km|kilomet(?:re|er)s?)\b/);
  const limit = q.match(/\b(\d{5,7}|\d{2,4}(?:\.\d+)?(?=\s*k\b))\s*(k\b)?/);
  const budget = limit ? Math.round(Number(limit[1]) * (limit[2] ? 1000 : 1)) : 0;
  const design = { ...current, model, km: site ? Number(site[1]) : current.km,
    budget: budget >= 10000 ? budget : current.budget };
  const { cabin, total, subtotal, freight, distance, over } = estimate(design, rate);
  const { km, access, upgrades } = design;
  const price = total === null ? money(subtotal) + " before delivery" : money(total) + " delivered";
  const say = (text: string): Answer => ({ text });
  const delivery = () => {
    if (!site && /(?:deliver(?:y)?|ship(?:ping)?) to (?!my |our |the |a )\D+/.test(q)) {
      return "How far is the site from our workshop? We price standard delivery by road distance, up to " + lastKm + " km. We’ll also need to check truck access.";
    }
    if (km > lastKm) return "Your site is beyond our " + lastKm + " km delivery area. We’ll need the site address to get a freight price.";
    if (access !== "clear" || /narrow|tight|steep|restricted|unsure|not sure|can't get/.test(q)) {
      return "We’ll check the route first. Can you send a photo of the entrance and the width of the narrowest part of the driveway? The cabin and options come to " + money(subtotal) + " before delivery.";
    }
    const terms = "The first " + includedKm + " km are included.";
    return freight ? terms + " At " + km + " km, the remaining " + distance + " km cost " + money(rate) + " each. That’s " + money(freight) + " for delivery and about " + money(total!) + " in total."
      : "Delivery is included at " + km + " km. You only pay for the distance beyond " + includedKm + " km.";
  };

  if (/^(thanks|thank you|cheers)\b/.test(q)) return say("You’re welcome. You can keep adjusting your design here.");
  if (/^(hi|hello|hey)[.!? ]*$/.test(q)) return say("Hi! What would you like to know about your " + cabin.name + "?");
  if (/final|binding|guarantee|rough|firm price|next step|speak|person|call|email|human|proposal|how (do|can) i (order|buy|get)/.test(q)) {
    return say("This is a rough estimate. We’ll call to confirm your design and check truck access, then email a final quote. You can download the estimate here once we have a delivery price.");
  }
  if (/capacity|kilowatt|kwh|litres?|gallons?|how many (panels|batter)|battery size|tank size/.test(q)) {
    return say("I don’t have the equipment specifications here. We can confirm capacity and whether it suits your site on the call.");
  }
  if (/deck/.test(q) && /size|big|large|length|long|wide|width|deep|depth|dimensions?|area|square/.test(q)) {
    return say("The deck runs the full " + cabin.length + " m length of " + cabin.name + ". It’s 1.2 m deep as standard or 2.4 m with the extension. That gives you " +
      (cabin.length * (upgrades.includes("deck") ? 2.4 : 1.2)).toLocaleString("en-AU", { maximumFractionDigits: 1 }) + " m² in this design.");
  }
  if (/timeline|how long (?:will|to|does|until|would|before|is the wait)|how soon|when (can|could|do|will|would)|lead time|turnaround|availability|move in|build time/.test(q)) {
    return say("The delivery date depends on workshop availability and site access. We’ll check both with you before we confirm a date.");
  }
  if (/off[ -]?grid|self.sufficient/.test(q)) {
    return say("Solar, battery storage and rainwater collection are options. We’d need to check your power use, water supply and site before saying the cabin can run off grid.");
  }
  if (/permits?|planning|approval|council|foundation|site works?|connections?|utilities/.test(q)) {
    return say("Allow separately for site preparation, foundations, permits and utility connections. Your local council can tell you which approvals you’ll need.");
  }
  if (/compar|cheapest|difference|other (models|cabins)|which (model|cabin)|smaller|bigger/.test(q)) {
    return say("With your options, " + models.map(m => {
      const p = estimate({ ...design, model: m }, rate);
      return p.cabin.name + " is " + money(p.total ?? p.subtotal);
    }).join(", ") + (total === null ? " before delivery." : " including delivery.") + " Glen is a studio, Ridge has one bedroom and Bay has two.");
  }
  const request = requestedOptions(q);
  const remove = options.some(o => request[o] === false);
  const saving = /cheaper|save|less expensive|reduce|cut cost|bring .*down|lower (the |my )?price/.test(q);
  if (/budget|afford|too (much|expensive)|spend/.test(q) || budget >= 10000 || saving && !remove) {
    if (total === null) return say(delivery());
    if (!over && saving) {
      const pick = findAlternative({ ...design, budget: total - 1 }, rate);
      if (!pick) return say("A standard Glen is our least expensive cabin. With delivery to your site it comes to about " + money(total) + ".");
      return { text: "Your current estimate is " + money(total) + ". " + pick.note, change: pick.change };
    }
    if (!over) return say("At " + price + ", " + cabin.name + (total === design.budget ? " is right on budget." : " leaves you " + money(design.budget - total) + " of your " + money(design.budget) + " budget.") + " Allow separately for site works and permits.");
    const pick = findAlternative(design, rate);
    const intro = cabin.name + " is " + money(over) + " over your " + money(design.budget) + " budget. ";
    if (!pick) return say(intro + "Our lowest estimate is " + money(estimate({ ...design, model: "glen", upgrades: [] }, rate).total!) + " for a standard Glen, including delivery.");
    return { text: intro + pick.note, change: pick.change };
  }
  const asked = options.filter(o => request[o] !== undefined);
  if (asked.length) {
    const picks = options.filter(o => request[o] ?? upgrades.includes(o));
    const proposed = estimate({ ...design, upgrades: picks }, rate);
    const changed = model !== current.model || asked.some(o => request[o] !== upgrades.includes(o));
    const suffix = total === null ? " before delivery." : " including delivery.";
    if (remove && asked.some(o => request[o])) {
      const names = { deck: "the deck extension", solar: "the solar and battery package", tank: "the rainwater system" };
      const list = (include: boolean) => new Intl.ListFormat("en-AU").format(asked.filter(o => request[o] === include).map(o => names[o]));
      const text = cabin.name + " comes to " + money(proposed.total ?? proposed.subtotal) + suffix +
        " That includes " + list(true) + " and leaves out " + list(false) + ".";
      return changed ? { text, change: { model, upgrades: picks } } : say(text);
    }
    const detail = asked.map(o => {
      const label = o === "deck" ? "Doubling the deck depth from 1.2 m to 2.4 m" : o === "solar" ? "The solar and battery package" : "The rainwater system";
      return label + " adds " + money(cost(model, o)) + ".";
    }).join(" ");
    if (!changed) return say(detail + (remove ? " You already have the standard specification." : " That’s already included in your estimate.") + " Your " + cabin.name + " is " + price + ".");
    const impact = remove && model === current.model ? "You’d save " + money(subtotal - proposed.subtotal) + "." : detail;
    return { text: impact + " That would bring " + cabin.name + " to " + money(proposed.total ?? proposed.subtotal) + suffix, change: { model, upgrades: picks } };
  }
  if (/deliver|freight|truck|transport|driveway|access|ship|road|\bkm\b/.test(q) || site) return say(delivery());
  if (model !== current.model && /cost|much|price|quote|total|estimate|switch|choose|try/.test(q)) {
    return { text: "With your options, " + cabin.name + " comes to about " + price + ". " + cabin.description, change: { model, upgrades } };
  }
  if (/bed|rooms?\b|size|big|dimensions?|area|sleep|square|long|wide|floor|material|timber|studio/.test(q) && !/how much|price|cost|bathroom/.test(q)) {
    return say(cabin.name + " is " + cabin.length + " × " + cabin.width + " m (" + cabin.length * cabin.width + " m²) in " + cabin.material.toLowerCase() + ". " + cabin.description + " The deck is extra floor space.");
  }
  if (/include|inclusion|come[s]? with|extra|gst|tax|kitchen|bath|standard|options?/.test(q)) {
    const deck = upgrades.includes("deck") ? "an extended 2.4 m deck" : "a standard 1.2 m deck";
    const systems = [
      ...(upgrades.includes("solar") ? ["solar panels", "battery storage"] : []),
      ...(upgrades.includes("tank") ? ["a rainwater system"] : []),
    ];
    return say("Your " + cabin.name + " comes with a fitted kitchen, a bathroom and " + deck + ". " +
      (systems.length ? "Your estimate also covers " + new Intl.ListFormat("en-AU").format(systems) + ". " : "") +
      "Prices include GST. Site works, foundations, permits and utility connections are separate.");
  }
  if (/cost|much|price|pay|quote|total|estimate|\b(glen|ridge|bay)\b/.test(q)) {
    return say("We estimate " + price + " for " + cabin.name + " with these options, including GST. " +
      (total === null ? "We need to check the route before we can price delivery." : "We’ll email a final quote after a call to confirm the details."));
  }
  return say("I can help with pricing, options, delivery and what fits your budget. For anything else, we can talk it through on the call.");
}
