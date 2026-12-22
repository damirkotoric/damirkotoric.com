import { Heading } from "@/components/practice/heading";
import Link from "@/components/route-link";
import { ArrowRight } from "lucide-react";
import { Breadcrumb, Frame } from "@/components/practice/frame";
import { Byline, visibleQuotes } from "@/components/practice/quotes";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME } from "@/data/socials";
import { portfolioProjects } from "@/lib/portfolio-data";

export const metadata = pageMetadata({
  title: "Client and colleague testimonials — " + FULL_NAME,
  description:
    "Founders, designers, engineers and product owners on working with me at BrokerEngine, Booking.com, BeyondWords, Envato and more.",
  path: "/testimonials",
  image: {
    url: "/images/share/testimonials.jpg",
    width: 1200,
    height: 630,
    alt: "Working with " + FULL_NAME,
  },
});
const first = [
  "Craig Vaughan",
  "Patrick O'Flaherty",
  "Veniamin Kleshchenkov",
  "Fiorella Rizzà",
  "Bradley Zarich",
  "John Corlett",
];
const ordered = [...visibleQuotes].sort((a, b) => {
  const i = first.indexOf(a.name);
  const j = first.indexOf(b.name);
  return (i < 0 ? first.length : i) - (j < 0 ? first.length : j);
});
export default function Testimonials() {
  return (
    <Frame>
      <header className="dk-wrap dk-pagehead">
        <Breadcrumb section="About">Testimonials</Breadcrumb>
        <Heading as="h1">In their words.</Heading>
        <p className="dk-body-lead">
          {ordered.length} people I’ve worked with, from founders and product owners to designers and
          engineers.
        </p>
      </header>
      <section className="dk-wrap dk-voices" aria-label="Testimonials">
        {ordered.map((p) => {
          const project = portfolioProjects.find((t) => t.testimonialName === p.name);
          return (
            <figure key={p.name}>
              <blockquote>
                “{p.quote.split("*").map((text, i) => (i % 2 ? <em key={i}>{text}</em> : text))}”
              </blockquote>
              <figcaption>
                <Byline person={p} />
                {project && (
                  <Link href={"/portfolio/" + project.slug} className="dk-text-link" nearby>
                    {project.title} <ArrowRight />
                  </Link>
                )}
              </figcaption>
            </figure>
          );
        })}
      </section>
    </Frame>
  );
}
