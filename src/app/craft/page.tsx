import { programme } from "@/data/films";
import { videoBytes } from "@/data/film-size.json";
import { FeaturedFilm } from "@/components/practice/featured-film";
import Image from "next/image";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { InkFilter } from "@/components/practice/artwork";
import { Frame } from "@/components/practice/frame";
import { LighthouseScores } from "@/components/practice/craft-link";
import { WatchBookmark } from "@/components/practice/watch-bookmark";
import { decisionList } from "@/data/decisions";
import { FULL_NAME, SITE_URL } from "@/data/socials";
import { getProjectBySlug } from "@/lib/portfolio-data";
import { projectShareImage } from "@/lib/share-images";
import { pageMetadata } from "@/lib/page-metadata";
import { Appearance, Previews, Ticket, Upload } from "./examples";
import "./craft.css";

export const metadata = pageMetadata({
  title: "Product design and development craft — " + FULL_NAME,
  description:
    "Eight habits I bring to product design and development, from testing on real devices to making apps work better on slow connections.",
  path: "/craft",
  image: {
    url: "/images/share/craft.jpg",
    width: 1200,
    height: 630,
    alt: "Little big details by Damir Kotorić. Fireworks over a lighthouse beside four scores of 100.",
  },
});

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
              I double the text size, interrupt an upload and try the controls with my other hand.
              Here are eight habits I bring to the products I design and build.
            </p>
          </div>
        </header>

        <section className="craft-beacon" id="lighthouse" aria-labelledby="audit">
          <InkFilter />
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
            <span className="dk-kicker">Google Lighthouse Audit</span>
            <h2 id="audit">What I check before launch.</h2>
            <p>
              I run key pages through Google Lighthouse, fix issues like oversized images and
              hard-to-read text, then test again. Here’s how my homepage scored out of 100.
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
            <small>One run in Chrome. Scores can vary slightly by device and connection.</small>
          </div>
        </section>

        <section className="craft-story" id="upload">
          <div className="craft-copy">
            <span className="dk-kicker">Interface States</span>
            <h2>What happens next?</h2>
            <p>
              I design what people see when a screen is empty, when it’s loading and when something
              goes wrong. If an upload fails, they can see what’s saved and retry just the missing files.
            </p>
          </div>
          <Upload />
        </section>

        <section className="craft-story craft-reverse" id="sharing">
          <div className="craft-copy">
            <span className="dk-kicker">Open Graph Metatags</span>
            <h2>Every page gets its own preview.</h2>
            <p>
              I use AI to automatically generate a custom image, title and description from each
              page’s content. That way, people can see what’s behind a link before they open it.
            </p>
            <Link href="/blog/seo-with-ahrefs-and-claude" className="dk-text-link">
              How I work on SEO <ArrowRight />
            </Link>
          </div>
          <Previews projects={previews} />
        </section>

        <section className="craft-story" id="accessibility">
          <div className="craft-copy">
            <span className="dk-kicker">Accessible Text Resizing</span>
            <h2>Room for larger text.</h2>
            <p>
              I double the text size and check that people can still read every label and reach
              every button. On a train ticket, that means a last-minute platform change stays in view.
            </p>
          </div>
          <Ticket />
        </section>

        <section className="craft-story craft-reverse" id="appearance">
          <div className="craft-copy">
            <span className="dk-kicker">Dark Mode</span>
            <h2>Let people choose.</h2>
            <p>
              I design and build dark mode for your product. People can switch between light and
              dark or follow their device settings. I check that text and controls are easy to see in both.
            </p>
          </div>
          <Appearance />
        </section>

        <section className="craft-story" id="measurement">
          <div className="craft-copy">
            <span className="dk-kicker">Usability Testing</span>
            <h2>What did you expect to happen?</h2>
            <p>
              I ask people to talk me through a task as they try a prototype. At Booking.com,
              some guests tapped Pay expecting a final review screen. A click count would have missed that.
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

        <section className="craft-story craft-reverse" id="watch-bookmark">
          <div className="craft-copy">
            <span className="dk-kicker">On-Device Testing</span>
            <h2>What does your finger hide?</h2>
            <p>
              I test touch controls on real devices, switching hands to see what’s hard to reach or
              easy to cover up. In Beamy, the bookmark switches sides so you can see it fill on either wrist.
            </p>
            <Link href="/products/beamy" className="dk-text-link">
              Explore Beamy <ArrowRight />
            </Link>
          </div>
          <WatchBookmark />
        </section>

        <section className="craft-story craft-reverse" id="performance">
          <div className="craft-copy">
            <span className="dk-kicker">Lazy Loading</span>
            <h2>Load the essentials first.</h2>
            <p>
              I load large files only when people need them, so they can get started even on a slow
              connection. These {programme.length} videos add up to {Math.round(videoBytes / 1_000_000)} MB.
              Each one loads when you press play.
            </p>
            <Link className="dk-text-link" href="/decisions" nearby>
              Explore {decisionList.length} design decisions <ArrowRight />
            </Link>
          </div>
          <FeaturedFilm lazy />
        </section>
      </div>
    </Frame>
  );
}
