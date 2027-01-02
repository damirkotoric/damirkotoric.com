import { Heading } from "@/components/practice/heading";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HIRE_LABEL } from "@/data/offer";
import Link from "@/components/route-link";
import { ProjectPreview } from "@/components/practice/project-messages";
import { Timeline } from "./timeline";
import { Frame } from "@/components/practice/frame";
import { Outcomes } from "@/components/practice/outcomes";
import { AboutLoop } from "@/components/practice/about-loop";
import { Endorsement } from "@/components/practice/quotes";
import { StructuredData, author } from "@/lib/practice-schema";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME, PERSON_ID, SITE_URL, socials } from "@/data/socials";

export const metadata = pageMetadata({
  title: "About Damir Kotorić — Product Designer Who Builds",
  description:
    "I’ve designed products since 2009 and worked remotely since 2018. Here’s how I got from designing and coding websites to building my own apps.",
  path: "/about",
  image: { url: "/images/share/about.jpg", width: 1200, height: 630, alt: FULL_NAME + " at work" },
});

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
          <Heading as="h1">Hi, I’m Damir.</Heading>
          <p className="dk-body-lead">
            I’ve been designing products <strong className="dk-brush">since 2009</strong>. I help founders{" "}
            <span className="inline-block"><Link className="underline underline-offset-4" href="/mvp-development">launch their first app</Link>,</span>{" "}
            <span className="inline-block"><Link className="underline underline-offset-4" href="/product-redesign">redesign an existing one</Link>,</span> and{" "}
            <Link className="inline-block underline underline-offset-4" href="/business-process-automation-services">cut costs</Link> by automating repetitive work with&nbsp;AI.
          </p>
          <p className="dk-body-lead">
            I’ve worked remotely since 2018, collaborating with people across Europe, Australia and North America.
          </p>
          <div className="dk-actions">
            <Link nearby href="/contact" className="dk-button">
              {HIRE_LABEL} <ArrowUpRight />
            </Link>
            <a className="dk-text-link" href={socials.linkedIn} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight />
            </a>
          </div>
        </div>
        <AboutLoop />
      </section>
      <Outcomes />
      <Timeline />
      <section className="dk-mist" id="working-together">
        <div className="dk-wrap dk-section dk-remote dk-remote-sample">
          <div>
            <Heading as="h2">Working across time zones.</Heading>
            <p className="dk-body-lead">
              I meet with my teammates every week. In between, I share short updates in Slack with a link to the latest build.
            </p>
            <Link nearby className="dk-text-link" href="/services/week-one">
              See what I’d build in a week <ArrowRight />
            </Link>
          </div>
          <ProjectPreview prototype />
        </div>
      </section>
      <Endorsement name="Chris Thelwell" />
    </Frame>
  );
}
