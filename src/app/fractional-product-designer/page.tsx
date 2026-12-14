import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/breadcrumb";
import { pageMetadata } from "@/lib/page-metadata";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/footer";
import { Testimonial } from "@/components/testimonial";
import { getTestimonialByName } from "@/data/testimonials";
import { HeroContent, AnimateIn } from "@/components/hero-content";
import { HeroShowreel } from "@/components/hero-showreel";
import { TextHoverEffect } from "@/components/ui/text-hover-effect";
import { InlineHighlight } from "@/components/ui/highlighter";
import { PortfolioShowcase } from "@/components/portfolio-showcase";
import { ContactFormTrigger } from "@/components/contact-form/contact-form-trigger";
import { CtaSection } from "@/components/cta-section";
import { CostBars } from "@/components/cost-bars";
import { ProcessSteps } from "@/components/process-steps";
import { products } from "@/data/showcase";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";
import { gutter, split } from "@/lib/layout";

const PATH = "/fractional-product-designer";
const HEADLINE = "Fractional product designer who ships the code";
const PRICE = "$10K";
const PRICE_USD = 10000;
const DAYS = "two days a week";
const MINIMUM = "three-month minimum";
const REFUND = "80%";
const DESCRIPTION = `Fractional product designer and design engineer. I join your team ${DAYS}, design the product and build it in production code, with no handoff. ${PRICE} USD a month, ${MINIMUM}.`;

// The title tag carries the search term: "fractional product designer" is the
// phrase buyers of a design retainer search for (Ahrefs, Dec 2026).
const title = `${HEADLINE} • ${FULL_NAME}`;

export const metadata: Metadata = pageMetadata({
  title,
  description: DESCRIPTION,
  path: PATH,
});

// The argument: design and code in one head, so nothing is lost between them.
const strengths = [
  {
    heading: "Designed in code",
    body: "You review working screens in your browser and on your phone.",
  },
  {
    heading: "Built into your product",
    body: "I work in your codebase, with your stack and your design system.",
  },
  {
    heading: "Web, iOS and Android",
    body: "One design system across all three.",
  },
  {
    heading: "No AI slop",
    body: "If something on the screen doesn't help the person using it, it goes.",
  },
  {
    heading: "AI features included",
    body: "I've designed AI products since 2016 and build with Claude Code every day.",
  },
];

// The alternative is two hires. US median pay (May 2025) of $104,000 for a
// digital interface designer and $92,650 for a web developer, each divided by
// 68.5%, the share of a full-time employee's cost that is wages (June 2026):
// $12.7K and $11.3K a month. Bar widths are a share of the $23.9K total.
const costRows = [
  {
    label: "A product designer and a front-end developer on staff",
    total: "$24K a month",
    bars: [
      { width: "52.9%", label: "Designer $12.7K", className: "bg-foreground text-background" },
      { width: "47.1%", label: "Developer $11.3K", className: "bg-muted-foreground text-background" },
    ],
  },
  {
    label: `Me, ${DAYS}, design and code`,
    total: `${PRICE} a month`,
    mine: true,
    bars: [
      { width: "41.8%", label: "Design and build", className: "bg-highlight text-highlight-foreground" },
    ],
  },
];

const sources = [
  {
    label: "US Bureau of Labor Statistics, median pay for digital interface designers and web developers, May 2025",
    href: "https://www.bls.gov/ooh/computer-and-information-technology/web-developers.htm",
  },
  {
    label: "US Bureau of Labor Statistics, employer costs for employee compensation, June 2026",
    href: "https://www.bls.gov/news.release/ecec.nr0.htm",
  },
];

const outcomes = [
  {
    number: "€35M",
    label: "annual conversion boost at",
    name: "Booking.com",
    href: "/portfolio/booking-com",
  },
  {
    number: "70%",
    label: "stake bought by AFG after my redesign of",
    name: "BrokerEngine",
    href: "/portfolio/brokerengine",
  },
  {
    number: "$2M",
    label: "seed round raised on an MVP I designed for",
    name: "Nametag",
    href: "/portfolio/nametag",
  },
];

const steps = [
  {
    name: "Trial week",
    price: `${REFUND} refund`,
    duration: "Week one",
    body: `We start on real work in your product. You pay the first month up front, and if it isn't working for you after the first week, I refund ${REFUND} of it.`,
  },
  {
    name: "The retainer",
    price: `${PRICE} a month`,
    duration: "Three-month minimum",
    body: "Two fixed days a week that are only yours. I design and build in your codebase and you see working software every week. After three months it runs month to month, with 30 days' notice either way.",
  },
];

