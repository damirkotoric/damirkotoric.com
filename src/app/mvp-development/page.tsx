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
import { cn } from "@/lib/utils";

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

// The alternatives, priced for the same three days a week: 104 hours a month
// each at $72 (designer) and $100 (engineer) an hour is $7.5K plus $10.4K.
const comparison = [
  {
    option: "A product designer plus a senior engineer, freelance",
    cost: "$18K a month",
    result: "Two people, and a handoff on every feature",
  },
  {
    option: "A DIY or cheap AI build",
    cost: "$5K to $50K extra for the rebuild",
    result: "Fine in a demo, rebuilt once real users arrive",
  },
  {
    option: "Me, one product engineer who also designs",
    cost: `${PRICE} a month`,
    result: `Design and code from one person, ${DAYS}`,
    mine: true,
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
          <div className={`grid grid-cols-1 gap-16 ${split}`}>
            <div className="flex max-w-[520px] flex-col gap-8">
              <div>
                <h3 className="mb-2 text-2xl font-bold leading-[1.1] tracking-tight lg:text-3xl">
                  You would otherwise hire at least two people
                </h3>
                <p className="leading-relaxed text-pretty">
                  A product designer and a senior engineer for the same three
                  days a week cost about $18K a month at published freelance
                  rates. Many teams hire five specialists. You get all of it
                  in one person, so the design and the code never drift apart.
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

            <figure className="self-center">
              <Table className="text-sm sm:text-base">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="h-auto w-[38%] px-0 pb-3" />
                    <TableHead className="h-auto w-[26%] px-0 pr-4 pb-3 font-semibold whitespace-normal">
                      Cost
                    </TableHead>
                    <TableHead className="h-auto px-0 pb-3 font-semibold whitespace-normal">
                      What you get
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparison.map((row) => (
                    <TableRow
                      key={row.option}
                      className={cn("hover:bg-transparent", !row.mine && "text-muted-foreground")}
                    >
                      <TableHead
                        scope="row"
                        className={cn(
                          "h-auto px-0 py-4 pr-4 align-top whitespace-normal",
                          row.mine ? "font-semibold" : "font-normal text-muted-foreground",
                        )}
                      >
                        {row.option}
                      </TableHead>
                      <TableCell className="px-0 py-4 pr-4 align-top font-semibold whitespace-normal">
                        {row.cost}
                      </TableCell>
                      <TableCell className={cn("px-0 py-4 align-top whitespace-normal", row.mine && "font-medium")}>
                        {row.result}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <figcaption className="mt-8 max-w-[560px] text-xs leading-relaxed text-muted-foreground">
                <SourceNote
                  sources={sources}
                  note="Freelance costs assume 104 hours a month each, three days a week. All figures in USD."
                />
              </figcaption>
            </figure>
          </div>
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
