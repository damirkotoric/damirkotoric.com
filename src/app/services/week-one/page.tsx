import { readFile } from "node:fs/promises";
import { Heading } from "@/components/practice/heading";
import { DetailLink } from "@/components/practice/detail-link";
import { HIRE_LABEL } from "@/data/offer";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FULL_NAME, SITE_URL, PERSON_ID } from "@/data/socials";
import { Breadcrumb, Frame } from "@/components/practice/frame";
import { Watch } from "@/components/practice/watch";
import { Handover } from "./handover";
import { Channel, Day, Message, AuditMessage, PrototypeMessage, BuildMessage } from "@/components/practice/project-messages";
import { StructuredData, author } from "@/lib/practice-schema";
import { pageMetadata } from "@/lib/page-metadata";
import { Checkout, Study } from "./try";
import { AuditBoard, Timeline, ComponentLibrary, TestBuild } from "./deliverables";
import "./week.css";

const path = "/services/week-one";
const title = "A checkout redesign in Slack";
const description = "Follow a sample remote project with Damir Kotorić. Explore the product audit, compare prototypes and test a checkout with full payments and deposits.";

export const metadata = pageMetadata({
  title: title + " — How I work remotely — " + FULL_NAME,
  description,
  path,
  image: {
    url: "/images/share/week-one.jpg",
    width: 1200,
    height: 630,
    alt: "A sample Slack update with three annotated screens from a checkout audit",
  },
});

const stages = [
  {id:"audit", name:"Product audit", date:"Monday, 7 April"},
  {id:"prototype", name:"Interactive prototype", date:"Wednesday, 9 April"},
  {id:"research", name:"Research plan", date:"Friday, 11 April"},
  {id:"system", name:"Design system", date:"Monday, 14 April"},
  {id:"build", name:"Test build", date:"Wednesday, 16 April"},
  {id:"handover", name:"Handover", date:"Friday, 18 April"},
];

export default async function SampleProject() {
  const file = "/media/week/checkout-handover.txt";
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
              relatedLink: [
                SITE_URL + "/services",
                SITE_URL + "/work/booking-com",
                SITE_URL + "/decisions/testing-the-pay-button",
              ],
            },
          ],
        }}
      />
      <div className="dk-wrap dk-timeline">
        <header className="dk-timeline-intro">
          <Breadcrumb section="Services" />
          <Heading as="h1">A project in Slack.</Heading>
          <p className="dk-body-lead">A travel team asks why guests are surprised when their card is charged. Follow <strong className="dk-brush">two weeks of work</strong>. In week one, try two working prototypes. In week two, test the new checkout with full payments and deposits.</p>
          <p className="dk-origin">I wrote these sample messages around a finding from my <Link nearby href="/work/booking-com">research at Booking.com</Link>. The team is fictional and the checkout uses test cards.</p>
        </header>
        <div className="dk-project-log">
          <Timeline stages={stages} />
          <Channel>
            <section id="audit" className="dk-update">
              <Day>{stages[0].date}</Day>
              <Message client at="9:08 AM">
                <p>Morning Damir! We’ve had another guest ask why we took payment before they could check their booking. Can you take a look?</p>
              </Message>
              <AuditMessage />
              <div className="dk-attachment">
                <h2>Product audit</h2>
                <p>I used AI to group anonymised support messages, checked the originals and mapped them to the screens. Open the board to walk through it with me.</p>
                <AuditBoard />
              </div>
              <Message client at="11:05 AM">
                <p>Usually, yes. Some rooms only need a €45 deposit. People ask when we’ll take the balance, too.</p>
              </Message>
            </section>
            <section id="prototype" className="dk-update">
              <Day>{stages[1].date}</Day>
              <Message client at="11:25 AM">
                <p>Guests can see the dates and total on the form. Could we give them one last chance to check before we take payment?</p>
              </Message>
              <PrototypeMessage />
              <div className="dk-attachment">
                <h2>Two sample checkouts</h2>
                <p className="dk-origin">I made these examples for this walkthrough. The original Booking.com study inspired the question. Both versions use a test card.</p>
                <Checkout />
              </div>
              <Message client at="3:21 PM">
                <p>B makes the last step clearer to me. How would we find out if it helps guests too?</p>
              </Message>
            </section>
            <section id="research" className="dk-update">
              <Day>{stages[2].date}</Day>
              <Message at="9:34 AM">
                <p>I’d pause just before the last tap and ask what happens next. If someone expects another screen, we’ve learnt something we’d miss by counting completed bookings.</p>
                <p>Let’s start with full payments, then try deposits. I’ve written a short script for each.</p>
              </Message>
              <div className="dk-attachment">
                <h2>Research plan</h2>
                <Study />
                <div className="dk-research-links">
                  <Watch slug="testing-the-pay-button" variant="line" />
                  <Link nearby href="/decisions/testing-the-pay-button" className="dk-text-link">The original research <ArrowRight /></Link>
                </div>
              </div>
              <Message client at="11:18 AM">
                <p>I’ll set up the sessions. While we wait, can we use the same button for both rates?</p>
              </Message>
            </section>
            <section id="system" className="dk-update">
              <Day>{stages[3].date}</Day>
              <Message at="10:48 AM">
                <p>Yes. The button reads the amount due today from the booking. On a deposit it says <b>Pay €45 now</b>. The balance and its date sit just above it.</p>
                <p>I added the payment states to our design system. The button locks while we wait, so a second tap won’t send another request.</p>
              </Message>
              <div className="dk-attachment">
                <h2>Design system</h2>
                <ComponentLibrary />
              </div>
              <Message client at="12:20 PM">
                <p>What happens if the bank declines the card? I’d hate to have to enter everything again.</p>
              </Message>
            </section>
            <section id="build" className="dk-update">
              <Day>{stages[4].date}</Day>
              <BuildMessage />
              <div className="dk-attachment">
                <h2>Test build</h2>
                <TestBuild />
              </div>
              <Message client at="4:37 PM">
                <p>That works. Let’s have engineering check the payment logic before we put this in front of guests.</p>
              </Message>
            </section>
            <section id="handover" className="dk-update">
              <Day>{stages[5].date}</Day>
              <Message at="11:17 AM">
                <p>I’ve written up what to test before launch, including a slow connection and a double tap. The big question is still whether guests can explain what they’re about to pay.</p>
                <p>Once we’ve heard from them, we can decide whether to run a small live test.</p>
              </Message>
              <div className="dk-attachment">
                <h2>Handover</h2>
                <Handover file={file} text={text} />
              </div>
            </section>
          </Channel>
        </div>
        <section className="dk-week-offer">
          <Heading as="h2">What would we tackle first?</Heading>
          <p className="dk-body-lead">I work remotely with your team three days a week. Send me a screen, a customer question or a link to your product.</p>
          <div className="dk-actions">
            <Link href="/contact" nearby className="dk-button">{HIRE_LABEL} <ArrowUpRight /></Link>
            <DetailLink detail="trial" className="dk-text-link">Pricing &amp; trial <ArrowRight /></DetailLink>
          </div>
        </section>
      </div>
    </Frame>
  );
}
