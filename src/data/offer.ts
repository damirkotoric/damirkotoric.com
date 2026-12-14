// The one offer every service page sells: a monthly retainer.
export const PRICE = "$10K";
export const PRICE_USD = 10000;
export const DAYS = "three days a week";
export const MINIMUM = "three-month minimum";
export const REFUND = "80%";

export const TRIAL_TERMS = `If it isn't a fit after the first week, tell me and I send back ${REFUND} of that month the same day.`;
export const RETAINER_TERMS =
  "After three months it runs month to month, and either of us can end it with 30 days' notice.";

/** The price as schema.org structured data, for a Service's `offers`. */
export const offerSchema = {
  "@type": "Offer",
  priceCurrency: "USD",
  priceSpecification: {
    "@type": "UnitPriceSpecification",
    priceCurrency: "USD",
    price: PRICE_USD,
    unitText: "month",
  },
};

/** Questions about the retainer itself, the same on every service page. Cost goes last: the pages already show the price. */
export const offerFaqs = [
  {
    question: "Who pays for the AI tools?",
    answer:
      "I pay for the AI tools I work with, Claude Max and ChatGPT Pro. AI that runs inside your product, such as model API usage, runs on your accounts and is billed to you.",
  },
  {
    question: "Can you take on a one-off project?",
    answer:
      "Three months is the smallest engagement I take. What I work on in that time is up to you, one project or several.",
  },
  {
    question: "What does it cost?",
    answer: `${PRICE} USD a month for ${DAYS}, with a ${MINIMUM}. The first week is a trial: if it isn't working for you, I refund ${REFUND} of the first month.`,
  },
];
