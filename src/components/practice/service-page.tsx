import { DetailLink } from "./detail-link";
import type { ReactNode } from "react";
import Link from "@/components/route-link";
import { MarkedLead } from "@/components/practice/marked-lead";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Frame, SectionHead } from "./frame";
import { Cover } from "./work";
import { Endorsement } from "./quotes";
import { Retainer, CommonQuestions } from "./engagement";
import { Example } from "./examples";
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
  product: "testing-the-pay-button",
  mvp: "undo-audiobook-skips",
  ai: "evidence-in-ai-reviews",
  data: "percentage-points",
} as const satisfies Record<Exclude<ServiceKey, "automation">, EssayKey>;

function DecisionFilm({ film, lazy }: { film: EssayKey; lazy: boolean }) {
  return (
    <figure className="dk-featured-film">
      <FilmPoster id={film} lazy={lazy} />
      <figcaption>
        <DetailLink detail={film} className="dk-featured-caption">
          <strong>{films[film].project}</strong>
          <span className="sr-only">{films[film].title}</span>
          <span aria-hidden="true"> · </span>Read the decision
          <ArrowRight size={16} aria-hidden="true" />
        </DetailLink>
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
    <Frame inviteService={key} className={key === "automation" ? "dk-automation-site" : undefined}>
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
                description:
                  "Three days each week. Three-month initial term with an optional exit after week one.",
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
      <header className="dk-wrap dk-pagehead dk-specialty">
        <div className="dk-specialty-copy">
          <div className="dk-eyebrow">
            <Link nearby href="/services">Services</Link>
            <span>/</span>
            {s.name}
          </div>
          <h1>
            {s.headline}
          </h1>
          <p className="dk-body-lead">
            <MarkedLead text={s.pitch} phrase={"highlight" in s ? s.highlight : undefined} />
          </p>
          <div className="dk-actions">
            <Link nearby href={"/contact?service=" + key} className="dk-button">
              {HIRE_LABEL} <ArrowUpRight />
            </Link>
            <Link href="#pricing" className="dk-text-link">
              {PRICE} USD / month <ArrowDown />
            </Link>
          </div>
        </div>
        <DecisionFilm film={examples[key]} lazy={false} />
      </header>
      <div id={key === "ai" ? "hard-part" : "example"}>
        {(key === "ai" || key === "data") && <h2 className="sr-only">{s.exampleName} example</h2>}
        <Example name={s.example} />
        {key !== "mvp" && (
          <div className="dk-wrap dk-example-note">
            <p>{s.artifact}</p>
            <Link nearby className="dk-text-link" href={(s.example === "brokerengine" ? "/portfolio/" : "/products/") + s.example}>
              Explore {s.exampleName} <ArrowRight />
            </Link>
          </div>
        )}
      </div>
      <section className="dk-wrap dk-section dk-steps">
        <h2>How we’ll work.</h2>
        <ol>
          {s.steps.map(([heading, body], i) => (
            <li key={heading}>
              <span aria-hidden="true">0{i + 1}</span>
              <h3>{heading}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <div className="dk-mist">
        <Endorsement name={s.quote} />
      </div>
      <section className="dk-wrap dk-section dk-related">
        <SectionHead title="Related work" href="/portfolio" more="All projects" />
        <div className="dk-duo">
          {s.cases.map((slug) => (
            <Cover key={slug} slug={slug} />
          ))}
        </div>
      </section>
    </>
  );
}
