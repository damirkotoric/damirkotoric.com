import { DataStory, DataProjects } from "./data-story";
import { Heading } from "@/components/practice/heading";
import type { ReactNode } from "react";
import Link from "@/components/route-link";
import { MarkedLead } from "@/components/practice/marked-lead";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumb, Frame, SectionHead } from "./frame";
import { Cover } from "./work";
import { Endorsement } from "./quotes";
import { Retainer, CommonQuestions } from "./engagement";
import { Example } from "./examples";
import { ProductTour } from "./product-tour";
import { MvpSteps } from "./mvp-steps";
import { Checkout } from "@/app/services/week-one/try";
import "@/app/services/week-one/week.css";
import "@/app/products/tour.css";
import "./service-examples.css";
import { FilmPoster } from "./film-poster";
import { films } from "@/data/films";
import type { EssayKey } from "@/data/decisions";
import { pageMetadata } from "@/lib/page-metadata";
import { StructuredData, author } from "@/lib/practice-schema";
import { services, type ServiceKey } from "@/data/services";
import { automationOffer, HIRE_LABEL, offerSchema, PRICE } from "@/data/offer";
import { FULL_NAME, SITE_URL, PERSON_ID } from "@/data/socials";

export function serviceMetadata(key: ServiceKey) {
  const s = services[key];
  return pageMetadata({
    title: s.seo + " — " + FULL_NAME,
    description: s.description,
    path: s.path,
    image: {
      url: "/images/share/" + s.path.slice(1) + ".jpg",
      width: 1200,
      height: 630,
      alt: s.name + " by " + FULL_NAME,
    },
  });
}
const examples = {
  ai: "evidence-in-ai-reviews",
  data: "percentage-points",
} as const satisfies Record<Exclude<ServiceKey, "automation" | "mvp" | "product">, EssayKey>;

function DecisionFilm({ film, lazy }: { film: EssayKey; lazy: boolean }) {
  return (
    <figure className="dk-featured-film">
      <FilmPoster id={film} lazy={lazy} />
      <figcaption>
        <Link nearby href={"/decisions/" + film} className="dk-featured-caption">
          <strong>{films[film].project}</strong>
          <span className="sr-only">{films[film].title}</span>
          <span aria-hidden="true"> · </span>{film === "evidence-in-ai-reviews" ? "How AI reads hotel reviews" : "Read the decision"}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </figcaption>
    </figure>
  );
}

type Props =
  | { service: Exclude<ServiceKey, "automation"> }
  | { service: "automation"; children: ReactNode };

export function ServicePage(props: Props) {
  const key = props.service;
  const s = services[key];
  const serviceType = key === "automation" ? "Business process automation" : s.name;
  const url = SITE_URL + s.path;
  return (
    <Frame inviteService={key} className={key === "automation" ? "dk-automation-site" : key === "data" ? "dk-data-site" : undefined}>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            author,
            {
              "@type": "Service",
              "@id": url + "#service",
              name: s.name,
              serviceType,
              description: s.description,
              provider: { "@id": PERSON_ID },
              url,
              areaServed: "Worldwide",
              offers: key === "automation" ? { ...automationOffer, url: url + "#pricing" } : {
                ...offerSchema,
                url: url + "#pricing",
              },
            },
          ],
        }}
      />
      {props.service === "automation" ? props.children : <StandardService service={props.service} />}
      <div id="why">
        <div id="cost">
          <Retainer service={key} />
        </div>
      </div>
      <CommonQuestions service={key} />
    </Frame>
  );
}

function StandardService({ service: key }: { service: Exclude<ServiceKey, "automation"> }) {
  const s = services[key];
  return (
    <>
      {key === "data" ? <><DataStory /><DataProjects /></> : <header className="dk-wrap dk-pagehead dk-specialty">
        <div className="dk-specialty-copy">
          <Breadcrumb section="Services">{s.name}</Breadcrumb>
          <Heading as="h1">{s.headline}</Heading>
          <p className="dk-body-lead">
            <MarkedLead text={s.pitch} phrase={"highlight" in s ? s.highlight : undefined} />
          </p>
          <div className="dk-actions">
            <Link nearby href={"/contact?service=" + key} className="dk-button">
              {HIRE_LABEL} <ArrowUpRight />
            </Link>
            <a href="#pricing" className="dk-text-link">
              {PRICE} USD / month <ArrowDown />
            </a>
          </div>
        </div>
        {key === "mvp" ? (
          <figure className="dk-featured-film" id="example">
            <ProductTour product="beamy" compact />
            <figcaption className="dk-mvp-example">
              <Link nearby href="/products/beamy" className="dk-featured-caption">
                <strong>How I built Beamy</strong> <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a className="dk-featured-caption" href="https://apps.apple.com/app/id6825644259" target="_blank" rel="noopener noreferrer">
                View on the App Store <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        ) : key === "product" ? (
          <figure className="dk-featured-film">
            <FilmPoster id="redesign" />
            <figcaption>
              <Link nearby href="/work" className="dk-featured-caption">
                <strong>Booking.com, BrokerEngine and Nametag</strong> · See the work <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </figcaption>
          </figure>
        ) : <DecisionFilm film={examples[key]} lazy={false} />}
      </header>}
      {s.example === "checkout" ? (
        <section id="example" className="dk-wrap dk-checkout-study">
          <div>
            <Heading as="h2">When does the card get charged?</Heading>
            <p>I made a sample hotel checkout so you can try both versions. In the first, one tap pays for the stay. In the redesign, guests can check their dates and see the exact charge before they pay.</p>
            <Link nearby className="dk-text-link" href="/services/week-one#research">
              See how I’d test it <ArrowRight />
            </Link>
          </div>
          <Checkout comparison />
        </section>
      ) : s.example === "donotstay" && (
        <div id={key === "ai" ? "hard-part" : "example"}>
          <div className="dk-wrap dk-ai-story">
            <h2>Will I get any sleep?</h2>
            <p>A hotel can score 9.2 and still keep you awake. I used to spend 10–20 minutes searching reviews for clues about noise. I built DoNotStay, a Chrome extension that flags recurring complaints while I’m still on the listing.</p>
          </div>
          <Example name={s.example} />
          <div className="dk-wrap dk-example-note">
            <p>{s.artifact}</p>
            <Link nearby className="dk-text-link" href={"/products/" + s.example}>
              Explore {s.exampleName} <ArrowRight />
            </Link>
          </div>
        </div>
      )}
      <section className="dk-wrap dk-section dk-steps">
        <Heading as="h2">{key === "data" ? "From your data to a working tool." : "How we’ll work."}</Heading>
        {key === "mvp" ? <MvpSteps /> : (
          <ol>
            {s.steps.map(([heading, body], i) => (
              <li key={heading}>
                <span aria-hidden="true">0{i + 1}</span>
                <h3>{heading}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        )}
      </section>
      <div className="dk-mist">
        <Endorsement name={s.quote} />
      </div>
      {key !== "data" && <section className="dk-wrap dk-section dk-related">
        <SectionHead title="Related work" href="/work" more="All projects" />
        <div className="dk-duo">
          {s.cases.map((slug) => (
            <Cover key={slug} slug={slug} related />
          ))}
        </div>
      </section>}
    </>
  );
}
