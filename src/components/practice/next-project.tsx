import { ArrowRight } from "lucide-react";
import Link from "@/components/route-link";
import { projectDisplayTitle } from "@/data/projects";
import { getImageDimensions } from "@/lib/image-dimensions";
import type { PortfolioProject } from "@/lib/portfolio-data";
import { Artwork } from "./artwork";
import { Heading } from "./heading";
import "./next-project.css";

const introductions: Record<string, string> = {
  "booking-com": "In checkout tests, people tapped Pay expecting one more chance to review their booking.",
  harvard: "I tested an app in the tombs at Giza that shows how the painted carvings might once have looked.",
  envato: "Years before AI prototyping tools, we sketched a landing page and shipped it in five days.",
  beyondwords: "I designed a voice editor that lets publishers turn written articles into audio.",
  nametag: "I was the sole designer on a browser extension that grew from a prototype to 60,000 users.",
  "nsw-climate-data-portal": "How do you pick out one region’s climate records from petabytes of data?",
  brokerengine: "I redesigned how mortgage brokers track deals, assign tasks and follow up with clients.",
  "gsq-open-data-portal": "I researched, designed and tested a portal for geologists working everywhere from remote sites to city offices.",
  "boston-north-end": "We used augmented reality to tell the stories of immigrant families on the streets where they lived.",
  cosmitto: "I designed a marketplace where teams could find training and compare providers.",
  "creative-ai": "In 2016, I joined a team in Berlin to see if we could make a poster just by describing it.",
  krakatoa: "I designed a marketplace where players could inspect the details of a game skin before buying it.",
  oracy: "My friend Cipriano Freitas and I built a player for public domain audiobooks.",
  orpheus: "I designed a digital archive that reads left to right in English and right to left in Arabic.",
  "resell-calendar": "I designed a calendar for a resale community. Over 14,000 people signed up for its newsletter in the first year.",
  storyverse: "What if you could only read a story in the place where it happened?",
  "teaching-at-general-assembly": "I taught 18 students in Melbourne how to run a design sprint. A few weeks later, I watched them run their own.",
  "zhejiang-museum-ar": "We had a month to design an augmented reality tour before the museum opened its doors.",
};

// Positions are percentages of the stage. Some older exports contain several
// screens on one backdrop. Frame each one by its left, top and width in %.
type Screen = {
  file: string;
  left: number;
  top: number;
  width: number;
  crop?: [number, number, number];
  phone?: boolean;
};

function responsivePair(desktop: string, mobile: string): Screen[] {
  return [
    { file: desktop, left: 5, top: 11, width: 108 },
    { file: mobile, left: 55, top: 31, width: 35, phone: true },
  ];
}

