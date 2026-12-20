import assert from "node:assert/strict";
import { answer, summariseEnquiry, type Conversation, type EnquirySummary, type makeIndex } from "../src/lib/assistant";
import { contextualReply, pageContext, visitorService } from "../src/lib/assistant-visit";

// Each scenario starts with a fresh tab. Exercise the whole exchange, including
// page-specific routing, the suggested handoff, and the visitor's editable text.
function client(path: string, index: ReturnType<typeof makeIndex>) {
  const page = pageContext(path);
  let service = page.service;
  let state: Conversation = {};
  let notes: EnquirySummary | undefined;
  return {
    ask(message: string) {
      service = visitorService(message) ?? service;
      const context = { ...state, automation: service ? service === "automation" : state.automation };
      const local = contextualReply(message, context, page, service, [], notes?.topics);
      const turn = local ? { ...local, state: context } : answer(message, context, index, service === "automation");
      state = turn.state;
      if (state.automation) service = "automation";
      else if (service === "automation") service = undefined;
      notes = summariseEnquiry(notes, message, context, state, local);
      assert.doesNotMatch(turn.text, /reliable answer/, message);
      return turn;
    },
    get draft() { return notes?.message ?? ""; },
  };
}

export function verifyClientChats(index: ReturnType<typeof makeIndex>) {
  // Bakery owner
  {
    const c = client("/", index);
    assert.match(c.ask("We run a bakery and need a wholesale ordering portal for cafes.").text, /repeat customer/);
    assert.match(c.ask("Could we get a first version live in six weeks?").text, /week one.*depends on scope/);
    assert.match(c.ask("Our budget is $12k. Is that realistic?").text, /\$18,000 short.*\$30,000/);
    assert.match(c.ask("What would you suggest instead?").text, /shared order list/);
    for (const part of ["bakery", "six weeks", "$12,000"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /commit to/i);
  }
  // SaaS founder
  {
    const c = client("/mvp-development", index);
    assert.match(c.ask("We need an MVP for a marketplace connecting tutors and parents.").text, /marketplace/);
    assert.match(c.ask("iOS and Android. Can he do both?").text, /iOS and Android/);
    assert.match(c.ask("What does it cost and when could he start?").text, /\$30,000[\s\S]*open for one new client/);
    assert.match(c.ask("Next month would be ideal.").text, /next month/);
    assert(c.ask("Can we set up a call?").handoff);
    for (const part of ["tutors", "iOS and Android", "next month", "schedule a call"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /Can you do both/i);
  }
  // Finance manager
  {
    const c = client("/business-process-automation-services", index);
    assert.match(c.ask("Can you automate invoice matching?").text, /invoice/);
    assert.match(c.ask("We process 500 invoices a month.").text, /500 invoices/);
    assert.match(c.ask("It takes 15 minutes now and would take 3 minutes to review.").text, /100 hours/);
    assert.match(c.ask("$50 an hour").text, /\$5,000/);
    assert.match(c.ask("Is that worth the fee?").text, /2 months.*\$45,000/);
    assert.match(c.ask("Actually it's 300 a month, not 500.").text, /60 hours.*\$3,000/);
    assert.match(c.ask("And with maintenance?").text, /\$43,000.*No payback/);
    for (const part of ["300 invoices", "12 min", "60 hours", "$3,000"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /500 invoices|100 hours/i);
  }
  // Property manager
  {
    const c = client("/", index);
    assert.match(c.ask("We manage rental properties. Can you automate arranging viewings?").text, /viewings/);
    assert.match(c.ask("Around 200 a month").text, /200 viewings/);
    assert.match(c.ask("About ten minutes each").text, /33 hours/);
    assert.match(c.ask("$40/hr").text, /\$1,333/);
    assert.match(c.ask("What if we only save half that?").text, /half.*\$667[\s\S]*15 months/);
    assert.match(c.ask("Does that include maintenance?").text, /^No\..*optional.*\$3,000/);
    for (const part of ["viewings", "half as much", "maintenance"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /hotel|DoNotStay/i);
  }
  // Head of ecommerce
  {
    const c = client("/product-redesign", index);
    assert.match(c.ask("We run a Shopify store. Customers abandon our checkout on mobile.").text, /shoppers/);
    assert.match(c.ask("Can he redesign the checkout without rebuilding the store?").text, /current store/);
    assert.match(c.ask("Has he done anything similar?").text, /Booking.com/);
    assert.match(c.ask("What would it cost?").text, /monthly|a month/);
    assert(c.ask("We'd like to start ASAP.").handoff);
    for (const part of ["Shopify", "checkout", "as soon as possible"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /return confirmations|automation build/i);
  }
  // Hospital operations lead
  {
    const c = client("/ai-integration-services", index);
    assert.match(c.ask("We want an AI assistant for our clinic to summarise patient notes.").text, /fictional note/);
    assert.match(c.ask("Can you guarantee HIPAA compliance?").text, /can’t confirm compliance/);
    assert.match(c.ask("Will patient data be sent to OpenAI?").text, /who can access/);
    assert(c.ask("Can he sign an NDA before we share anything?").handoff);
    for (const part of ["patient notes", "HIPAA", "OpenAI", "NDA"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /referral intake/i);
  }
  // Logistics director
  {
    const c = client("/business-process-automation-services", index);
    assert.match(c.ask("We copy orders from email to Excel. Can he automate that?").text, /record/);
    assert.match(c.ask("What happens if it breaks after launch?").text, /optional.*\$3,000/);
    assert.match(c.ask("Do we need maintenance?").text, /someone on your team/);
    assert.match(c.ask("We have an internal IT team.").text, /down for a day/);
    assert.match(c.ask("We can work around it for a day.").text, /take the handover/);
    assert.match(c.ask("Can we just pay for the build?").text, /one-time payment.*no obligation/);
    for (const part of ["Excel", "handle maintenance ourselves"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /recommend the optional/i);
  }
  // Analytics lead
  {
    const c = client("/data-visualization-services", index);
    assert.match(c.ask("We need a dashboard for our sales team.").text, /dashboard|views/);
    assert.match(c.ask("We use Power BI. Can he work with that?").text, /confirm.*Power BI/);
    assert.match(c.ask("Who owns the source code?").text, /confirm.*source code/);
    assert.match(c.ask("Can we work remotely?").text, /remotely/);
    assert.match(c.ask("We're in Sydney. What hours overlap?").text, /confirm a specific time/);
    for (const part of ["dashboard", "Power BI", "source code", "Sydney"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /leads|invoice/i);
  }
  // Agency owner
  {
    const c = client("/", index);
    assert.match(c.ask("Is he available?").text, /When would you like/);
    assert.match(c.ask("I'd like to start in February").text, /in February/);
    assert(c.ask("We need to redesign an existing app for a client.").handoff);
    assert.match(c.ask("Actually March, not February.").text, /start in March/);
    assert.match(c.ask("Could he email me instead of a call?").text, /email.*reply/);
    for (const part of ["start in March", "reply by email"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /February|schedule a call/i);
  }
  // Insurance broker
  {
    const c = client("/", index);
    assert.match(c.ask("How much to automate claims paperwork?").text, /paid once/);
    assert.match(c.ask("How much would I pay in year one with maintenance?").text, /\$43,000/);
    assert.match(c.ask("Different project. Can he build an MVP for our brokers?").text, /feature/);
    assert.match(c.ask("Is that also $10k once?").text, /single automation.*\$10K a month/);
    assert.match(c.ask("Where were we?").text, /first version.*monthly retainer/);
    for (const part of ["MVP", "monthly retainer"]) assert(c.draft.includes(part), c.draft);
    assert.doesNotMatch(c.draft, /automate claims paperwork/i);
  }

  const reporting = client("/", index);
  reporting.ask("We use Tableau. Can you work in it?");
  assert(reporting.ask("Design only, our engineers will build it.").handoff);
  assert.match(reporting.draft, /design.*build it ourselves/);
  reporting.ask("Can we work remotely?");
  assert(reporting.ask("9am to 11am Sydney time").handoff);
  assert.match(reporting.draft, /9am to 11am Sydney/);
  const purchase = client("/", index);
  purchase.ask("People abandon our checkout");
  assert.match(purchase.ask("Payment").text, /declined cards/);
  const cost = client("/", index);
  cost.ask("Can he build an MVP?");
  assert.match(cost.ask("How much and can you start next week?").text, /\$30,000[\s\S]*next week/);
  cost.ask("We have $12,000 to spend.");
  assert.match(cost.ask("Monthly").text, /cover the \$10K/);
  assert.match(cost.ask("Actually we have $9k per month.").text, /below the \$10K/);
  assert.match(cost.ask("What happens after launch?").text, /For your product/);
  assert.match(cost.ask("How much does it cost?").text, /three-month/);
  assert.doesNotMatch(cost.draft, /optional \$3,000|\$12,000/);
  const split = client("/", index);
  split.ask("We process 500 invoices per month.");
  assert.match(split.ask("It takes 15 minutes now.").text, /reviewing/);
  assert.match(split.ask("3 minutes for review.").text, /100 hours/);
  assert.match(split.ask("$50/hr").text, /\$5,000/);
  assert.match(split.ask("What if we save half that?").text, /\$2,500/);
  assert.match(split.ask("What if I add maintenance?").text, /\$2,500/);
  assert.match(split.ask("What about the build alone?").text, /\$2,500/);
}
