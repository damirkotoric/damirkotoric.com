import { LightTrail } from "./light-trail";
import { Heading } from "@/components/practice/heading";
import { freightExamples } from "./freight-examples";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "@/components/route-link";
import { Breadcrumb } from "@/components/practice/frame";
import { Artwork } from "@/components/practice/artwork";
import { AskSection } from "@/components/practice/assistant";
import { ServicePage, serviceMetadata } from "@/components/practice/service-page";
import { AutomationStories } from "./automation-stories";
import { services } from "@/data/services";
import { HIRE_LABEL } from "@/data/offer";
import { freight } from "@/data/workflows";
import { WorkflowExamples } from "./workflow-examples";
import { TimeEstimate } from "./time-estimate";
import "./automation.css";

export const metadata = serviceMetadata("automation");
const service = services.automation;

function TimeHero() {
  const { before, after } = freight;
  return (
    <header className="dk-automation">
      <div className="dk-wrap dk-time-intro">
        <Breadcrumb section="Services">Business process automation</Breadcrumb>
        <h1>{service.headline}</h1>
        <p>{service.pitch}</p>
      </div>
      <div className="dk-actions">
        <Link href="#estimate" className="dk-button">Calculate my savings <ArrowDown /></Link>
        <Link nearby href="/contact?service=automation" className="dk-text-link">
          {HIRE_LABEL} <ArrowUpRight />
        </Link>
      </div>
      <LightTrail>
        <div className="dk-light" aria-hidden="true">
          <Artwork
            src="/images/automation/time.webp"
            width={3000}
            height={760}
            alt=""
            fetchPriority="high"
            loading="eager"
          />
        </div>
        <div className="dk-before-after">
          <p><strong>{before}<span> min</span></strong>Per order by hand</p>
          <p><strong>{after}<span> min</span></strong>With automation</p>
        </div>
      </LightTrail>
    </header>
  );
}

export default function Automation() {
  return (
    <ServicePage service="automation">
      <TimeHero />
      <TimeEstimate />
      <section className="dispatch-story" id="process">
        <div className="dk-wrap dk-section dk-rollout">
          <Heading as="h2">How I work with your team.</Heading>
          <p>Follow a freight order from the first email to the dispatch queue.</p>
          <ol>
            {service.steps.map(([heading, body], index) => (
              <li key={heading}>
                <span aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{heading}</h3>
                  <p>{body}</p>
                </div>
                <div className="dispatch-stage">{freightExamples[index]}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <AutomationStories />
      <WorkflowExamples><AskSection /></WorkflowExamples>
    </ServicePage>
  );
}
