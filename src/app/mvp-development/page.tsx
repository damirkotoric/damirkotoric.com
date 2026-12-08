import { Fragment } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Breadcrumb } from "@/components/breadcrumb";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/footer";
import { Testimonial } from "@/components/testimonial";
import { getTestimonialByName } from "@/data/testimonials";
import { HeroContent, AnimateIn } from "@/components/hero-content";
import { DeviceSilhouettes } from "./device-silhouettes";
import { LogoMark, logos } from "@/components/logo-mark";
import { TextHoverEffect } from "@/components/ui/text-hover-effect";
import { Highlighter } from "@/components/ui/highlighter";
import { PortfolioShowcase } from "@/components/portfolio-showcase";
import { ContactFormTrigger } from "@/components/contact-form/contact-form-trigger";
import { CtaSection } from "@/components/cta-section";
import { products } from "@/data/showcase";
import { ProcessMontage } from "./process-montage";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";

const PATH = "/mvp-development";
// The search term stays in the tab title and structured data; the page itself
// leads with what the founder gets.
const HEADLINE = "AI MVP development services for funded startups";
const H1 = "Your AI MVP, in front of users in weeks";
const PRICE_FLOOR = "$15K";
const PRICE_FLOOR_USD = 15000;
const PRICE_RANGE = "Most MVPs land between $15K and $30K.";
const PRICE_TERMS = "Fixed price in USD, agreed before we start.";
const TIMELINE =
  "4 to 6 weeks on average. Some take far longer, a rare few are faster.";
const SPRINT_PRICE = "$4K";
const DESCRIPTION =
  "MVP development services for funded startups. I design and build AI-powered MVPs: web, iOS and Android. 4 to 6 weeks on average. Fixed price from $15K USD.";

const title = `${HEADLINE} • ${FULL_NAME}`;

export const metadata: Metadata = pageMetadata({
  title,
  description: DESCRIPTION,
  path: PATH,
});

// Every bar is drawn to one scale: its figure, in thousands of dollars, as a
// share of the largest figure on the chart. A solid bar is a cost you pay. A
// dashed bar is how much further a published range runs.
const CHART_MAX_K = 150;
const solid = "bg-muted-foreground text-background";
const range = "border border-dashed border-muted-foreground text-muted-foreground";

const costRows = [
  {
    label: "A product designer ($14K) plus a senior engineer ($20K), 5 weeks",
    total: "$34K",
    // Designer first: that is the order they work in on a build.
    bars: [
      { k: 14, label: "", className: "bg-foreground" },
      { k: 20, label: "", className: solid },
    ],
  },
  {
    label: "A development agency",
    total: "$30K to $150K+",
    bars: [
      { k: 30, label: "From $30K", className: solid },
      { k: 120, label: "to $150K and up", className: range },
    ],
  },
  {
    label: "A DIY or cheap AI build, then the professional rebuild",
    total: "$5K to $50K extra",
    bars: [
      // The cheap build itself: a sliver, whatever it cost.
      { k: 3, label: "", className: "bg-foreground" },
      { k: 50, label: "Rebuild: $5K to $50K", className: range },
    ],
  },
  {
    label: "Me, one product engineer who also designs",
    total: `From ${PRICE_FLOOR}`,
    mine: true,
    bars: [
      { k: PRICE_FLOOR_USD / 1000, label: "", className: "bg-highlight" },
      // PRICE_RANGE: most land under $30K.
      { k: 15, label: "", className: range },
    ],
  },
];

const sources = [
  {
    label: "YunoJuno 2026 rates report, senior software engineer at $100 an hour",
    href: "https://www.yunojuno.com/freelancer-rates-report/software-engineering-contractor-rates",
  },
  {
    label: "YunoJuno 2026 rates report, product designer at $72 an hour",
    href: "https://www.yunojuno.com/freelance-rates/design",
  },
  {
    label: "Litslink, agency-built MVPs at $30K to $150K and up",
    href: "https://litslink.com/blog/mvp-development-explained-process-cost-and-timeline",
  },
  {
    label: "Appinventiv, agency-led MVPs from about $40K",
    href: "https://appinventiv.com/blog/how-much-does-it-cost-to-build-an-mvp/",
  },
  {
    label: "HatchWorks, rebuilds at $5K to $30K",
    href: "https://hatchworks.com/blog/gendd/cost-of-vibe-coding/",
  },
  {
    label: "Vibe Code Rescue, fixed-price rebuilds at $15K to $50K",
    href: "https://justinmckelvey.com/vibe-code-rescue",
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
    name: "Scoping sprint",
    price: SPRINT_PRICE,
    duration: "1 week",
    body: "We pin down what the first version has to do and cut the rest. I prototype the core flow in code. You leave with a scope and a fixed quote for the build.",
  },
  {
    name: "The build",
    price: `From ${PRICE_FLOOR}`,
    duration: "4 to 6 weeks on average",
    body: "I design and build the product end to end. You see working software every week, not slides. Some builds take far longer, a rare few are faster.",
  },
];

