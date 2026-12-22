import { ArrowUpRight } from "lucide-react";
import Link from "@/components/route-link";
import { Artwork, InkFilter } from "@/components/practice/artwork";
import { SectionHead } from "@/components/practice/frame";
import { Heading } from "@/components/practice/heading";
import "./timeline.css";

const milestones = [
  {
    year: "Now",
    title: "My own apps",
    slug: null,
    artLink: { href: "/products/beamy", label: "Beamy" },
    story: <>I built <Link href="/products/beamy">Beamy</Link> to listen to my own audiobooks and <Link href="/products/rankdat">Rankdat</Link> to compare countries using public data. I’ve also built <Link href="/products/donotstay">DoNotStay</Link> to spot recurring complaints in hotel reviews and <Link href="/products/stylespin">StyleSpin</Link> to turn clothing photos into product shots.</>,
    art: "beamy",
  },
  {
    year: "2024",
    title: "BeyondWords",
    slug: "beyondwords",
    story: "I led the design system work at BeyondWords, where publishers turn articles into audio. I also designed a dashboard that showed them how long people listened.",
    art: "cassette",
  },
  {
    year: "2022–2023",
    title: "Nametag",
    slug: "nametag",
    story: "I was the sole designer at Nametag. Our browser extension let people show off their digital collections on Twitter and Discord. I saw it grow from an early prototype to 60,000 users.",
    art: "nametag",
  },
  {
    year: "2021–2024",
    title: "BrokerEngine",
    slug: "brokerengine",
    story: "A mortgage application goes through 15 stages. I spent three years working with the founders and engineers to help brokers keep track of dozens of applications at once.",
    art: "mortgage",
  },
  {
    year: "2020",
    title: "Link Digital",
    slug: "nsw-climate-data-portal",
    story: <>I worked on two open data projects in Australia. One helped researchers find climate data for their part of New South Wales. The other put <Link href="/portfolio/gsq-open-data-portal">Queensland’s geological surveys</Link> on a map.</>,
    art: "map",
  },
  {
    year: "2018–2020",
    title: "Archimedes Digital",
    slug: "harvard",
    story: <>I went remote in 2018. For Harvard’s Giza Project, I spent a week in Cairo testing how an app could bring the colour back to ancient carvings inside the tombs. I also designed <Link href="/portfolio/orpheus">Orpheus</Link>, a digital archive you can browse in English or Arabic.</>,
    art: "giza",
  },
  {
    year: "2017–2018",
    title: "Booking.com",
    slug: "booking-com",
    story: "I led design for the mobile payments, accessibility and performance teams. Booking.com estimated the combined impact of our A/B tests at €35M a year.",
    art: "booking",
  },
  {
    year: "2016–2017",
    title: "creative.ai",
    slug: "creative-ai",
    story: "In 2016, years before ChatGPT and Claude went mainstream, I was prototyping AI tools with a team in Berlin. One used machine learning to turn a few keywords into a poster or a website.",
    art: "ideaverse",
  },
  {
    year: "2016",
    title: "General Assembly",
    slug: "teaching-at-general-assembly",
    story: "Nigel Quinlan and I taught UX to 18 students in Melbourne. A few weeks after I showed them how to run a design sprint, I got to watch them run their own.",
    art: "assembly",
  },
  {
    year: "2013–2016",
    title: "Envato",
    slug: "envato",
    story: "I spent 2.5 years at Envato. What stuck with me was the pace of a design sprint. We took the Layers landing page from a sketch to a live site in five days.",
    art: "sprint",
  },
  {
    year: "2009–2013",
    title: "Choc Chip Digital",
    slug: null,
    story: "I spent four years designing websites and writing the front-end code myself. I don’t write code anymore, but that experience still helps me judge what it’ll take to build a design.",
    art: "cookie",
  },
  {
    year: "2009",
    title: "TSA Employment Plus",
    slug: null,
    story: "At Deakin University I studied how people interact with computers. The year after I graduated, I started work as a digital designer and developer at TSA Employment Plus.",
    art: "start",
  },
];

export function Timeline() {
  return (
    <section id="along-the-way" className="dk-wrap dk-section">
      <InkFilter />
      <SectionHead title="Along the way" />
      <ol className="dk-history">
        {milestones.map(({ year, title, slug, story, art, artLink }, index) => {
          const destination = slug ? { href: `/portfolio/${slug}`, label: title } : artLink;
          const sketch = <Artwork src={`/images/timeline/${art}.webp`} width={440} height={320} alt="" />;
          return (
            <li key={title}>
              <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                {index > 0 && <path d="M0 0 C85 17 100 22 100 50" />}
                {index < milestones.length - 1 && (
                  <>
                    <path d="M100 50 C100 78 85 83 0 100" />
                    <path className="dk-history-rail" d="M0 0 C0 56 100 44 100 100" />
                  </>
                )}
              </svg>
              <span className="dk-history-date">{year}</span>
              <div className="dk-history-entry">
                {slug ? (
                  <Link href={`/portfolio/${slug}`}>
                    <Heading as="h3">{title}</Heading>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                ) : <Heading as="h3">{title}</Heading>}
                <p>{story}</p>
              </div>
              {destination ? (
                <Link
                  className="dk-keepsake"
                  href={destination.href}
                  aria-label={destination.label}
                  tabIndex={-1}
                >
                  {sketch}
                </Link>
              ) : (
                <div className="dk-keepsake">{sketch}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
