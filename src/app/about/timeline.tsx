import { ArrowUpRight } from "lucide-react";
import Link from "@/components/route-link";
import { Artwork } from "@/components/practice/artwork";
import { SectionHead } from "@/components/practice/frame";
import { Heading } from "@/components/practice/heading";
import "./timeline.css";

function Print({ name, height }: { name: string; height: number }) {
  return (
    <Artwork
      src={`/images/keepsakes/${name}.webp`}
      width={800}
      height={height}
      sizes="(max-width: 850px) 170px, 300px"
      alt=""
    />
  );
}

function Cassette() {
  return (
    <svg viewBox="0 0 320 204" fill="none">
      <defs>
        <linearGradient id="tape-shell" x2="1" y2="1">
          <stop stopColor="#565264" /><stop offset=".5" stopColor="#292732" /><stop offset="1" stopColor="#17151b" />
        </linearGradient>
        <linearGradient id="tape-label" x2="1" y2=".3">
          <stop stopColor="#f3efff" /><stop offset="1" stopColor="#c9bef4" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="316" height="200" rx="14" fill="url(#tape-shell)" stroke="#15121e" strokeWidth="3" />
      <rect x="14" y="14" width="292" height="138" rx="10" fill="url(#tape-label)" />
      <g fill="#231c35" fontWeight="700">
        <text x="29" y="48" fontSize="24" letterSpacing="-1">BeyondWords</text>
        <text x="263" y="46" fontSize="14">A</text>
      </g>
      <rect x="254" y="27" width="28" height="26" rx="4" stroke="#231c35" strokeWidth="2" />
      <path d="M14 78H306 M14 93H306 M14 108H306" stroke="#7d63de" strokeWidth="11" />
      <rect x="53" y="62" width="214" height="62" rx="31" fill="#22202a" stroke="#f4efff" strokeWidth="3" />
      <rect x="119" y="78" width="82" height="30" rx="4" fill="#66646c" stroke="#090810" strokeWidth="3" />
      <path d="M120 79H151Q156 93 151 107H120ZM200 79H190Q185 93 190 107H200Z" fill="#382926" />
      {[85, 235].map(x => (
        <g key={x}>
          <circle cx={x} cy="93" r="18" stroke="#cfcdd5" strokeWidth="5" />
          <circle cx={x} cy="93" r="13" stroke="#faf9ff" strokeWidth="6" strokeDasharray="6 7.61" />
        </g>
      ))}
      <path d="M74 201L83 161H237L246 201Z" fill="url(#tape-shell)" stroke="#100f15" strokeWidth="2" />
      {[99, 121, 199, 221].map(x => <circle key={x} cx={x} cy="186" r="6" fill="#100f15" stroke="#666471" />)}
      {[10, 310].map(x => <path key={x} d={`M${x} 10v0m0 184v0`} stroke="#c6c4cc" strokeWidth="6" strokeLinecap="round" />)}
    </svg>
  );
}

const milestones = [
  {
    year: "2013–2016",
    title: "Envato",
    slug: "envato",
    story: "I spent two and a half years at Envato. What stuck with me was the pace of a design sprint. We took the Layers landing page from a sketch to a live site in five days.",
    art: <Print name="sprint" height={775} />,
  },
  {
    year: "2016",
    title: "General Assembly",
    slug: "teaching-at-general-assembly",
    story: "Nigel Quinlan and I taught UX to 18 students in Melbourne. A few weeks after I showed them how to run a design sprint, I got to watch them run their own.",
    art: <Print name="assembly" height={802} />,
  },
  {
    year: "2016–2017",
    title: "creative.ai",
    slug: "creative-ai",
    story: "Could you make a poster just by describing it? I joined a team in Berlin to find out. One of our experiments was Ideaverse, a prototype for exploring the connections between ideas.",
    art: <Print name="ideaverse" height={800} />,
  },
  {
    year: "2017–2018",
    title: "Booking.com",
    slug: "booking-com",
    story: <>I led design for mobile payments, accessibility and performance. On the side, my friend and teammate Cipriano Freitas and I built <Link href="/portfolio/oracy">Oracy</Link>, a player for free audiobooks.</>,
    art: <Print name="booking" height={787} />,
  },
  {
    year: "2018–2020",
    title: "Archimedes Digital",
    slug: "harvard",
    story: <>I went remote in 2018. For Harvard’s Giza Project, I spent a week in Cairo testing how an app could bring the colour back to ancient carvings inside the tombs. I also designed <Link href="/portfolio/orpheus">Orpheus</Link>, a digital archive you can browse in English or Arabic.</>,
    art: <Print name="giza" height={461} />,
  },
  {
    year: "2020",
    title: "Link Digital",
    slug: "nsw-climate-data-portal",
    story: <>I worked on two open data projects in Australia. One helped researchers find climate data for their part of New South Wales. The other put <Link href="/portfolio/gsq-open-data-portal">Queensland’s geological surveys</Link> on a map.</>,
    art: <Print name="map" height={712} />,
  },
  {
    year: "2021–2024",
    title: "BrokerEngine",
    slug: "brokerengine",
    story: "A mortgage application goes through 15 stages. I spent three years working with the founders and engineers to help brokers keep track of dozens of applications at once.",
    art: <Print name="folder" height={677} />,
  },
  {
    year: "2022–2023",
    title: "Nametag",
    slug: "nametag",
    story: "Around the same time, I was the sole designer at Nametag. Our browser extension let people show off their digital collections on Twitter and Discord. I saw it grow from an early prototype to 60,000 users.",
    art: <div className="dk-name-sticker">Hello<small>my name is</small><span>Damir</span></div>,
  },
  {
    year: "2024",
    title: "BeyondWords",
    slug: "beyondwords",
    story: "I found my way back to audio at BeyondWords. I designed the tools publishers use to turn articles into audio and see how long people listen.",
    art: <Cassette />,
  },
  {
    year: "Now",
    title: "My own apps",
    slug: null,
    story: <>Years after Oracy, I built <Link href="/products/beamy">Beamy</Link> for the audiobooks I own. I came back to open data with <Link href="/products/rankdat">Rankdat</Link>, a way to compare countries. I’ve also built <Link href="/products/donotstay">DoNotStay</Link> to spot recurring complaints in hotel reviews and <Link href="/products/stylespin">StyleSpin</Link> for clothing sellers.</>,
    art: (
      <div className="dk-audiobook">
        <Artwork src="/images/studio/gatsby.jpg" width={469} height={688} alt="" />
        <Artwork src="/images/studio/beamy-iphone-player.jpg" width={1206} height={2622} sizes="125px" alt="" />
      </div>
    ),
  },
];

export function Timeline() {
  return (
    <section id="along-the-way" className="dk-wrap dk-section">
      <SectionHead title="Along the way" more="All work" href="/portfolio" />
      <ol className="dk-history">
        {milestones.map(({ year, title, slug, story, art }, index) => (
          <li key={title}>
            {index < milestones.length - 1 && (
              <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0 0 C0 56 100 44 100 100" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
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
            <Link
              className="dk-keepsake"
              data-piece={slug}
              href={slug ? `/portfolio/${slug}` : "/products/beamy"}
              aria-label={slug ? title : "Beamy"}
              tabIndex={-1}
            >
              {art}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
