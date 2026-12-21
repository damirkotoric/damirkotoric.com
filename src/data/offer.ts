// Product work and automation builds are both billed by the month.
export const HIRE_LABEL = "Hire";
export const PRICE = "$10K";
export const PRICE_USD = 10000;
export const DAYS = "three days a week";
export const BILLING = "month to month";
export const NOTICE = "30 days’ notice";
export const REFUND_PERCENT = 80;
export const REFUND = REFUND_PERCENT + "%";

export const BUILD_USD = 10_000;
export const MAINTENANCE_USD = 3_000;
export const BUILD_PRICE = "$" + BUILD_USD.toLocaleString("en-US");
export const MAINTENANCE_PRICE = "$" + MAINTENANCE_USD.toLocaleString("en-US");
export const automationOffer = {
  "@type": "Offer",
  name: "Workflow automation",
  description: "Billed monthly during development. The total depends on how long the build takes.",
  priceSpecification: {
    "@type": "UnitPriceSpecification",
    priceCurrency: "USD",
    price: BUILD_USD,
    unitText: "month",
  },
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

function trialTerms(monthlyRate: number) {
  const amount = "$" + (monthlyRate * REFUND_PERCENT / 100).toLocaleString("en-US");
  return `If you stop after week one, I’ll refund ${REFUND} of your first month’s payment (${amount}). I’ll send it back the same day.`;
}

export const TRIAL_TERMS = trialTerms(PRICE_USD);
export const BUILD_TRIAL_TERMS = trialTerms(BUILD_USD);
export const RETAINER_TERMS =
  `After the trial, either side can end the retainer with ${NOTICE}. That can take you into the next billing cycle.`;

/** The price as schema.org structured data, for a Service's `offers`. */
export const offerSchema = {
  "@type": "Offer",
  description: `Three days each week, billed month to month. Stop after week one for an ${REFUND} refund. ${RETAINER_TERMS}`,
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
      "I bill by the month, even for a single workflow. Automation costs " + BUILD_PRICE + " USD per month. For product work, the retainer runs month to month. " + RETAINER_TERMS,
  },
  {
    question: "What does it cost?",
    answer: `${PRICE} USD a month for ${DAYS}, billed ${BILLING}. ${TRIAL_TERMS} ${RETAINER_TERMS}`,
  },
];
