// Product work uses the retainer. A single automation has its own fixed price.
export const HIRE_LABEL = "Hire";
export const PRICE = "$10K";
export const PRICE_USD = 10000;
export const DAYS = "three days a week";
export const MINIMUM = "three-month minimum";
export const REFUND_PERCENT = 80;
export const REFUND = REFUND_PERCENT + "%";

export const BUILD_USD = 10_000;
export const MAINTENANCE_USD = 3_000;
export const BUILD_PRICE = "$" + BUILD_USD.toLocaleString("en-US");
export const MAINTENANCE_PRICE = "$" + MAINTENANCE_USD.toLocaleString("en-US");
export const automationOffer = {
  "@type": "Offer",
  name: "One workflow",
  description: "A one-time fee to build and hand over one automation in a month.",
  price: BUILD_USD,
  priceCurrency: "USD",
  addOn: {
    "@type": "Offer",
    name: "Optional maintenance after launch",
    description: "Up to two days of monitoring, fixes and support per month. Cancel any time.",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      priceCurrency: "USD",
      price: MAINTENANCE_USD,
      unitText: "month",
    },
  },
};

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

/** Questions about the product retainer. */
export const offerFaqs = [
  {
    question: "Who pays for the AI tools?",
    answer:
      "I pay for the AI tools I work with, Claude Max and ChatGPT Pro. AI that runs inside your product, such as model API usage, runs on your accounts and is billed to you.",
  },
  {
    question: "Can you take on a one-off project?",
    answer:
      "I can build a single automation in a month for " + BUILD_PRICE + " USD. The product retainer starts at three months and can cover one project or several.",
  },
  {
    question: "What does it cost?",
    answer: `${PRICE} USD a month for ${DAYS}, with a ${MINIMUM}. The first week is a trial: if it isn't working for you, I refund ${REFUND} of the first month.`,
  },
];
