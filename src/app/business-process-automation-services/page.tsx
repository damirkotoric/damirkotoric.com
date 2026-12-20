import { ArrowDown, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import Link from "@/components/route-link";
import { Artwork } from "@/components/practice/artwork";
import { AskSection } from "@/components/practice/assistant";
import { ServicePage, serviceMetadata } from "@/components/practice/service-page";
import { filmSource, films, filmTime } from "@/data/films";
import { services } from "@/data/services";
import { HIRE_LABEL } from "@/data/offer";
import { formatHours, freight, monthlySaving, number } from "@/data/workflows";
import { WorkflowExamples } from "./workflow-examples";
import { TimeEstimate } from "./time-estimate";
import "./automation.css";

export const metadata = serviceMetadata("automation");
const service = services.automation;
const film = "evidence-in-ai-reviews";

function TimeHero() {
  const { volume, before, after, rate } = freight;
  const { hours } = monthlySaving(volume, before - after, rate);
  return (
    <header className="dk-automation">
      <div className="dk-wrap dk-time-intro">
        <div className="dk-eyebrow">
          <Link nearby href="/services">Services</Link>
          <span>/</span>
          Business process automation
        </div>
        <h1>{service.headline}</h1>
        <p>{service.pitch}</p>
      </div>
      <figure className="dk-flow">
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
        <figcaption>{`At ${number.format(volume)} orders a month, your team could get ${formatHours(hours)} back.`}</figcaption>
      </figure>
      <div className="dk-actions">
        <a href="#estimate" className="dk-button">Calculate my savings <ArrowDown /></a>
        <Link nearby href="/contact?service=automation" className="dk-text-link">
          {HIRE_LABEL} <ArrowUpRight />
        </Link>
      </div>
    </header>
  );
}

function HotelStory() {
  return (
    <section className="dk-wrap dk-hotel-story dk-section" aria-labelledby="hotel-title">
      <div>
        <p className="dk-eyebrow">How I use DoNotStay</p>
        <h2 id="hotel-title">A hotel verdict in 10 seconds.</h2>
        <p>I used to spend 10–20 minutes reading reviews for every hotel I was about to book. I built DoNotStay to do the reading for me. Now I click once and get a verdict, with the reviews to back it up.</p>
        <div className="dk-actions">
          <a href={filmSource(film)} data-film-play={film} className="dk-button" aria-haspopup="dialog">
            <Play size={15} fill="currentColor" aria-hidden="true" />
            Watch video {filmTime(films[film].duration)}
          </a>
          <Link nearby href="/products/donotstay" className="dk-text-link">DoNotStay <ArrowRight /></Link>
        </div>
      </div>
      <figure>
        <figcaption>Time to check reviews for one hotel</figcaption>
        <div className="dk-time-bars">
          <span>Before</span><strong>10–20 minutes</strong>
          <i aria-hidden="true" />
          <span>Now</span><strong>10 seconds</strong>
          <i aria-hidden="true" />
        </div>
        <p>For three hotels, that’s <strong>30–60 minutes</strong> of reading down to <strong>30 seconds.</strong></p>
        <Link className="dk-text-link" href={"/decisions/" + film}>How I show the evidence <ArrowRight /></Link>
      </figure>
    </section>
  );
}

export default function Automation() {
  return (
    <ServicePage service="automation">
      <TimeHero />
      <TimeEstimate />
      <WorkflowExamples><AskSection /></WorkflowExamples>
      <HotelStory />
      <section className="dk-mist">
        <div className="dk-wrap dk-section dk-steps">
          <h2>How I work with your team.</h2>
          <ol>
            {service.steps.map(([heading, body], index) => (
              <li key={heading}>
                <span aria-hidden="true">0{index + 1}</span>
                <h3>{heading}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </ServicePage>
  );
}
