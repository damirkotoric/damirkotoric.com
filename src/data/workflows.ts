// Illustrative workloads, not client results. "After" averages staff time
// across all cases, including exceptions. A task that disappears takes zero.
// Private hourly staff costs use May 2025 US occupational medians as a starting
// point, with the Sept 2026 BLS compensation-to-wage ratio for 1–49 workers.
// https://www.bls.gov/oes/tables.htm and https://www.bls.gov/news.release/ecec.t06.htm
// The municipal example uses state/local office support costs from ECEC table 3.
// Round these sample rates to the nearest $5 before calculating savings.
export type Workflow = {
  id: string;
  industry: string;
  task: string;
  title: string;
  action: string;
  unit: string;
  volume: number;
  before: number;
  after: number;
  rate: number;
  film?: boolean;
  review?: { percent: number; minutes: number; hoursPerPerson: number };
};

export const workdays = 20;
const days = 30;

export const freight: Workflow = {
  id: "freight", industry: "Logistics", task: "Freight orders",
  title: "Book the load once.",
  action: "A depot gets 40 orders a day. The 32 standard orders go straight into dispatch. Eight need a 15-minute check. That averages 3 minutes per order.",
  unit: "orders", volume: 40 * workdays, before: 18, after: 3, rate: 35,
};

const review = { percent: 5, minutes: 20, hoursPerPerson: 6 };

export const billing = {
  id: "logistics", industry: "Logistics", task: "Freight billing",
  title: "From 10 clerks to 1 coordinator.",
  action: "Each day, 10 clerks copy 360 delivery notes from dispatch into billing. With a direct link, 342 deliveries could go straight onto invoices. One coordinator checks the other 18 for missing signatures or rate changes.",
  unit: "deliveries", volume: 360 * workdays, before: 10, after: review.percent * review.minutes / 100,
  rate: 35, film: true, review,
} satisfies Workflow;

// Count people needed to clear an average day. Value only the hours worked,
// not whole salaries rounded up to cover a partial shift.
export function dailyStaffing(volume: number, before: number, after: number, hoursPerPerson: number) {
  const casesPerDay = volume / workdays;
  const people = (hours: number) => hours > 0 ? Math.max(1, Math.ceil(hours / hoursPerPerson - 1e-9)) : 0;
  const hoursBefore = casesPerDay * before / 60;
  const hoursAfter = casesPerDay * after / 60;
  return { hoursBefore, hoursAfter, peopleBefore: people(hoursBefore), peopleAfter: people(hoursAfter) };
}

export const invoice: Workflow = {
  id: "accounting", industry: "Accounting", task: "Invoice matching",
  title: "Pay for what arrived.",
  action: "Finance checks 60 bills a day against orders and delivery records. Match all three and flag short shipments or duplicate invoices. A person approves payment.",
  unit: "invoices", volume: 60 * workdays, before: 20, after: 6, rate: 35,
};

export const changes: Workflow = {
  id: "construction", industry: "Construction", task: "Change orders",
  title: "Get the extra work on the bill.",
  action: "A builder handles four changes a day across several sites. Match signed work tickets, crew hours and materials to the contract. The project manager checks the price before billing.",
  unit: "changes", volume: 4 * workdays, before: 60, after: 15, rate: 75,
  film: true,
};

export const dailyReports: Workflow = {
  id: "software", industry: "Software", task: "Daily bug reports",
  title: "Track bugs without the daily write-up.",
  action: "Four support leads each spend half an hour every morning copying bug updates into a report. Give managers a live view of the same tickets and scrap all four reports.",
  unit: "reports", volume: 4 * workdays, before: 30, after: 0, rate: 45,
};

export const industryExamples: Workflow[] = [
  billing,
  invoice,
  {
    id: "ecommerce", industry: "Ecommerce", task: "Return confirmations",
    title: "One scan, no typing.",
    action: "A shop already scans 50 returns a day. Connect the warehouse system to the online store so each scan updates the order and emails the customer.",
    unit: "confirmations", volume: 50 * days, before: 3, after: 0, rate: 30,
  },
  {
    id: "hospitality", industry: "Hospitality", task: "Group bookings",
    title: "From guest count to quote.",
    action: "A hotel gets two group enquiries a day. Check room availability, apply group rates and add catering to a draft quote. The events manager checks it before it goes out.",
    unit: "quotes", volume: 2 * days, before: 45, after: 10, rate: 40,
    film: true,
  },
  {
    id: "healthcare", industry: "Healthcare", task: "Referral intake",
    title: "Clear the fax tray.",
    action: "Three clinics sharing a fax line receive 40 referrals a day. Group the forms, flag missing reports and draft the intake record. Reception confirms the patient before filing.",
    unit: "referrals", volume: 40 * workdays, before: 16, after: 4, rate: 30,
  },
  dailyReports,
  changes,
  {
    id: "insurance", industry: "Insurance", task: "Claims paperwork",
    title: "Ask for missing evidence once.",
    action: "Two adjusters each open four claims a day. Check each file against the policy and draft a single request for missing photos and receipts. The adjuster approves it.",
    unit: "claims", volume: 2 * 4 * workdays, before: 20, after: 5, rate: 50,
  },
  {
    id: "legal", industry: "Legal services", task: "Lease deadlines",
    title: "Pull deadlines out of the fine print.",
    action: "A small law firm reviews 30 commercial leases a month. Find renewal dates and notice periods, show the clauses to a lawyer and schedule reminders once approved.",
    unit: "leases", volume: 30, before: 40, after: 10, rate: 105,
  },
  {
    id: "manufacturing", industry: "Manufacturing", task: "Batch traceability",
    title: "Ship the parts with the paperwork.",
    action: "At 20 shipments a day, inspectors spend hours matching PDFs to rows in an old inventory system. Pull each batch’s test results and supplier certificates into one file for sign-off.",
    unit: "shipments", volume: 20 * workdays, before: 30, after: 6, rate: 30,
    film: true,
  },
  {
    id: "government", industry: "Government", task: "Permit applications",
    title: "Catch missing plans before submission.",
    action: "A small council gets six applications a day. Check addresses, drawings and signatures as people apply. Staff can review the file without chasing attachments.",
    unit: "applications", volume: 6 * workdays, before: 20, after: 8, rate: 50,
  },
  {
    id: "mortgages", industry: "Mortgages", task: "Borrower documents",
    title: "Ask for the right documents once.",
    action: "Three brokers each handle 20 loan files a month. Match payslips and bank statements to each borrower and month. The broker checks the gaps before asking for anything else.",
    unit: "loan files", volume: 3 * 20, before: 45, after: 15, rate: 50,
  },
];

// The smaller order-entry example opens the page and the calculator.
export const workflows = [freight, ...industryExamples];

export const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
export const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function formatPeople(count: number) {
  return count === 1 ? "1 person" : number.format(count) + " people";
}

/** Round only for display. The value of staff time uses the entire duration. */
export function formatHours(hours: number) {
  if (!hours) return "0 hours";
  if (hours < 1) return "<1 hour";
  const rounded = Math.round(hours);
  return number.format(rounded) + (rounded === 1 ? " hour" : " hours");
}

export function monthlySaving(volume: number, minutes: number, rate: number) {
  const hours = volume * minutes / 60;
  return { hours, value: hours * rate };
}
