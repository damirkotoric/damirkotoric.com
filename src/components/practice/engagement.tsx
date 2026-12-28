import { Heading } from "@/components/practice/heading";
import { DetailLink } from "./detail-link";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight, Check, Plus } from "lucide-react";
import { services, serviceKeys, type ServiceKey } from "@/data/services";
import { BUILD_PRICE, MAINTENANCE_PRICE, HIRE_LABEL, PRICE, PRICE_USD, BUILD_TRIAL_TERMS, DAYS, NOTICE, TRIAL_TERMS, RETAINER_TERMS } from "@/data/offer";
import { SectionHead } from "./frame";
import { ProjectPreview } from "./project-messages";
import { AskInContext } from "./assistant";
import { Artwork } from "./artwork";
import { Availability } from "./identity";

function ServiceArt({ service }: { service: ServiceKey }) {
  const shots = {
    product: (
      <>
        <Artwork src="/images/portfolio/booking/booking-ui-1.avif" alt="" width={800} height={1750} sizes="80px" />
        <Artwork src="/images/portfolio/booking/booking-ui-2.avif" alt="" width={800} height={1750} sizes="90px" />
      </>
    ),
    mvp: <Artwork src="/images/studio/beamy-iphone-player.jpg" alt="" width={1206} height={2622} sizes="100px" />,
    ai: (
      <>
        <Artwork src="/images/studio/stylespin-flatlay-1.jpg" alt="" width={292} height={368} sizes="95px" />
        <Artwork src="/images/studio/stylespin-output.jpg" alt="" width={292} height={368} sizes="95px" />
      </>
    ),
    data: <Artwork src="/images/hero/rankdat-insight.avif" alt="" width={420} height={428} sizes="128px" />,
    automation: (
      <svg viewBox="0 0 156 102" fill="none">
        <g transform="rotate(-9,78,55)">
          <rect x="32" y="14" width="84" height="108" rx="4" fill="#173B2C" opacity=".13" />
          <rect x="32" y="11" width="84" height="108" rx="4" fill="white" />
          <path d="M42 32l4-11h3l-4 11zm5 0 4-11h3l-4 11zm5 0 3-8 3 8z" fill="#182F27" />
          <path d="M64 27h28" stroke="#182F27" strokeWidth="4" />
          <path d="M42 41h64M42 54h64" stroke="#D4DDDB" />
          <path d="M42 47h28m18 0h18M42 81h44M42 88h51M42 95h37" stroke="#B6C3BF" strokeWidth="2.5"/>
          <path d="M41 67h40" stroke="#FFDF37" strokeWidth="11" />
          <path d="M44 67h33" stroke="#142D23" strokeWidth="3" />
        </g>
        <g className="dk-paper-check">
          <circle cx="111" cy="66" r="23" fill="#168456" stroke="#fff" strokeWidth="3" />
          <path d="m101 66 7 7 13-15" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
        </g>
      </svg>
    ),
  };
  return <span aria-hidden="true" className={"dk-service-art dk-art-" + service}>{shots[service]}</span>;
}

