import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HIRE_LABEL } from "@/data/offer";
import Link from "@/components/route-link";
import { ProjectPreview } from "@/components/practice/project-messages";
import { Artwork } from "@/components/practice/artwork";
import { Frame, SectionHead } from "@/components/practice/frame";
import { Outcomes } from "@/components/practice/outcomes";
import { Toolbelt } from "@/components/practice/toolbelt";
import { AboutLoop } from "@/components/practice/about-loop";
import { Endorsement } from "@/components/practice/quotes";
import { StructuredData, author } from "@/lib/practice-schema";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME, PERSON_ID, SITE_URL, socials } from "@/data/socials";

export const metadata = pageMetadata({
  title: "About Damir Kotorić — Product Designer Who Builds",
  description:
    "I’ve designed products since 2009 and worked remotely since 2018. See what I do, what I’ve shipped and how I work across time zones.",
  path: "/about",
  image: { url: "/images/share/about.jpg", width: 1200, height: 630, alt: FULL_NAME + " at work" },
});

const experience = [
  [
    "BrokerEngine",
    "2021–2024",
    "Three years redesigning a mortgage platform with its founders and engineers.",
    "brokerengine",
    ["folder", 800, 677],
  ],
  [
    "Link Digital",
    "2020",
    "Opening up climate data in NSW and geological data in Queensland.",
    "nsw-climate-data-portal",
    ["map", 800, 712],
  ],
  [
    "Archimedes Digital",
    "2018–2020",
    "Testing an augmented reality app inside Egyptian tombs for Harvard’s Giza Project.",
    "harvard",
    ["giza", 800, 461],
  ],
  [
    "Booking.com",
    "2017–2018",
    "Leading design across mobile payments, accessibility and performance.",
    "booking-com",
    ["booking", 800, 787],
  ],
  [
    "creative.ai",
    "2016–2017",
    "Designing a text-to-image tool and prototyping Ideaverse, a way to explore related ideas.",
    "creative-ai",
    ["ideaverse", 800, 800],
  ],
  [
    "General Assembly",
    "2016",
    "Co-teaching a three-month UX course for 18 students in Melbourne.",
    "teaching-at-general-assembly",
    ["assembly", 800, 802],
  ],
  [
    "Envato",
    "2013–2016",
    "Working on search, running design sprints and bringing customer feedback into the office.",
    "envato",
    ["sprint", 800, 775],
  ],
] as const;

export default function About() {
  return (
    <Frame>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            author,
            {
              "@type": "ProfilePage",
              "@id": SITE_URL + "/about#page",
              url: SITE_URL + "/about",
              mainEntity: { "@id": PERSON_ID },
              name: "About " + FULL_NAME,
            },
          ],
        }}
      />
      <section className="dk-wrap dk-about-intro dk-section-tight">
        <div>
          <p className="dk-eyebrow">About me</p>
          <h1>Hi, I’m Damir.</h1>
          <p className="dk-body-lead">
            I’ve been designing products since 2009. These days I use AI to turn ideas into working apps.
          </p>
          <p className="dk-body-lead">
            I’ve worked <strong className="dk-brush">remotely since 2018</strong>. I like projects where we can measure the result in extra revenue or time saved.
          </p>
          <div className="dk-actions">
            <Link nearby href="/contact" className="dk-button">
              {HIRE_LABEL} <ArrowUpRight />
            </Link>
            <a className="dk-text-link" href={socials.linkedIn} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight />
            </a>
            <a className="dk-text-link" href={socials.toptal} target="_blank" rel="noopener noreferrer"
              aria-label="Toptal profile (opens in a new tab)">
              <span className="dk-logo logo-toptal" aria-hidden="true" />
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <AboutLoop />
      </section>
      <Outcomes />
      <section className="dk-mist" id="working-together">
        <div className="dk-wrap dk-section dk-remote dk-remote-sample">
          <div>
            <h2>Working across time zones.</h2>
            <p className="dk-body-lead">
              We’ll find time to talk. Between calls, I’ll post what I’ve made in Slack with a question you can answer when you’re back online.
            </p>
            <p className="dk-body-lead">
              Here’s how I’d share a checkout prototype with your team. The example draws on research I did at Booking.com.
            </p>
            <Link nearby className="dk-text-link" href="/portfolio/booking-com">
              Read the Booking.com case study <ArrowRight />
            </Link>
          </div>
          <ProjectPreview prototype />
        </div>
      </section>
      <section id="along-the-way" className="dk-wrap dk-section dk-background">
        <SectionHead title="Along the way" more="All work" href="/portfolio" />
        <ul className="dk-history">
          {experience.map(([name, year, what, slug, [piece, width, height]]) => (
            <li key={slug}>
              <Link href={"/portfolio/" + slug}>
                <div className="dk-history-entry">
                  <span>{year}</span>
                  <h3><span>{name}</span></h3>
                  <p>{what}</p>
                  <ArrowUpRight size={22} aria-hidden="true" />
                </div>
                <span className={"dk-keepsake dk-keepsake-" + piece}>
                  <Artwork
                    src={"/images/keepsakes/" + piece + ".webp"}
                    width={width}
                    height={height}
                    sizes="(max-width: 600px) 34vw, (max-width: 860px) 220px, (max-width: 1708px) 23vw, 400px"
                    alt=""
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="dk-wrap dk-craft" aria-labelledby="craft-title">
        <h2 id="craft-title">From mockups to working apps.</h2>
        <p className="dk-body-lead">
          I used to hand off a design and wait for a build. Now I describe what I want to AI, then{" "}
          <strong className="dk-brush">try it in the app</strong> and refine the details.
        </p>
        <div className="dk-craft-grid">
          <Link href="/portfolio/nametag">
            <Artwork src="/images/portfolio/nametag/ds-components.avif" alt="The Nametag component library in Figma" sizes="(max-width: 730px) 90vw, 30vw" />
            <h3>Design systems <ArrowUpRight /></h3>
            <p>At Nametag I shared one set of components across web and Android. I made a second set for iOS.</p>
          </Link>
          <Link href="/portfolio/orpheus">
            <Artwork src="/images/portfolio/orpheus/cover.avif" alt="A fresco in the Orpheus digital archive on desktop and mobile" sizes="(max-width: 730px) 90vw, 30vw" />
            <h3>Digital humanities <ArrowUpRight /></h3>
            <p>On Orpheus I designed a digital archive that reads from left to right in English and right to left in Arabic.</p>
          </Link>
          <Link href="/products/rankdat">
            <Artwork src="/images/portfolio/rankdat/rankdat-poster.avif" alt="Rankdat’s country rankings" sizes="(max-width: 730px) 90vw, 30vw" />
            <h3>Open data <ArrowUpRight /></h3>
            <p>I used to design tools for finding government data. With Rankdat I built my own way to compare countries, from recycling rates to public trust.</p>
          </Link>
        </div>
        <p className="dk-body-lead">
          I’ve also built <Link href="/products/stylespin">StyleSpin</Link> to turn clothing photos into fashion videos
          and <Link href="/products/donotstay">DoNotStay</Link> to find the hotel reviews worth reading before you book.
        </p>
      </section>
      <Toolbelt />
      <Endorsement name="Chris Thelwell" />
    </Frame>
  );
}