const screens: Record<string, Screen[]> = {
  "gsq-open-data-portal": [
    { file: "gsq/gsq-ui-desktop.avif", left: 5, top: 10, width: 111 },
    { file: "gsq/gsq-ui-modal.avif", left: 21, top: 41, width: 93 },
  ],
  "nsw-climate-data-portal": responsivePair("nsw-cdp/nsw-cdp-ui-desktop.avif", "nsw-cdp/nsw-cdp-ui-mobile.avif"),
  krakatoa: responsivePair("krakatoa/desktop.avif", "krakatoa/mobile.avif"),
  "resell-calendar": responsivePair("resell-calendar/_desktop.avif", "resell-calendar/_mobile.avif"),
  "booking-com": [
    { file: "booking/booking-ui-1.avif", left: 5, top: 23, width: 35, phone: true },
    { file: "booking/booking-ui-3.avif", left: 73, top: 31, width: 35, phone: true },
    { file: "booking/booking-ui-2.avif", left: 37, top: 9, width: 38, phone: true },
  ],
  brokerengine: [{ file: "brokerengine/brokerengine-ui.avif", left: 5, top: 14, width: 116 }],
  beyondwords: [{ file: "beyondwords/beyondwords-ui.avif", left: 5, top: 14, width: 116 }],
  nametag: [
    { file: "nametag/_og.jpg", left: 5, top: 10, width: 130, crop: [5.3, 6.4, 89] },
    { file: "nametag/_og.jpg", left: 60, top: 27, width: 43, crop: [73.5, 27.5, 22.5], phone: true },
  ],
  cosmitto: [
    { file: "cosmitto/search.avif", left: 5, top: 12, width: 120, crop: [5.3, 8.5, 89] },
    { file: "cosmitto/search.avif", left: 58, top: 32, width: 35, crop: [76.6, 28, 19], phone: true },
  ],
  "creative-ai": [
    { file: "creative-ai/cover.avif", left: 12, top: 9, width: 110, crop: [8, 10.5, 84] },
    { file: "creative-ai/cover.avif", left: 5, top: 58, width: 116, crop: [5.3, 66.3, 89] },
  ],
  orpheus: [
    { file: "orpheus/cover.avif", left: 5, top: 10, width: 105, crop: [6.6, 12.5, 86.8] },
    { file: "orpheus/cover.avif", left: 64, top: 40, width: 38, crop: [76.6, 39.4, 19.4], phone: true },
  ],
  oracy: [
    { file: "oracy/app.avif", left: 9, top: 9, width: 40, crop: [11.8, 19.2, 26.3], phone: true },
    { file: "oracy/app.avif", left: 51, top: 22, width: 40, crop: [61.8, 19.2, 26.3], phone: true },
  ],
  storyverse: [
    { file: "storyverse/concept.avif", left: 5, top: 27, width: 34, crop: [10.1, 13, 23], phone: true },
    { file: "storyverse/concept.avif", left: 72, top: 20, width: 34, crop: [66.9, 13, 23], phone: true },
    { file: "storyverse/concept.avif", left: 36, top: 9, width: 37, crop: [38.6, 13, 23], phone: true },
  ],
};

function ProjectScreen({ screen }: { screen: Screen }) {
  const { file, left, top, width, crop, phone } = screen;
  const src = "/images/portfolio/" + file;
  const [x, y, cropWidth] = crop ?? [0, 0, 100];
  return (
    <span className={phone ? "dk-next-phone" : undefined} style={{ left: left + "%", top: top + "%", width: width + "%" }}>
      <Artwork
        src={src}
        {...getImageDimensions(src)}
        alt=""
        sizes={phone && !crop ? "(max-width:755px) 36vw, 290px" : "(max-width:755px) 105vw, 60vw"}
        style={{ width: 100 * (100 / cropWidth) + "%", transform: `translate(-${x}%, -${y}%)` }}
      />
    </span>
  );
}

export function NextProject({ project, intro }: { project: PortfolioProject; intro?: string }) {
  const { slug, title, ogImage } = project;
  const layers = screens[slug];
  return (
    <nav className="dk-wrap dk-project-next" aria-label="Next project">
      <Link nearby className={layers ? "dk-next-with-screens" : undefined} href={"/work/" + slug}>
        <div>
          <Heading as="h2">{slug === "harvard" ? "Harvard’s Giza Project" : projectDisplayTitle(title)}</Heading>
          <p>{intro ?? introductions[slug] ?? project.description}</p>
          <span className="dk-round-link" aria-hidden="true"><ArrowRight /></span>
        </div>
        {layers ? (
          <div className="dk-next-screens" data-project={slug} aria-hidden="true">
            {layers.map((screen) => <ProjectScreen key={screen.left} screen={screen} />)}
          </div>
        ) : (
          <div className="dk-project-next-art">
            <Artwork
              src={ogImage.src}
              {...getImageDimensions(ogImage.src)}
              alt=""
              sizes="(max-width:755px) 90vw, (max-width:1700px) 46vw, 785px"
            />
          </div>
        )}
      </Link>
    </nav>
  );
}