export function ServiceList({ home = false }: { home?: boolean }) {
  return (
    <section className={"dk-wrap dk-offers" + (home ? " dk-section" : "")}>
      {home ? (
        <div className="dk-hire" id="work-with-me">
          <div>
            <Heading as="h2">Work with me</Heading>
            <p className="dk-body-lead">
              I join your team remotely {DAYS} on a monthly retainer. Every week you get <strong className="dk-brush">a build you can try</strong> and a short Slack update on what changed.
            </p>
            <div className="dk-actions">
              <Link nearby href="/services/week-one" className="dk-button">
                See a sample project <ArrowRight />
              </Link>
              <Link nearby href="/services" className="dk-text-link">
                Services &amp; pricing <ArrowRight />
              </Link>
            </div>
          </div>
          <ProjectPreview />
        </div>
      ) : (
        <SectionHead title="How I can help" />
      )}
      <div className="dk-offer-rows">
        {serviceKeys.map((key) => {
          const s = services[key];
          return (
            <Link href={s.path} className="dk-row" key={key} nearby>
              <ServiceArt service={key} />
              <h3>{s.action}</h3>
              <p>{s.line}</p>
              <span className="dk-round-link">
                <ArrowUpRight size={20} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
      {home && (
        <div className="dk-scope" id="trial">
          <span>
            Product retainer <strong>{PRICE} USD per month</strong> · {NOTICE} after week one
          </span>
          <DetailLink detail="trial" className="dk-text-link">
            How the trial works <Plus aria-hidden="true" />
          </DetailLink>
        </div>
      )}
    </section>
  );
}

function AutomationPricing() {
  return (
    <section id="pricing" tabIndex={-1} className="dk-wrap dk-section dk-build-price" aria-labelledby="price-title">
      <Availability />
      <h2 id="price-title">My <span className="dk-brush">monthly rates.</span></h2>
      <div className="dk-build-plans">
        <article>
          <h3>The build</h3>
          <p><strong>{BUILD_PRICE}</strong> USD / month</p>
          <p>The calculator assumes one billed month. We’ll agree which workflow to build, how many months to budget for and how notice affects the final bill before you commit.</p>
          <ul>
            <li><Check />A working prototype in week one</li>
            <li><Check />A test with your team to measure time saved</li>
            <li><Check />A walkthrough and a written guide</li>
          </ul>
          <p>Pay for the first month up front. {BUILD_TRIAL_TERMS}</p>
        </article>
        <article>
          <h3>Maintenance <span>Optional</span></h3>
          <p><strong>{MAINTENANCE_PRICE}</strong> USD / month</p>
          <p>Want me to look after it? I’ll check for errors and keep the workflow running when your tools change.</p>
          <ul>
            <li><Check />Monitoring and fixes for the workflow I built</li>
            <li><Check />A reply within one working day</li>
            <li><Check />Up to two days of support each month</li>
          </ul>
          <p>Opt in after launch. Cancel any time. I’ll quote new features separately.</p>
          <AskInContext prompt="Do we need maintenance?" />
        </article>
      </div>
      <div className="dk-actions">
        <Link nearby className="dk-button" href="/contact?service=automation">
          Get in touch <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}

export function Retainer({ service }: { service?: ServiceKey }) {
  if (service === "automation") return <AutomationPricing />;
  const price = "$" + PRICE_USD.toLocaleString("en-US");
  return (
    <section id="pricing" tabIndex={-1} className="dk-wrap dk-price dk-section" aria-labelledby="price-title">
      <div className="dk-price-intro">
        <Availability />
        <Heading as="h2" id="price-title">{service ? "One monthly retainer." : "Ongoing product work."}</Heading>
        <p className="dk-body-lead">
          I reserve <strong className="dk-brush">{DAYS}</strong> for your team.{" "}
          We’ll use that time to design, build and test the parts of your product that matter most.
        </p>
        <Link
          nearby
          className="dk-button"
          href={service ? "/contact?service=" + service : "/contact"}
        >
          {HIRE_LABEL} <ArrowUpRight />
        </Link>
      </div>
      <div className="dk-price-detail">
        <p>
          <strong>{price}</strong> USD / month
        </p>
        <dl>
          <div>
            <dt>The first week</dt>
            <dd>You pay for the first month up front and we start on real work. {TRIAL_TERMS}</dd>
          </div>
          <div>
            <dt>Month to month</dt>
            <dd>{RETAINER_TERMS}</dd>
          </div>
          <div>
            <dt>How we stay in sync</dt>
            <dd>
              You get a build to try each week and a short written update covering what changed, what I learnt
              and where I need a decision.
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export function CommonQuestions({ service }: { service?: ServiceKey }) {
  const entries = [
    ...(service === "automation" ? [[
      "Which business processes are worth automating?",
      <>
        Where does work pile up? What does your team enter twice? What gets left off the bill? I can help your team find the tasks where automation would save you the most time and money.{" "}
        <Link nearby href="/contact?service=automation">Let’s audit your workflows together</Link>.
      </>,
    ] as const] : []),
    ...(service ? [[services[service].question, services[service].answer]] : []),
    ...(service === "ai" ? [[
      "Can we test the idea without sharing customer data?",
      "Yes. We can start with fictional examples that reflect the work people do in your product. Before we try real data, we’ll agree on what to remove, what the AI provider can see and who can read the results.",
    ]] : []),
    ...(service === "automation" ? [
      [
        "Can you automate an entire job?",
        "Sometimes we can automate a whole task. Take freight billing. A direct link can copy each delivery note into the billing system. If an order number is missing or a rate looks wrong, someone still needs to check it before the invoice goes out.",
      ],
      [
        "Can we keep our old software?",
        "Usually. I’ll test whether your software can connect directly to your other tools. If that doesn’t work, I’ll check whether your team can import a whole day’s orders from one file instead of typing them in one by one.",
      ],
      [
        "Do I need maintenance?",
        "If invoices stopped syncing tomorrow, who would spot it and fix it? With optional maintenance, I monitor the workflow I built, fix issues and answer questions. If you have someone in-house, the build includes a walkthrough and a written guide for them to maintain the system long-term.",
      ],
      [
        "What counts as a fix?",
        "With the paid maintenance plan, I’ll get your invoices syncing again if a software update breaks the connection. Connecting a second accounting system is a new project. I’ll ask before doing any work beyond the two days included each month.",
      ],
      [
        "Are there any other costs?",
        "I pay for the AI subscription I use to build your automation. You cover the ongoing costs of running it, such as software subscriptions and API fees for processing invoices with AI. We’ll estimate those costs together before you commit.",
      ],
    ] : []),
    [
      "How do we work across time zones?",
      <>
        I’ve worked remotely since 2018. We’ll agree on a time for calls. Between calls, I share decisions and working builds in Slack so you can respond when you’re back online.{" "}
        <Link nearby href="/services/week-one">See a sample project in Slack</Link>.
      </>,
    ] as const,
    service === "mvp" ? [
      "Do I need my own engineering team?",
      "No. I can build the first version with you. Before we start, we’ll agree on where the code lives, whose accounts we’ll use to publish the app and who will look after it once it’s live. For an iPhone app, I prepare the listing and submit the build. Apple decides when to approve it.",
    ] : [
      "Will you work with our engineers?",
      "Yes. I can work with your existing design system, improve it or build one from scratch. I use AI to build features your team can try. Your engineers and I review the changes together before release.",
    ],
    ...(service === "product" ? [[
      "Do you need access to customer data?",
      "We can start with a walkthrough and fictional records. Before I use an AI tool with your code or data, we’ll agree with your engineers on which tools are allowed, what they can see and what stays inside your systems.",
    ] as const] : []),
    [
      "What should I send you?",
      service === "automation"
        ? "Tell me which task keeps coming back, how often you do it and which tools you use. Rough numbers are enough."
        : "A sentence about who uses the product, what’s getting in their way and what you need to change. A public link or an existing brief helps. Please leave out anything confidential.",
    ],
  ];
  return (
    <section className="dk-wrap dk-faq dk-section">
      <Heading as="h2">Questions</Heading>
      <div>
        {entries.map(([title, answer]) => (
          <details key={title}>
            <summary>
              {title}
              <Plus size={22} aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
