import type { ReactNode } from "react";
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
import { SourceNote } from "@/components/source-note";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { products } from "@/data/showcase";
import { AvailabilityStatus } from "@/components/availability-status";
import { monthLabel } from "@/data/availability";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";
import { gutter, split } from "@/lib/layout";

const PATH = "/fractional-product-engineer";
const HEADLINE = "Fractional product engineer";
const PRICE = "$10K";
const PRICE_USD = 10000;
const DAYS = "three days a week";
const MINIMUM = "three-month minimum";
const REFUND = "80%";
const DESCRIPTION = `Fractional product engineer: a product designer who ships the code. I join your team ${DAYS}, design the product and build it in production code, with no handoff. ${PRICE} USD a month, ${MINIMUM}.`;

// "Product engineer" is the title on the home page, so the page keeps it. The
// phrase people search for, "fractional product designer" (Ahrefs, Dec 2026),
// is carried by the title tag's second half, the description and the questions.
const title = `${HEADLINE}: design and code, no handoff • ${FULL_NAME}`;

export const metadata: Metadata = pageMetadata({
  title,
  description: DESCRIPTION,
  path: PATH,
});

// The argument: design and code in one head, so nothing is lost between them.
const strengths: { heading: string; body: ReactNode }[] = [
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
    body: "AI tools pad a screen with filler. I cut whatever doesn't help the person using it.",
  },
  {
    heading: "AI features included",
    // The year is backed by the case study it links to.
    body: (
      <>
        I was designing text-to-image tools at{" "}
        <Link href="/portfolio/creative-ai" className="underline transition-colors hover:text-foreground">
          creative.ai
        </Link>{" "}
        in 2016, before the AI era. Today I build with Claude Code every day.
      </>
    ),
  },
];

// The alternative is two hires. The $29K is US median pay (May 2025) of
// $104,000 for a digital interface designer and $135,980 for a software
// developer, each divided by 68.5%, the share of a full-time employee's cost
// that is wages (June 2026): $12.7K and $16.5K a month.
const comparison = [
  {
    label: "Monthly cost",
    hires: "$29K in pay and benefits",
    me: `${PRICE}, fixed`,
  },
  {
    label: "What you get",
    hires: "A designer and a developer, five days a week",
    me: `Design and code from one person, ${DAYS}`,
  },
  {
    label: "Handoff",
    hires: "Between two people, on every feature",
    me: "None",
  },
  {
    label: "Benefits and payroll tax",
    hires: "Yours to pay",
    me: "None. I invoice once a month",
  },
  {
    label: "Laptop and software",
    hires: "Yours to buy",
    me: "Mine",
  },
  {
    label: "AI tools",
    hires: "Yours to pay for, per person",
    me: "Mine: Claude Max and ChatGPT Pro",
  },
  {
    label: "Trying it out",
    hires: "A hiring process, then a probation period",
    me: `A trial week, with ${REFUND} back if it isn't a fit`,
  },
  {
    label: "Ending it",
    hires: "Notice, severance and local employment law",
    me: "30 days' notice after the first three months",
  },
];

const sources = [
  {
    label: "US Bureau of Labor Statistics, median pay for digital interface designers, May 2025",
    href: "https://www.bls.gov/ooh/computer-and-information-technology/web-developers.htm",
  },
  {
    label: "US Bureau of Labor Statistics, median pay for software developers, May 2025",
    href: "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm",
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

// Each answer opens with the fact itself, so it can be quoted without the rest.
const faqs = [
  {
    question: "What is a fractional product engineer?",
    answer:
      "One senior person who designs the product and builds it, working inside your team part-time on a monthly retainer instead of full-time or per project.",
  },
  {
    question: "How is that different from a fractional product designer?",
    answer:
      "A fractional product designer designs the product and hands it to your developers. I design it and write the production code too, so what I design is what ships.",
  },
  {
    question: "Do you write production code?",
    answer:
      "Yes. I design in code and build in your codebase, front end and back end: web, iOS and Android. There's no handoff to a second person, so the design and the code never drift apart.",
  },
  {
    question: "Who pays for the AI tools?",
    answer:
      "I pay for the AI tools I work with, Claude Max and ChatGPT Pro. AI that runs inside your product, such as model API usage, runs on your accounts and is billed to you.",
  },
  {
    question: "How does the trial week work?",
    answer: `You pay the first month up front and we start on real work. If it isn't a fit after the first week, tell me and I send back ${REFUND} of that month the same day.`,
  },
  {
    question: "What happens after three months?",
    answer:
      "It runs month to month. Either of us can end it with 30 days' notice.",
  },
  {
    question: "Can you take on a one-off project?",
    answer:
      "Three months is the smallest engagement I take. What I work on in that time is up to you, one project or several.",
  },
  // Last on purpose: the price already fills the cost section above.
  {
    question: "What does a fractional product engineer cost?",
    answer: `${PRICE} USD a month for ${DAYS}, with a ${MINIMUM}. The first week is a trial: if it isn't working for you, I refund ${REFUND} of the first month.`,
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

export default function FractionalProductEngineerPage() {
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
              <AvailabilityStatus
                builtIn={monthLabel(new Date())}
                className="mt-6 text-sm text-muted-foreground"
              />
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
                Design and code usually sit with at least two people, and
                detail gets lost every time work passes between them. With me
                it stays in one head.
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
            <div className="h-36 sm:h-52 lg:h-64">
              <TextHoverEffect text={PRICE} />
            </div>
            <p className="max-w-[440px] leading-relaxed text-pretty">
              <InlineHighlight delay={2200} isView>
                <span className="font-semibold">
                  A month, for three fixed days a week.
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
                  A product designer and a software developer on staff cost
                  about $29K a month in the US at median pay, once benefits
                  are counted. That&apos;s before recruiting and equity. You
                  get both skills in one person for about a third.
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
                  Three-month minimum
                </h3>
                <p className="leading-relaxed text-pretty">
                  After that it runs month to month, and either of us can end
                  it with 30 days&apos; notice.
                </p>
              </div>
            </div>

            <figure className="self-center">
              <Table className="text-sm sm:text-base">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="h-auto w-[26%] px-0 pb-3" />
                    <TableHead className="h-auto px-0 pr-4 pb-3 font-semibold whitespace-normal text-muted-foreground">
                      Two hires on staff
                    </TableHead>
                    <TableHead className="h-auto px-0 pb-3 font-semibold whitespace-normal">
                      Me, on retainer
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparison.map((row) => (
                    <TableRow key={row.label} className="hover:bg-transparent">
                      <TableHead scope="row" className="h-auto px-0 py-4 pr-4 align-top font-semibold whitespace-normal">
                        {row.label}
                      </TableHead>
                      <TableCell className="px-0 py-4 pr-4 align-top whitespace-normal text-muted-foreground">
                        {row.hires}
                      </TableCell>
                      <TableCell className="px-0 py-4 align-top font-medium whitespace-normal">
                        {row.me}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <figcaption className="mt-8 max-w-[560px] text-xs leading-relaxed text-muted-foreground">
                <SourceNote
                  sources={sources}
                  note="The $29K is two full-time salaries of $104,000 and $135,980 a year, plus benefits at 31.5% of total pay. All figures in USD."
                />
              </figcaption>
            </figure>
          </div>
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
          <p className="mt-12 max-w-[640px] text-lg leading-relaxed text-pretty">
            I&apos;m currently on retainer with a European travel company,
            building its website, iOS app and Android app.
          </p>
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
