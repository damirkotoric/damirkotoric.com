import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { Breadcrumb } from "@/components/breadcrumb";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/footer";
import { Testimonial } from "@/components/testimonial";
import { getTestimonialByName } from "@/data/testimonials";
import { HeroContent, AnimateIn } from "@/components/hero-content";
import { DeviceSilhouettes } from "./device-silhouettes";
import { LogoMark, logos } from "@/components/logo-mark";
import { TextHoverEffect } from "@/components/ui/text-hover-effect";
import { InlineHighlight } from "@/components/ui/highlighter";
import { PortfolioShowcase } from "@/components/portfolio-showcase";
import { ContactFormTrigger } from "@/components/contact-form/contact-form-trigger";
import { CtaSection } from "@/components/cta-section";
import { SourceNote } from "@/components/source-note";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ProcessSteps } from "@/components/process-steps";
import { products } from "@/data/showcase";
import { ProcessMontage } from "./process-montage";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";
import { DAYS, MINIMUM, PRICE, REFUND, RETAINER_TERMS, TRIAL_TERMS, offerFaqs, offerSchema } from "@/data/offer";
import { gutter, split } from "@/lib/layout";

const PATH = "/mvp-development";
// The search term stays in the tab title and structured data; the page itself
// leads with what the founder gets.
const HEADLINE = "AI MVP development services for funded startups";
const H1 = "Your AI MVP, in front of real users";
const DESCRIPTION = `MVP development services for funded startups. I design and build AI-powered MVPs: web, iOS and Android. ${PRICE} USD a month, ${DAYS}, ${MINIMUM}.`;

const title = `${HEADLINE} • ${FULL_NAME}`;

export const metadata: Metadata = pageMetadata({
  title,
  description: DESCRIPTION,
  path: PATH,
});

// The two ways to get the same skills without me. Staff: US median pay
// (May 2025) of $104,000 for a digital interface designer and $135,980 for a
// software developer, each divided by 68.5%, the share of an employee's cost
// that is wages (June 2026): $12.7K plus $16.5K a month. Freelance: 104 hours
// a month each at $72 and $100 an hour, $7.5K plus $10.4K.
const options = [
  { key: "staff", heading: "Two hires on staff", short: "On staff" },
  { key: "freelance", heading: "Two freelancers", short: "Freelance" },
  { key: "me", heading: "Me, on retainer", short: "Me" },
] as const;

