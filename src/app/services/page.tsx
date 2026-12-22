import { Heading } from "@/components/practice/heading";
import Link from "@/components/route-link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ServiceList, Retainer, CommonQuestions } from "@/components/practice/engagement";
import { Frame } from "@/components/practice/frame";
import { Endorsement } from "@/components/practice/quotes";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME, SITE_URL, PERSON_ID } from "@/data/socials";
import { services, serviceKeys } from "@/data/services";
import { StructuredData, author } from "@/lib/practice-schema";
import { ProjectPreview } from "@/components/practice/project-messages";
import { Platforms } from "@/components/practice/platforms";
import { automationOffer, DAYS, HIRE_LABEL, offerSchema } from "@/data/offer";

export const metadata = pageMetadata({
  title: "Product design and app development services — " + FULL_NAME,
  description:
    "Hire Damir Kotorić by the month for product design, development and workflow automation.",
  path: "/services",
  image: {
    url: "/images/share/services.jpg",
    width: 1200,
    height: 630,
    alt: "Product design and app development with Damir Kotorić",
  },
});

export default function Services() {
  return (
    <Frame>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            author,
            {
              "@type": "OfferCatalog",
              name: "Product design and app development services",
              url: SITE_URL + "/services",
              itemListElement: serviceKeys.map((k) => ({
                ...(k === "automation" ? automationOffer : offerSchema),
                itemOffered: {
                  "@type": "Service",
                  name: services[k].name,
                  url: SITE_URL + services[k].path,
                  provider: { "@id": PERSON_ID },
                },
              })),
            },
          ],
        }}
      />
      <section className="dk-wrap dk-services-intro">
        <div className="dk-pagehead">
          <p className="dk-eyebrow">Services</p>
          <Heading as="h1">A working build every week.</Heading>
          <p className="dk-body-lead">
            I join your team remotely <strong className="dk-brush">{DAYS}</strong> on a monthly retainer.
            I design the product and use AI to build it. You can try each change before we ship it.
          </p>
          <div className="dk-actions">
            <Link nearby href="/contact" className="dk-button">
              {HIRE_LABEL} <ArrowUpRight />
            </Link>
            <Link nearby href="#pricing" className="dk-button dk-secondary">
              Pricing <ArrowDown />
            </Link>
          </div>
        </div>
        <ProjectPreview />
      </section>
      <Platforms />
      <ServiceList />
      <Retainer />
      <div className="dk-mist">
        <Endorsement name="Patrick O'Flaherty" />
      </div>
      <CommonQuestions />
    </Frame>
  );
}
