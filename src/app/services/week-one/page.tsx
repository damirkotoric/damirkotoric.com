import { readFile } from "node:fs/promises";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Heading } from "@/components/practice/heading";
import { DetailLink } from "@/components/practice/detail-link";
import { HIRE_LABEL } from "@/data/offer";
import Link from "@/components/route-link";
import { FULL_NAME, SITE_URL, PERSON_ID } from "@/data/socials";
import { Breadcrumb, Frame } from "@/components/practice/frame";
import { Channel, Day, Message, BriefMessage, DesignMessage, LaunchMessage, projectDays } from "@/components/practice/project-messages";
import { Record, Sleeve } from "@/components/practice/record";
import { StructuredData, author } from "@/lib/practice-schema";
import { pageMetadata } from "@/lib/page-metadata";
import { Handover } from "./handover";
import { AlbumPage, LaunchDesk, Release, Timeline } from "./deliverables";
import "./week.css";

const path = "/services/week-one";
const title = "A week in Slack";
const description = "Spend a week with Damir Kotorić and a fictional record label. Try the album page and see one release date update the shop, newsletter and Instagram artwork.";

export const metadata = pageMetadata({
  title: title + " — Design and automation with " + FULL_NAME,
  description,
  path,
  image: {
    url: "/images/share/week-one.jpg",
    width: 1200,
    height: 630,
    alt: "A week in Slack. The sleeve and vinyl record for Undertow by Mira Vale.",
  },
});

const stages = [
  ...projectDays.map(({ id, name, date }) => ({ id, name, day: date.split(",")[0] })),
  { id: "handover", name: "Launch checklist", day: "Friday" },
];

export default async function SampleProject() {
  const file = "/media/week/release-checklist.txt";
  const text = await readFile(process.cwd() + "/public" + file, "utf8");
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
        <header className="dk-timeline-intro">
          <div>
            <Breadcrumb section="Services" />
            <Heading as="h1">A week in Slack.</Heading>
            <p className="dk-body-lead">
              Here’s how I’d help an indie label launch a record.{" "}
              <strong className="dk-brush">Change the date once</strong> and the shop, newsletter and Instagram artwork all update.
            </p>
            <a className="dk-button" href="#build">Try the automation <ArrowDown /></a>
          </div>
          <a href="#prototype" className="lt-feature" aria-label="Try the album page for Undertow by Mira Vale">
            <Record large />
          </a>
        </header>
        <div className="dk-project-log">
          <Timeline stages={stages} />
          <Release>
            <Channel>
              <section id="audit" className="dk-update">
                <Day>{projectDays[0].date}</Day>
                <Message client="Label manager" at="9:08 AM">
                  <p>Hey Damir, our last pressing ran late. I changed the date in the shop but missed the newsletter. We spent release day answering “Where’s my record?” emails.</p>
                  <p>Can we avoid that with Mira’s album? Here’s what we’ve got so far.</p>
                </Message>
                <div className="dk-attachment">
                  <div className="lt-brief">
                    <div aria-hidden="true"><Sleeve /></div>
                    <div>
                      <span>Low Tide Records</span>
                      <h2>Undertow</h2>
                      <p>Mira Vale</p>
                      <dl>
                        <div><dt>Release</dt><dd>14 May</dd></div>
                        <div><dt>Black vinyl</dt><dd>£24</dd></div>
                        <div><dt>Red vinyl</dt><dd>£28</dd></div>
                      </dl>
                    </div>
                  </div>
                </div>
                <BriefMessage />
                <Message client="Label manager" at="11:05 AM">
                  <p>I do. I’d like to check all three drafts before we announce anything.</p>
                </Message>
              </section>
              <section id="prototype" className="dk-update">
                <Day>{projectDays[1].date}</Day>
                <DesignMessage />
                <div className="dk-attachment">
                  <AlbumPage />
                </div>
                <div id="research">
                  <Message client="Label manager" at="3:21 PM">
                    <p>Love the red. I had to hunt for the shipping date on my phone, though. Could we put it next to the price?</p>
                  </Message>
                </div>
                <Message at="3:34 PM">
                  <p>Done. I’ll pull that same date into the email and the artwork.</p>
                </Message>
              </section>
              <section id="build" className="dk-update">
                <Day>{projectDays[2].date}</Day>
                <LaunchMessage />
                <div className="dk-attachment" id="system">
                  <LaunchDesk />
                </div>
                <Message client="Label manager" at="1:12 PM">
                  <p>What if the plant moves the date again after I’ve approved it?</p>
                </Message>
              </section>
              <section id="handover" className="dk-update">
                <Message at="1:23 PM">
                  <p>All three drafts come back to you for approval. I’ve locked the downloads until you’ve checked the new date.</p>
                  <p>Here’s the checklist I’d use before connecting this to your live accounts.</p>
                </Message>
                <div className="dk-attachment">
                  <Handover file={file} text={text} />
                </div>
              </section>
            </Channel>
          </Release>
        </div>
        <section className="dk-week-offer">
          <Heading as="h2">What would we tackle first?</Heading>
          <p className="dk-body-lead">I work remotely with your team three days a week. Send me a screen, a customer question or a task you keep doing by hand.</p>
          <div className="dk-actions">
            <Link href="/contact" nearby className="dk-button">{HIRE_LABEL} <ArrowUpRight /></Link>
            <DetailLink detail="trial" className="dk-text-link">Pricing &amp; trial <ArrowRight /></DetailLink>
          </div>
        </section>
      </div>
    </Frame>
  );
}