const comparison = [
  {
    label: "Monthly cost",
    staff: "About $29K, five days a week",
    freelance: "About $18K, three days a week",
    me: `${PRICE}, ${DAYS}`,
  },
  { label: "People to manage", staff: "Two", freelance: "Two", me: "One" },
  {
    label: "Handoff from design to code",
    staff: "On every feature",
    freelance: "On every feature",
    me: "None. One person does both",
  },
  {
    label: "Finding them",
    staff: "A hiring round for each role",
    freelance: "Finding and vetting two people",
    me: "One call",
  },
  {
    label: "Benefits and payroll tax",
    staff: "Yours to pay. Benefits are 31.5% of what a US employee costs",
    freelance: "None. They invoice you",
    me: "None. I invoice you",
  },
  {
    label: "Admin each month",
    staff: "Payroll, tax filings and pension contributions",
    freelance: "Two invoices",
    me: "One invoice",
  },
  { label: "Laptop and software", staff: "Yours to buy", freelance: "Theirs", me: "Mine" },
  {
    label: "AI tools",
    staff: "Yours to pay for, per seat",
    freelance: "Depends on each freelancer",
    me: "I pay for Claude Max and ChatGPT Pro",
  },
  {
    label: "Trying it out",
    staff: "A probation period, with you already the employer",
    freelance: "Depends on each freelancer",
    me: `A trial week, with ${REFUND} back if it isn't a fit`,
  },
  {
    label: "Minimum commitment",
    staff: "An open-ended contract",
    freelance: "Depends on each freelancer",
    me: "Three months, then month to month",
  },
  {
    label: "Notice to end it",
    staff: "Set by local law. In Germany it grows with tenure, up to seven months",
    freelance: "Their contract terms",
    me: "30 days, after the first three months",
  },
  {
    label: "Letting someone go",
    staff: "In the Netherlands, without the employee's consent, you need approval from UWV or a court, and you owe a transition payment",
    freelance: "End the contract",
    me: "No reason needed",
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
  {
    label: "YunoJuno 2026 rates report, senior software engineer at $100 an hour",
    href: "https://www.yunojuno.com/freelancer-rates-report/software-engineering-contractor-rates",
  },
  {
    label: "YunoJuno 2026 rates report, product designer at $72 an hour",
    href: "https://www.yunojuno.com/freelance-rates/design",
  },
  {
    label: "HatchWorks, rebuilds at $5K to $30K",
    href: "https://hatchworks.com/blog/gendd/cost-of-vibe-coding/",
  },
  {
    label: "Vibe Code Rescue, fixed-price rebuilds at $15K to $50K",
    href: "https://justinmckelvey.com/vibe-code-rescue",
  },
  {
    label: "Eurofound, German notice periods",
    href: "https://apps.eurofound.europa.eu/legislationdb/notice-period-to-employees/germany",
  },
  {
    label: "Business.gov.nl, Dutch dismissal procedures",
    href: "https://business.gov.nl/regulations/dismissal-procedures/",
  },
];

const outcomes = [
  { number: "€35M", label: "annual conversion boost at", name: "Booking.com", href: "/portfolio/booking-com" },
  { number: "$2M", label: "seed round raised on an MVP I designed for", name: "Nametag", href: "/portfolio/nametag" },
  { number: "14K", label: "signups in the first year of", name: "Resell Calendar", href: "/portfolio/resell-calendar" },
  { number: "70%", label: "stake bought by AFG after my redesign of", name: "BrokerEngine", href: "/portfolio/brokerengine" },
];

const steps = [
  {
    name: "Trial week",
    price: `${REFUND} refund`,
    duration: "Week one",
    body: `You pay the first month up front and we start on real work. We pin down what the first version has to do and cut the rest, and I prototype the core flow in code. ${TRIAL_TERMS}`,
  },
  {
    name: "The retainer",
    price: `${PRICE} a month`,
    duration: "Three days a week, three-month minimum",
    body: `I design and build the product end to end. You see working software every week, not slides. ${RETAINER_TERMS}`,
  },
];

const faqs = [
  {
    question: "How long does an MVP take?",
    answer:
      "It depends on scope. I work on it three days a week and you see working software every week. The minimum term is three months.",
  },
  {
    question: "Do you build with AI?",
    answer:
      "Yes. I build with Claude Code every day. The design decisions, the architecture and the testing on real devices are mine.",
  },
  {
    question: "Why not build it myself with Claude?",
    answer:
      "Feel free. Build the proof of concept yourself and hand it over. I take it from there: polish down to the last detail, every edge case covered, and the backend and AI systems it needs to run.",
  },
  {
    question: "What if I don't know exactly what to build yet?",
    answer: `That's what the first week is for. We pin down what the first version has to do and I prototype the core flow in code. If it isn't a fit after that week, I refund ${REFUND} of the first month.`,
  },
  ...offerFaqs,
];

const testimonialNames = ["Bradley Zarich", "Craig Vaughan", "Patrick O'Flaherty"];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${SITE_URL}${PATH}#service`,
      name: HEADLINE,
      serviceType: "MVP development services",
      description: DESCRIPTION,
      url: `${SITE_URL}${PATH}`,
      provider: { "@id": PERSON_ID },
      offers: offerSchema,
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

export default function MvpDevelopmentPage() {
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
        {/* Hero: the offer on the left, how a project runs on the right */}
        <section className={`${gutter} grid min-h-[88vh] grid-cols-1 items-center gap-12 py-16 ${split} lg:py-24`}>
          <div className="max-w-[600px]">
            <HeroContent>
              <Breadcrumb className="mb-6" />
              <h1 className="mb-5 text-5xl font-bold leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-[72px]">
                {H1}
              </h1>
              <p className="mb-8 max-w-[520px] text-lg leading-relaxed text-pretty">
                I design and build your first version{" "}
                <span className="whitespace-nowrap">end to end</span>: web, iOS
                and Android. One person does both jobs, so nothing gets lost in a
                handoff.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <ContactFormTrigger className="w-full sm:w-auto" />
                <AnimateIn delay={0.3}>
                  <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                    <Link href="#why">What it costs</Link>
                  </Button>
                </AnimateIn>
              </div>
            </HeroContent>
          </div>

          <AnimateIn delay={0.6} fadeOnly className="lg:justify-self-end lg:w-full lg:max-w-[880px]">
            <ProcessMontage />
          </AnimateIn>
        </section>

        {/* What it costs: the cost comparison */}
        <section id="why" className={`${gutter} scroll-mt-12 bg-muted py-16 lg:py-24`}>
          <h2 className={sectionLabel}>What it costs</h2>
          <div className="mb-12 max-w-[640px] lg:mb-16">
            <div className="h-36 sm:h-52 lg:h-64">
              <TextHoverEffect text={PRICE} />
            </div>
            <p className="max-w-[440px] leading-relaxed text-pretty">
              <InlineHighlight delay={2200} isView>
                <span className="font-semibold">A month, for {DAYS}.</span>
              </InlineHighlight>{" "}
              Three-month minimum, in USD. The first week is a trial, with{" "}
              {REFUND} back if it isn&apos;t a fit.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
              <div>
                <h3 className="mb-2 text-2xl font-bold leading-[1.1] tracking-tight lg:text-3xl">
                  You would otherwise hire at least two people
                </h3>
                <p className="leading-relaxed text-pretty">
                  A product designer and a software developer on staff cost
                  about $29K a month at US median pay, benefits included. As
                  freelancers for three days a week, about $18K. You get both
                  skills in one person, so the design and the code never drift
                  apart.
                </p>
              </div>
              <div>
                <h3 className="mb-2 text-2xl font-bold leading-[1.1] tracking-tight lg:text-3xl">
                  The cheap build gets paid for twice
                </h3>
                <p className="leading-relaxed text-pretty">
                  A cheap <span className="whitespace-nowrap">AI-generated</span>{" "}
                  MVP looks fine in a demo. Then real users arrive. Fixing
                  these builds has become an industry: agencies now sell
                  rebuilds at published prices from $5K to $50K. Build it
                  properly the first time and you skip that bill.
                </p>
              </div>
              <div>
                <h3 className="mb-2 text-2xl font-bold leading-[1.1] tracking-tight lg:text-3xl">
                  You could build it yourself with Claude
                </h3>
                <p className="leading-relaxed text-pretty">
                  You could, and I build with Claude too. It gets you a demo.
                  It does not tell you which screens to cut, where users will
                  get stuck, or when the brief itself is the problem.{" "}
                  <Link
                    href="/ai-integration-services#hard-part"
                    className="underline transition-colors hover:text-muted-foreground"
                  >
                    That judgment
                  </Link>{" "}
                  is what you are paying for.
                </p>
              </div>
          </div>

          <figure className="mt-16 lg:mt-20">
            {/* Phones and tablets: one block per factor, so my answer is never scrolled out of view */}
            <dl className="divide-y divide-border border-y border-border lg:hidden">
              {comparison.map((row) => (
                <div key={row.label} className="py-4">
                  <dt className="mb-2 font-semibold">{row.label}</dt>
                  {options.map((option) => (
                    <dd
                      key={option.key}
                      className={option.key === "me" ? "font-medium" : "text-muted-foreground"}
                    >
                      <span className="font-semibold">{option.short}:</span> {row[option.key]}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
            <Table className="hidden table-fixed lg:table">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-auto w-[22%] px-0 pb-3" />
                  {options.map((option) => (
                    <TableHead
                      key={option.key}
                      className={`h-auto px-0 pb-3 font-semibold whitespace-normal ${option.key === "me" ? "" : "pr-6 text-muted-foreground"}`}
                    >
                      {option.heading}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparison.map((row) => (
                  <TableRow key={row.label} className="hover:bg-transparent">
                    <TableHead scope="row" className="h-auto px-0 py-4 pr-6 align-top font-semibold whitespace-normal">
                      {row.label}
                    </TableHead>
                    {options.map((option) => (
                      <TableCell
                        key={option.key}
                        className={`px-0 py-4 align-top whitespace-normal ${option.key === "me" ? "font-medium" : "pr-6 text-muted-foreground"}`}
                      >
                        {row[option.key]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <figcaption className="mt-8 max-w-[720px] text-xs leading-relaxed text-muted-foreground">
              <SourceNote
                sources={sources}
                note="Pay and benefits are US figures. Freelance costs assume 104 hours a month each, three days a week. All figures in USD."
              />
            </figcaption>
          </figure>
        </section>

        {/* Proof */}
        <section className={`${gutter} py-16 lg:py-24`}>
          <h2 className={sectionLabel}>Track record</h2>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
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

        {/* Design quality */}
        <section className={`${gutter} pt-8 lg:pt-16`}>
          <div>
            <h2 className="mb-3 max-w-[960px] font-display text-3xl font-bold leading-[1.05] tracking-tight text-balance sm:text-4xl lg:text-5xl">
              An MVP your users trust and investors back
            </h2>
            <p className="max-w-[640px] text-lg leading-relaxed text-pretty">
              Seventeen years of product design experience go into every screen.
              Investors and first customers see a polished product, not AI slop.
            </p>
          </div>
          <h3 className={`${sectionLabel} mt-12 lg:mt-16`}>
            Where those seventeen years went
          </h3>
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 pb-8 sm:grid-cols-4 lg:gap-y-12 lg:pb-16">
            {logos.map((logo) => (
              <div key={logo.name} className="flex h-20 origin-left scale-75 items-center sm:scale-100">
                <LogoMark {...logo} />
              </div>
            ))}
          </div>
        </section>
        <PortfolioShowcase
          title="Products I designed and built"
          items={products}
          isPersonalProject
          layout="grid"
          className="pb-16 lg:pb-24"
        />
        <section className={`${gutter} pb-16 lg:pb-24`}>
          <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-dashed border-muted-foreground lg:grid-cols-2">
            <div className="p-8 lg:p-12">
              <p className="mb-3 text-sm font-semibold text-muted-foreground">
                In the works
              </p>
              <p className="max-w-[720px] text-2xl font-bold leading-[1.1] tracking-tight text-balance lg:text-3xl">
                A website, an iOS app and an Android app for a European travel
                company. One design system across all three.
              </p>
            </div>
            <DeviceSilhouettes />
          </div>
        </section>

        {/* How it runs */}
        <section className={`${gutter} bg-muted py-16 lg:py-24`}>
          <h2 className={sectionLabel}>How it runs</h2>
          <ProcessSteps
            steps={steps}
            notes={[
              "A fixed monthly price in USD. No hourly meter running in the background.",
              <>
                Adding AI to a product you already have rather than building a
                new one?{" "}
                <Link
                  href="/ai-integration-services"
                  className="text-foreground underline transition-colors hover:text-muted-foreground"
                >
                  That is AI integration
                </Link>
                .
              </>,
            ]}
          />
        </section>

        {/* Founders */}
        <section className={`${gutter} py-16 lg:py-24`}>
          <h2 className={sectionLabel}>What founders say</h2>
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
                  <dd className="leading-relaxed text-pretty text-muted-foreground">{faq.answer}</dd>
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