const faqs = [
  {
    question: "How long does an MVP take?",
    answer: TIMELINE,
  },
  {
    question: "What does it cost?",
    answer: `Projects start at ${PRICE_FLOOR} USD. ${PRICE_RANGE} It depends on scope, platforms and AI features. ${PRICE_TERMS}`,
  },
  {
    question: "Do you build with AI?",
    answer:
      "Yes. I build with Claude Code every day. That is why one person can ship in weeks. The design decisions, the architecture and the review of every line are mine.",
  },
  {
    question: "Why not build it myself with Claude?",
    answer:
      "You can build a demo that way, and plenty of founders do. Getting from a demo to something users trust and pay for is the hard part: the design calls, the edge cases, and a review of every line before it ships.",
  },
  {
    question: "What if I don't know exactly what to build yet?",
    answer: `Start with the scoping sprint. It takes one week and costs ${SPRINT_PRICE}. You get a scope, a prototype of the core flow and a fixed quote for the build.`,
  },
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
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: "USD",
          minPrice: PRICE_FLOOR_USD,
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
  "mb-10 text-xs font-semibold uppercase tracking-widest text-muted-foreground";
const gutter = "px-6 lg:px-16 2xl:px-40 3xl:px-80";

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
        <section className={`${gutter} grid min-h-[88vh] grid-cols-1 items-center gap-12 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:py-24`}>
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
        <section id="why" className={`${gutter} scroll-mt-12 bg-muted py-24 lg:py-40`}>
          <h2 className={sectionLabel}>What it costs</h2>
          <div className="mb-16 max-w-[640px] lg:mb-24">
            <p className="text-lg font-semibold text-muted-foreground sm:text-xl">
              Projects from
            </p>
            <div className="h-36 sm:h-52 lg:h-64">
              <TextHoverEffect text={PRICE_FLOOR} />
            </div>
            <p className="max-w-[440px] leading-relaxed text-pretty">
              <Highlighter
                color="var(--highlight)"
                delay={2200}
                isView
                className="relative inline-block bg-transparent"
                activeClassName="text-highlight-foreground transition-colors"
              >
                <span className="font-semibold">{PRICE_RANGE}</span>
              </Highlighter>{" "}
              {PRICE_TERMS}
            </p>
            <p className="mt-3 max-w-[440px] text-sm text-muted-foreground">
              {TIMELINE}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
            <div className="flex max-w-[520px] flex-col gap-12">
              <div>
                <h3 className="mb-3 text-2xl font-bold leading-tight tracking-tight lg:text-3xl">
                  You would otherwise hire at least two people
                </h3>
                <p className="leading-relaxed text-pretty">
                  A product designer and a senior engineer for the same five
                  weeks cost about $34K at published contractor rates.
                  Agencies publish MVP prices from $30K to over $150K. You get
                  all of it in one person, so the design and the code never
                  drift apart.
                </p>
              </div>
              <div>
                <h3 className="mb-3 text-2xl font-bold leading-tight tracking-tight lg:text-3xl">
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
                <h3 className="mb-3 text-2xl font-bold leading-tight tracking-tight lg:text-3xl">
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

            <figure className="self-center">
              <div className="flex flex-col gap-10">
                {costRows.map((row) => (
                  <Fragment key={row.label}>
                    {row.mine && (
                      <div className="flex items-center gap-4 text-sm font-semibold text-muted-foreground">
                        <span className="h-px flex-1 border-t border-dashed border-muted-foreground" />
                        versus
                        <span className="h-px flex-1 border-t border-dashed border-muted-foreground" />
                      </div>
                    )}
                  <div>
                    <div className="mb-3 flex items-baseline justify-between gap-6">
                      <span className="text-sm text-muted-foreground sm:text-base">{row.label}</span>
                      <span className="shrink-0 text-xl font-bold tracking-tight sm:text-2xl">{row.total}</span>
                    </div>
                    <div className="flex h-14 gap-1 sm:h-16">
                      {row.bars.map((bar) => (
                        <div
                          key={bar.k + bar.className}
                          style={{ width: `${(bar.k / CHART_MAX_K) * 100}%` }}
                          className={cn(
                            "flex items-center overflow-hidden rounded-md text-xs font-semibold whitespace-nowrap sm:text-sm",
                            bar.label && "px-3",
                            bar.className
                          )}
                        >
                          <span className="hidden sm:inline">{bar.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  </Fragment>
                ))}
              </div>
              <figcaption className="mt-8 max-w-[560px] text-xs leading-relaxed text-muted-foreground">
                Sources:{" "}
                {sources.map((source, index) => (
                  <span key={source.href}>
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline transition-colors hover:text-foreground"
                    >
                      {source.label}
                    </a>
                    {index < sources.length - 1 ? "; " : ". "}
                  </span>
                ))}
                Freelance costs assume 200 hours each. A dashed bar shows how
                far a published range runs. All figures in USD.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Proof */}
        <section className={`${gutter} py-24 lg:py-40`}>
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
            <h2 className="mb-4 max-w-[960px] font-display text-3xl font-bold leading-tight tracking-tight text-balance sm:text-4xl lg:text-5xl">
              An MVP your users trust and investors back
            </h2>
            <p className="max-w-[640px] text-lg leading-relaxed text-pretty">
              Seventeen years of product design go into every screen. Investors
              and first customers see a polished product, not a template or AI
              slop.
            </p>
          </div>
          <h3 className={`${sectionLabel} mt-16 lg:mt-24`}>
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
          className="pb-24 lg:pb-32"
        />
        <section className={`${gutter} pb-24 lg:pb-40`}>
          <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-dashed border-muted-foreground lg:grid-cols-2">
            <div className="p-8 lg:p-12">
              <p className="mb-3 text-sm font-semibold text-muted-foreground">
                In the works
              </p>
              <p className="max-w-[720px] text-2xl font-bold leading-tight tracking-tight text-balance lg:text-3xl">
                A website, an iOS app and an Android app for a European travel
                company. One design system across all three.
              </p>
            </div>
            <DeviceSilhouettes />
          </div>
        </section>

        {/* How it runs */}
        <section className={`${gutter} bg-muted py-24 lg:py-40`}>
          <h2 className={sectionLabel}>How it runs</h2>
          <ol className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            {steps.map((step, index) => (
              <li key={step.name} className="border-t-2 border-foreground pt-6">
                <div className="mb-4 flex items-baseline justify-between gap-6">
                  <h3 className="text-2xl font-bold tracking-tight lg:text-3xl">
                    <span className="mr-3 text-muted-foreground">{index + 1}</span>
                    {step.name}
                  </h3>
                  <span className="shrink-0 text-2xl font-bold tracking-tight lg:text-3xl">{step.price}</span>
                </div>
                <p className="mb-3 text-sm font-semibold text-muted-foreground">{step.duration}</p>
                <p className="max-w-[520px] leading-relaxed text-pretty">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 max-w-[560px] leading-relaxed text-pretty">
            {PRICE_TERMS} No hourly meter running in the background.
          </p>
          <p className="mt-4 max-w-[560px] leading-relaxed text-pretty">
            Adding AI to a product you already have rather than building a new
            one?{" "}
            <Link
              href="/ai-integration-services"
              className="underline transition-colors hover:text-muted-foreground"
            >
              That is AI integration
            </Link>
            .
          </p>
        </section>

        {/* Founders */}
        <section className={`${gutter} py-24 lg:py-40`}>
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
        <section className={`${gutter} pb-24 lg:pb-40`}>
          <h2 className={sectionLabel}>Questions</h2>
          <dl className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-2">
            {faqs.map((faq) => (
              <div key={faq.question} className="max-w-[520px]">
                <dt className="mb-2 text-xl font-bold tracking-tight">{faq.question}</dt>
                <dd className="leading-relaxed text-pretty text-muted-foreground">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <CtaSection />

      <Footer />
    </div>
  );
}
