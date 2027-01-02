import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Heading } from "@/components/practice/heading";
import { DetailLink } from "@/components/practice/detail-link";
import { HIRE_LABEL } from "@/data/offer";
import Link from "@/components/route-link";
import { FULL_NAME, SITE_URL, PERSON_ID } from "@/data/socials";
import { Breadcrumb, Frame } from "@/components/practice/frame";
import { Channel, Day, Message, PricingMessage, WebsiteMessage, SalesMessage, projectDays } from "@/components/practice/project-messages";
import { StructuredData, author } from "@/lib/practice-schema";
import { pageMetadata } from "@/lib/page-metadata";
import { Handover } from "./handover";
import { CabinBuilder } from "./builder";
import { SalesInbox } from "./inbox";
import { HeroCabin, Project, PricingAudit, Timeline } from "./deliverables";
import "./week.css";

const path = "/services/week-one";
const title = "What I’d build in a week";
const description = "Design and price a cabin, then process a batch of sales enquiries. A sample week of product design and automation with Damir Kotorić for a fictional cabin builder.";

export const metadata = pageMetadata({
  title: title + " — Design and automation with " + FULL_NAME,
  description,
  path,
  image: {
    url: "/images/share/week-one.jpg",
    width: 1200,
    height: 630,
    alt: "What I’d build in a week. Tarn Cabins, a sample project featuring a timber cabin by a mountain lake.",
  },
});

const stages = [
  ...projectDays.map(({ id, name, date }) => ({ id, name, day: date.split(",")[0] })),
  { id: "handover", name: "Handover", day: "Friday" },
];

export default function SampleProject() {
  return (
    <Frame className="dk-week" invite={false}>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            author,
            {
              "@type": "WebPage",
              url: SITE_URL + path,
              name: title,
              description,
              author: { "@id": PERSON_ID },
              isPartOf: { "@type": "WebSite", url: SITE_URL },
              relatedLink: [SITE_URL + "/services", SITE_URL + "/business-process-automation-services"],
            },
          ],
        }}
      />
      <div className="dk-wrap dk-timeline">
        <Project>
          <header className="dk-timeline-intro">
            <div>
              <Breadcrumb section="Services">Sample project</Breadcrumb>
              <Heading as="h1">What I’d build in a week.</Heading>
              <p className="dk-body-lead">
                I built a website where buyers can design a cabin and see the price as they go. It checks delivery costs and{" "}
                <strong className="dk-brush">drafts the proposal</strong> for the sales team.
              </p>
              <div className="dk-actions">
                <a className="dk-button" href="#planner">Design a cabin <ArrowDown /></a>
                <a className="dk-text-link" href="#system">Try the automation <ArrowDown /></a>
              </div>
            </div>
            <HeroCabin />
          </header>
          <div className="dk-project-log">
            <Timeline stages={stages} />
            <Channel>
              <section id="audit" className="dk-update">
                <Day>{projectDays[0].date}</Day>
                <Message client="Tarn Cabins" at="9:04 AM">
                  <p>We’ve got a week’s worth of enquiries sitting in the inbox. Half of them just want a ballpark price. By the time we’ve worked out delivery and put a proposal together, the serious buyers have gone quiet.</p>
                  <p>I’ve shared our floor plans, price lists and a few quotes. Where would you start?</p>
                </Message>
                <Message at="9:23 AM">
                  <p>Let’s give people a price before we ask for their email. I’ll start by running those quotes through your price list.</p>
                </Message>
                <PricingMessage />
                <div className="dk-attachment"><PricingAudit /></div>
                <Message client="Tarn Cabins" at="11:46 AM">
                  <p>That explains Miena. We paid the freight on that one. There’s another catch. Even if a job is close by, we can’t price delivery until we know a truck can get in.</p>
                </Message>
                <Message at="4:17 PM">
                  <p>I’ve split the cabin price from delivery. If access is tight or the buyer’s unsure, they’ll still see the cost of the build. Your team gets a request to check the route.</p>
                  <p>I’ve put the rates in one place, so a change to the freight cost carries through to every new estimate.</p>
                </Message>
              </section>
              <section id="prototype" className="dk-update">
                <Day>{projectDays[1].date}</Day>
                <Message at="9:48 AM">
                  <p>I’ve turned the drawings into interactive floor plans. Try extending the deck. You can see how much space you gain and what it adds to the price.</p>
                </Message>
                <WebsiteMessage />
                <div className="dk-attachment"><CabinBuilder /></div>
                <Message client="Tarn Cabins" at="1:08 PM">
                  <p>Our buyers usually have a number in mind. If I’m over budget, can I try the same options on a smaller cabin without starting over?</p>
                </Message>
                <Message at="3:56 PM">
                  <p>Yes. Choose “Compare models” and you’ll see all three with your extras and delivery included. The deck gets cheaper on a smaller cabin because it runs the length of the building.</p>
                  <p>Buyers can download the floor plan and an itemised estimate as a PDF, too.</p>
                </Message>
              </section>
              <section id="build" className="dk-update">
                <Day>{projectDays[2].date}</Day>
                <SalesMessage />
                <Message at="11:42 AM">
                  <p>Have a look at Jo’s enquiry. Her draft links to a version she can afford. At your current rates, she can keep both bedrooms and the rainwater tank by sticking with the standard deck.</p>
                </Message>
                <div className="dk-attachment" id="system"><SalesInbox /></div>
                <Message client="Tarn Cabins" at="12:14 PM">
                  <p>Eli filled in the form twice. Will he get two emails? And what happens when we’ve checked Rose’s driveway?</p>
                </Message>
                <Message at="12:36 PM">
                  <p>There’s one draft for Eli. The system checks his email and the full spec, so if he prices a different cabin we’ll keep both requests.</p>
                  <p>Open Rose’s enquiry and confirm the truck can get in. Her proposal will be in the next download.</p>
                </Message>
              </section>
              <section id="handover" className="dk-update">
                <Message at="4:02 PM">
                  <p>I’ve put the proposals, draft replies and a spreadsheet for your CRM in one download. Your team reviews everything before it goes out.</p>
                  <p>I’d try this on Monday’s enquiries alongside your usual process. We can check the prices match and time how long it takes to get back to buyers.</p>
                </Message>
                <div className="dk-attachment"><Handover /></div>
              </section>
            </Channel>
          </div>
        </Project>
        <section className="dk-week-offer">
          <Heading as="h2">What could I build for you?</Heading>
          <p className="dk-body-lead">I built this prototype for Tarn Cabins, a fictional business. I work with your team three days a week, designing what your customers see and automating the work behind it.</p>
          <div className="dk-actions">
            <Link href="/contact" nearby className="dk-button">{HIRE_LABEL} <ArrowUpRight /></Link>
            <DetailLink detail="trial" className="dk-text-link">Pricing &amp; trial <ArrowRight /></DetailLink>
          </div>
        </section>
      </div>
    </Frame>
  );
}
