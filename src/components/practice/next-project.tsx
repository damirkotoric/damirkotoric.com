import { ArrowRight } from "lucide-react";
import Link from "@/components/route-link";
import { getImageDimensions } from "@/lib/image-dimensions";
import type { PortfolioProject } from "@/lib/portfolio-data";
import { Artwork } from "./artwork";
import { BeyondWordsArt } from "./beyondwords-art";
import { Heading } from "./heading";
import "./next-project.css";

const introductions: Record<string, string> = {
  "booking-com": "In checkout tests, people tapped Pay expecting one more chance to review their booking.",
  harvard: "I spent a week in Giza testing an app that brought the original colours back to ancient carvings.",
  envato: "Years before AI prototyping tools, we sketched a landing page and shipped it in five days.",
  beyondwords: "I designed a voice editor that lets publishers turn written articles into audio.",
  nametag: "I was the sole designer on a browser extension that grew from a prototype to 60,000 users.",
  "nsw-climate-data-portal": "How do you pick out one region’s climate records from petabytes of data?",
  brokerengine: "I spent three years redesigning how mortgage brokers manage applications across 15 stages.",
  "gsq-open-data-portal": "I designed a map that helps geologists find and download field surveys across Queensland.",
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

export function NextProject({ project, intro }: { project: PortfolioProject; intro?: string }) {
  const { slug, title, year, ogImage } = project;
  const image = slug === "oracy" ? "/images/portfolio/oracy/app.avif" : ogImage.src;
  return (
    <nav className="dk-wrap dk-project-next" aria-label="Next project">
      <Link nearby href={"/portfolio/" + slug}>
        <div>
          <span>Next project · {year}</span>
          <Heading as="h2">{slug === "harvard" ? "Harvard’s Giza Project" : title}</Heading>
          <p>{intro ?? introductions[slug] ?? project.description}</p>
          <span className="dk-round-link" aria-hidden="true"><ArrowRight /></span>
        </div>
        <div className="dk-project-next-art">
          {slug === "beyondwords" ? <BeyondWordsArt /> : (
            <Artwork
              src={image}
              {...getImageDimensions(image)}
              alt=""
              sizes="(max-width:755px) 90vw, (max-width:1700px) 46vw, 785px"
            />
          )}
        </div>
      </Link>
    </nav>
  );
}
