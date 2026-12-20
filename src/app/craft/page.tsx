import { statSync } from "node:fs";
import { join } from "node:path";
import { programme, filmSource } from "@/data/films";
import { FeaturedFilm } from "@/components/practice/featured-film";
import Image from "next/image";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Frame } from "@/components/practice/frame";
import { LighthouseScores } from "@/components/practice/craft-link";
import { DecisionStrip, DecisionTitle } from "@/components/practice/decisions";
import { decisionList } from "@/data/decisions";
import { FULL_NAME, SITE_URL } from "@/data/socials";
import { getProjectBySlug } from "@/lib/portfolio-data";
import { projectShareImage } from "@/lib/share-images";
import { pageMetadata } from "@/lib/page-metadata";
import { Previews, Ticket, Upload } from "./examples";
import "./craft.css";

export const metadata = pageMetadata({
  title: "Product design and development craft — " + FULL_NAME,
  description:
    "What I check before launch, from Lighthouse scores and search previews to keyboard access and an upload that fails at 98%. Try the designs yourself.",
  path: "/craft",
  image: {
    url: "/images/share/craft.jpg",
    width: 1200,
    height: 630,
    alt: "Little big details by Damir Kotorić. Fireworks over a lighthouse beside four scores of 100.",
  },
});

// Compare the desktop cuts only. A visitor would never need both orientations.
const videoBytes = programme.reduce(
  (sum, id) => sum + statSync(join(process.cwd(), "public", filmSource(id))).size,
  0,
);

const previews = ["booking-com", "harvard", "beyondwords"].map((slug) => {
  const project = getProjectBySlug(slug)!;
  return {
    slug,
    name: project.title,
    title: project.seoTitle + " — " + FULL_NAME,
    description: project.description,
    image: projectShareImage(project),
  };
});

export default function Craft() {
  return (
    <Frame>
      <link
        rel="preload"
        as="image"
        href="/images/studio/lighthouse-640.webp"
        media="(max-width: 600px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/images/studio/lighthouse-1536.webp"
        media="(width > 600px)"
        fetchPriority="high"
      />
      <div className="dk-wrap dk-craft">
        <header className="craft-intro">
          <div>
            <h1>
              Little <span className="dk-brush">big</span> details.
            </h1>
            <p>
              What I look after when I design and build your product, from the first search result to the last
              2% of an upload.
            </p>
          </div>
          <Link className="dk-text-link" href="/decisions" nearby>
            Explore {decisionList.length} design decisions <ArrowRight />
          </Link>
        </header>

        <section className="craft-beacon" id="lighthouse" aria-labelledby="audit">
          <picture>
            <source media="(max-width: 600px)" srcSet="/images/studio/lighthouse-640.webp" />
            <Image
              src="/images/studio/lighthouse-1536.webp"
              width={1536}
              height={1024}
              alt=""
              unoptimized
              fetchPriority="high"
              loading="eager"
            />
          </picture>
          <div className="craft-result">
            <h2 id="audit">Four perfect scores.</h2>
            <p>
              When my homepage hit 100 in all four Google Lighthouse categories, Chrome set off fireworks.
            </p>
            <LighthouseScores />
            <a
              className="dk-text-link"
              href={"https://pagespeed.web.dev/analysis?url=" + encodeURIComponent(SITE_URL + "/")}
              target="_blank"
              rel="noopener noreferrer"
            >
              Test my homepage <ArrowUpRight />
            </a>
            <small>One run in Chrome. Scores vary by device and connection.</small>
          </div>
        </section>

        <section className="craft-story craft-reverse" id="performance">
          <div className="craft-copy">
            <h2>{Math.round(videoBytes / 1_000_000)} MB you didn’t download.</h2>
            <p>
              That’s how much space these {programme.length} videos take up on desktop. On a slow connection,
              even one could keep you waiting.
            </p>
            <p>
              I load a still image instead. Browse the whole collection and your browser won’t request a
              single second of video until you press play.
            </p>
          </div>
          <FeaturedFilm lazy />
        </section>

        <section className="craft-story" id="upload">
          <div className="craft-copy">
            <h2>The Wi-Fi drops at 98%.</h2>
            <p>You’ve uploaded 49 of 50 files. Should you have to start again?</p>
            <p>
              I design the whole sequence, from an empty folder to a full one. Here, you can retry just the
              file that failed. The other 49 stay put.
            </p>
            <Link
              href="/portfolio/gsq-open-data-portal#decision-a-queue-for-large-downloads"
              className="dk-text-link"
            >
              How I handled large downloads in Queensland <ArrowRight />
            </Link>
          </div>
          <Upload />
        </section>

        <section className="craft-story craft-reverse" id="sharing">
          <div className="craft-copy">
            <h2>Before the first click.</h2>
            <p>
              If you send three links to a colleague, they should be able to tell them apart. I design an Open
              Graph image for each page so the right project stands out in a busy chat.
            </p>
            <p>
              For search, I write titles and descriptions around what people actually look for. I also check
              that search engines can find the page, read it and identify the original URL.
            </p>
            <Link href="/blog/seo-with-ahrefs-and-claude" className="dk-text-link">
              How I work on SEO <ArrowRight />
            </Link>
          </div>
          <Previews projects={previews} />
        </section>

        <section className="craft-story" id="accessibility">
          <div className="craft-copy">
            <h2>Can you still catch the train?</h2>
            <p>
              Double the text size on a train ticket. If the platform number disappears, a perfect
              accessibility score won’t get you home.
            </p>
            <p>
              I pair automated checks with keyboard tests and zoom. I check contrast in both themes and make
              sure the message still makes sense without colour or motion.
            </p>
            <Link href="/decisions/semantic-colours" className="dk-text-link">
              How we named colours at BeyondWords <ArrowRight />
            </Link>
          </div>
          <Ticket />
        </section>

        <section className="craft-story craft-reverse" id="measurement">
          <div className="craft-copy">
            <h2>Did it work?</h2>
            <p>
              In a Booking.com prototype, travellers tapped Pay expecting one more chance to check their
              booking. The button was supposed to take their money.
            </p>
            <p>
              A tap alone would have looked like success. After launch, we checked completed bookings,
              abandonment and requests for help to see what changed for travellers.
            </p>
            <Link href="/decisions/testing-the-pay-button" className="dk-text-link">
              Try the payment test <ArrowRight />
            </Link>
          </div>
          <Link href="/decisions/testing-the-pay-button" className="craft-photo">
            <Image
              unoptimized
              src="/images/decisions/testing-the-pay-button.jpg"
              width={840}
              height={560}
              alt="Booking.com payment prototype. Try the payment test."
            />
          </Link>
        </section>

        <section className="craft-decisions dk-more-decisions" id="decisions">
          <DecisionTitle />
          <DecisionStrip ids={["undo-audiobook-skips", "camera-permission", "evidence-in-ai-reviews"]} />
        </section>
      </div>
    </Frame>
  );
}