// Each answer opens with the fact itself, so it can be quoted without the rest.
const faqs = [
  {
    question: "What does a fractional product designer cost?",
    answer: `${PRICE} USD a month for ${DAYS}, with a ${MINIMUM}. The first week is a trial: if it isn't working for you, I refund ${REFUND} of the first month.`,
  },
  {
    question: "What is a fractional product designer?",
    answer:
      "A senior designer who works inside your team part-time on a monthly retainer, instead of full-time or per project. I also write the production code, so what I design is what ships.",
  },
  {
    question: "Do you write production code?",
    answer:
      "Yes. I design in code and build in your codebase: web, iOS and Android. There's no handoff to a second person, so the design and the code never drift apart.",
  },
  {
    question: "How does the trial week work?",
    answer: `You pay the first month up front and we start on real work. If it isn't a fit after the first week, tell me and I refund ${REFUND} of that month.`,
  },
  {
    question: "How do you work with more than one client?",
    answer:
      "Each client gets fixed days that are only theirs, and I work with two clients at most. I'm currently on retainer with a European travel company, so one slot is open.",
  },
  {
    question: "What happens after three months?",
    answer:
      "It runs month to month. Either of us can end it with 30 days' notice.",
  },
  {
    question: "Can you take on a one-off project?",
    answer:
      "Three months is the smallest engagement I take. If the work is smaller than that, I'm not the right fit for it.",
  },
];

const testimonialNames = ["Chris Thelwell", "John Corlett", "Patrick O'Flaherty"];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${SITE_URL}${PATH}#service`,
      name: HEADLINE,
      serviceType: "Fractional product design and design engineering",
      alternateName: ["Fractional product designer", "Fractional design engineer"],
      description: DESCRIPTION,
      url: `${SITE_URL}${PATH}`,
      provider: { "@id": PERSON_ID },
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          priceCurrency: "USD",
          price: PRICE_USD,
          unitText: "month",
        },
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

const sectionLabel =
  "mb-8 text-xs font-semibold uppercase tracking-widest text-muted-foreground";

