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
      sizes="(max-width: 850px) 170px, 220px"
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

function Cookie() {
  return (
    <svg viewBox="0 0 180 180" aria-hidden="true">
      <defs>
        <radialGradient id="biscuit" cx=".4" cy=".35" r=".66">
          <stop stopColor="#ffe19f" /><stop offset=".78" stopColor="#e7a653" /><stop offset="1" stopColor="#b45b24" />
        </radialGradient>
        <linearGradient id="chocolate" x2=".4" y2="1">
          <stop stopColor="#925333" /><stop offset=".48" stopColor="#4d2315" /><stop offset="1" stopColor="#28120e" />
        </linearGradient>
        <path id="cookie-edge" d="M108 7Q104 27 121 32Q118 54 143 55Q149 73 171 68C186 118 150 174 91 174C43 174 6 140 6 90C6 41 50 -3 108 7Z" />
      </defs>
      <use href="#cookie-edge" y="4" fill="#94471e" />
      <use href="#cookie-edge" fill="url(#biscuit)" />
      {[[45,47],[85,29],[72,72],[117,78],[32,93],[146,105],[89,113],[51,130],[111,145]].map(([x,y]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${y * 3})`}>
          <path d="M-9 -5Q-4 -13 6 -9L11 2Q9 12 -6 10L-11 4Z" fill="url(#chocolate)" stroke="#a65423" strokeWidth="1.5" />
          <circle cx="18" cy="6" r="2.5" fill="#97441c" />
          <circle cx="12" cy="15" r="1.5" fill="#ffd695" />
        </g>
      ))}
    </svg>
  );
}

const milestones = [
  {
    year: "Now",
    title: "My own apps",
    slug: null,
    artLink: { href: "/products/beamy", label: "Beamy" },
    story: <>I built <Link href="/products/beamy">Beamy</Link> to listen to my own audiobooks and <Link href="/products/rankdat">Rankdat</Link> to compare countries using public data. I’ve also built <Link href="/products/donotstay">DoNotStay</Link> to spot recurring complaints in hotel reviews and <Link href="/products/stylespin">StyleSpin</Link> to turn clothing photos into product shots.</>,
    art: (
      <div className="dk-audiobook">
        <Artwork src="/images/studio/gatsby.jpg" width={469} height={688} alt="" />
        <Artwork src="/images/studio/beamy-iphone-player.jpg" width={1206} height={2622} sizes="125px" alt="" />
      </div>
    ),
  },
  {
    year: "2024",
    title: "BeyondWords",
    slug: "beyondwords",
    story: "I led the design system work at BeyondWords, where publishers turn articles into audio. I also designed a dashboard that showed them how long people listened.",
    art: <Cassette />,
  },
  {
    year: "2022–2023",
    title: "Nametag",
    slug: "nametag",
    story: "I was the sole designer at Nametag. Our browser extension let people show off their digital collections on Twitter and Discord. I saw it grow from an early prototype to 60,000 users.",
    art: <div className="dk-name-sticker">Hello<small>my name is</small><span>Damir</span></div>,
  },
  {
    year: "2021–2024",
    title: "BrokerEngine",
    slug: "brokerengine",
    story: "A mortgage application goes through 15 stages. I spent three years working with the founders and engineers to help brokers keep track of dozens of applications at once.",
    art: <Print name="folder" height={677} />,
  },
  {
    year: "2020",
    title: "Link Digital",
    slug: "nsw-climate-data-portal",
    story: <>I worked on two open data projects in Australia. One helped researchers find climate data for their part of New South Wales. The other put <Link href="/portfolio/gsq-open-data-portal">Queensland’s geological surveys</Link> on a map.</>,
    art: <Print name="map" height={712} />,
  },
  {
    year: "2018–2020",
    title: "Archimedes Digital",
    slug: "harvard",
    story: <>I went remote in 2018. For Harvard’s Giza Project, I spent a week in Cairo testing how an app could bring the colour back to ancient carvings inside the tombs. I also designed <Link href="/portfolio/orpheus">Orpheus</Link>, a digital archive you can browse in English or Arabic.</>,
    art: <Print name="giza" height={461} />,
  },
  {
    year: "2017–2018",
    title: "Booking.com",
    slug: "booking-com",
    story: <>I led design for mobile payments, accessibility and performance. Years before Beamy, my friend and teammate Cipriano Freitas and I built <Link href="/portfolio/oracy">Oracy</Link>, a player for free audiobooks.</>,
    art: <Print name="booking" height={787} />,
  },
  {
    year: "2016–2017",
    title: "creative.ai",
    slug: "creative-ai",
    story: "Could you make a poster just by describing it? I joined a team in Berlin to find out. One of our experiments was Ideaverse, a prototype for exploring the connections between ideas.",
    art: <Print name="ideaverse" height={800} />,
  },
  {
    year: "2016",
    title: "General Assembly",
    slug: "teaching-at-general-assembly",
    story: "Nigel Quinlan and I taught UX to 18 students in Melbourne. A few weeks after I showed them how to run a design sprint, I got to watch them run their own.",
    art: <Print name="assembly" height={802} />,
  },
  {
    year: "2013–2016",
    title: "Envato",
    slug: "envato",
    story: "I spent two and a half years at Envato. What stuck with me was the pace of a design sprint. We took the Layers landing page from a sketch to a live site in five days.",
    art: <Print name="sprint" height={775} />,
  },
  {
    year: "2009–2013",
    title: "Choc Chip Digital",
    slug: null,
    story: "I spent four years at Choc Chip Digital. I’d design a website and then write the front-end code myself. I still do both today.",
    art: <Cookie />,
  },
  {
    year: "2009",
    title: "TSA Employment Plus",
    slug: null,
    story: "At Deakin University I studied how people interact with computers. The year after I graduated, I started work as a digital designer and developer at TSA Employment Plus.",
    art: <div className="dk-start-key" aria-hidden="true">Start <span>↵</span></div>,
  },
];

export function Timeline() {
  return (
    <section id="along-the-way" className="dk-wrap dk-section">
      <SectionHead title="Along the way" more="All work" href="/portfolio" />
      <ol className="dk-history">
        {milestones.map(({ year, title, slug, story, art, artLink }, index) => {
          const destination = slug ? { href: `/portfolio/${slug}`, label: title } : artLink;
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
                  data-piece={slug}
                  href={destination.href}
                  aria-label={destination.label}
                  tabIndex={-1}
                >
                  {art}
                </Link>
              ) : (
                <div className="dk-keepsake">{art}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