export default function FractionalProductDesignerPage() {
  const pageTestimonials = testimonialNames
    .map((name) => getTestimonialByName(name))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main>
        {/* Hero: the offer on the left, the work on the right */}
        <section className={`${gutter} grid min-h-[88vh] grid-cols-1 items-center gap-12 py-16 ${split} lg:py-24`}>
          <div className="max-w-[600px]">
            <HeroContent>
              <Breadcrumb className="mb-6" />
              <h1 className="mb-5 text-5xl font-bold leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-[72px]">
                {HEADLINE}
              </h1>
              <p className="mb-8 max-w-[520px] text-lg leading-relaxed text-pretty">
                I join your team {DAYS}, design the product and build it in
                production code. Web, iOS and Android. One person, so
                there&apos;s no handoff.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <ContactFormTrigger className="w-full sm:w-auto" />
                <AnimateIn delay={0.3}>
                  <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                    <Link href="#cost">What it costs</Link>
                  </Button>
                </AnimateIn>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                One slot open. I work with two clients at most.
              </p>
            </HeroContent>
          </div>

          <HeroShowreel delay={0.5} />
        </section>

        {/* The argument */}
        <section id="no-handoff" className={`${gutter} scroll-mt-12 bg-muted py-16 lg:py-24`}>
          <h2 className={sectionLabel}>Why one person</h2>
          <div className={`grid grid-cols-1 items-start gap-y-10 ${split}`}>
            <div className="max-w-[560px]">
              <p className="font-display text-3xl font-bold leading-[1.05] tracking-tight text-balance sm:text-4xl lg:text-5xl">
                No handoff.
              </p>
              <p className="mt-3 text-lg leading-relaxed text-pretty">
                Design and code usually sit with two people, and detail gets
                lost every time work passes between them. With me it stays in
                one head.
              </p>
            </div>
            <div className="flex max-w-[560px] flex-col gap-8">
              {strengths.map((item) => (
                <div key={item.heading}>
                  <h3 className="mb-1 text-xl font-bold tracking-tight">{item.heading}</h3>
                  <p className="leading-relaxed text-pretty text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What it costs: one price, against the two hires it replaces */}
        <section id="cost" className={`${gutter} scroll-mt-12 py-16 lg:py-24`}>
          <h2 className={sectionLabel}>What it costs</h2>
          <div className="mb-12 max-w-[640px] lg:mb-16">
            <p className="text-lg font-semibold text-muted-foreground sm:text-xl">
              One price
            </p>
            <div className="h-36 sm:h-52 lg:h-64">
              <TextHoverEffect text={PRICE} />
            </div>
            <p className="max-w-[440px] leading-relaxed text-pretty">
              <InlineHighlight delay={2200} isView>
                <span className="font-semibold">
                  A month, for two fixed days a week.
                </span>
              </InlineHighlight>{" "}
              Three-month minimum, then month to month. Fixed price in USD.
            </p>
          </div>
          <div className={`grid grid-cols-1 gap-16 ${split}`}>
            <div className="flex max-w-[520px] flex-col gap-8">
              <div>
                <h3 className="mb-2 text-2xl font-bold leading-[1.1] tracking-tight lg:text-3xl">
                  You&apos;d otherwise hire two people
                </h3>
                <p className="leading-relaxed text-pretty">
                  A product designer and a front-end developer on staff cost
                  about $24K a month in the US at median pay, once benefits
                  are counted. That&apos;s before recruiting and equity. You
                  get both skills in one person for less than half.
                </p>
              </div>
              <div>
                <h3 className="mb-2 text-2xl font-bold leading-[1.1] tracking-tight lg:text-3xl">
                  Try a week first
                </h3>
                <p className="leading-relaxed text-pretty">
                  You pay the first month up front. If it isn&apos;t working
                  for you after the first week, tell me and I refund {REFUND}.
                </p>
              </div>
              <div>
                <h3 className="mb-2 text-2xl font-bold leading-[1.1] tracking-tight lg:text-3xl">
                  Three months, then month to month
                </h3>
                <p className="leading-relaxed text-pretty">
                  The minimum term is three months. After that either of us
                  can end it with 30 days&apos; notice.
                </p>
              </div>
            </div>

            <CostBars
              rows={costRows}
              sources={sources}
              note="Two full-time salaries of $104,000 and $92,650 a year, plus benefits at 31.5% of total pay, against two days a week of one person. All figures in USD."
              className="self-center"
            />
          </div>
        </section>

        {/* How it runs */}
        <section className={`${gutter} pb-16 lg:pb-24`}>
          <h2 className={sectionLabel}>How it runs</h2>
          <ProcessSteps
            steps={steps}
            notes={[
              "I'm currently on retainer with a European travel company, building its website, iOS app and Android app. One slot is open.",
            ]}
          />
        </section>

        {/* Proof */}
        <section className={`${gutter} pb-16 lg:pb-24`}>
          <h2 className={sectionLabel}>Track record</h2>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
            {outcomes.map((outcome) => (
              <div key={outcome.number}>
                <div className="h-24 sm:h-28">
                  <TextHoverEffect text={outcome.number} />
                </div>
                <div className="text-base text-muted-foreground">
                  {outcome.label}{" "}
                  <Link href={outcome.href} className="underline transition-colors hover:text-foreground">
                    {outcome.name}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* My own products */}
        <PortfolioShowcase
          title="Products I designed and built"
          items={products}
          isPersonalProject
          layout="grid"
          className="pb-16 lg:pb-24"
        />

        {/* Testimonials */}
        <section className={`${gutter} pb-16 lg:pb-24`}>
          <h2 className={sectionLabel}>What people say</h2>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {pageTestimonials.map((t, i) => (
              <Testimonial
                key={t.name}
                quote={t.summary}
                highlight={t.highlight}
                highlightDelay={i * 500}
                name={t.name}
                title={t.title}
                image={t.image}
                linkedIn={t.linkedIn}
              />
            ))}
          </div>
        </section>

        {/* Questions */}
        <section className={`${gutter} pb-16 lg:pb-24`}>
          <div className={`grid grid-cols-1 ${split}`}>
            <h2 className={sectionLabel}>Questions</h2>
            <dl className="grid grid-cols-1 gap-y-8">
              {faqs.map((faq) => (
                <div key={faq.question} className="max-w-[640px]">
                  <dt className="mb-1 text-xl font-bold tracking-tight">{faq.question}</dt>
                  <dd className="leading-relaxed text-pretty text-muted-foreground">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <CtaSection />

      <Footer />
    </div>
  );
}
