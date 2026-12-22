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
import { decisions, decisionList } from "@/data/decisions";
import { FULL_NAME, SITE_URL } from "@/data/socials";
import { getProjectBySlug } from "@/lib/portfolio-data";
import { projectShareImage } from "@/lib/share-images";
import { pageMetadata } from "@/lib/page-metadata";
import { Appearance, Previews, Ticket, Upload } from "./examples";
import "./craft.css";

export const metadata = pageMetadata({
  title: "Product design and development craft — " + FULL_NAME,
  description:
    "What I check before launch, from Lighthouse scores and search previews to keyboard access and the six states of a file upload. Try the designs yourself.",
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
              What I look after when I design and build your product, from how it appears in search to
              how people retry a failed upload without starting over.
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
              I use Google Lighthouse to spot issues like images that slow down your site and text
              that’s too faint to read. Here’s how my homepage scored out of 100.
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
            <h2>One screen, six states.</h2>
            <p>
              Is the folder empty or still loading? A blank screen leaves people guessing. I design
              each state so they know what’s happening and what to do next.
            </p>
            <p>
              If one upload fails, I show which files are safe and let people retry just the one that failed.
            </p>
          </div>
          <Upload />
        </section>

        <section className="craft-story craft-reverse" id="sharing">
          <div className="craft-copy">
            <span className="dk-kicker">Open Graph Metatags</span>
            <h2>A first impression in one link.</h2>
            <p>
              I write page titles around what people search for. When someone shares a link in a group
              chat, I use Open Graph tags to give each page its own title, description and image.
            </p>
            <Link href="/blog/seo-with-ahrefs-and-claude" className="dk-text-link">
              How I work on SEO <ArrowRight />
            </Link>
          </div>
          <Previews projects={previews} />
        </section>

        <section className="craft-story" id="accessibility">
          <div className="craft-copy">
            <span className="dk-kicker">Text Resizing</span>
            <h2>Can you still catch the train?</h2>
            <p>
              Double the text size on this ticket. If the platform number disappears, a perfect
              accessibility score won’t get you home.
            </p>
          </div>
          <Ticket />
        </section>

        <section className="craft-story craft-reverse" id="appearance">
          <div className="craft-copy">
            <span className="dk-kicker">Colour Contrast</span>
            <h2>Light or dark?</h2>
            <p>
              I check contrast in both themes. Try either one across this site, or pick System to follow
              your device as it switches between day and night.
            </p>
          </div>
          <Appearance />
        </section>

        <section className="craft-story" id="measurement">
          <div className="craft-copy">
            <span className="dk-kicker">Usability Testing</span>
            <h2>Did it work?</h2>
            <p>
              In a Booking.com test, some travellers tapped Pay expecting one more review screen. Counting
              clicks alone would have mistaken confusion for success.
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
            <span className="dk-kicker">Apple Watch Wrist Orientation</span>
            <h2>{decisions["watch-bookmark"].title}</h2>
            <p>
              Hold the book cover in Beamy and a little bookmark fills up as you press. I put it
              just below the three dots so it had a short trip to the menu.
            </p>
            <p>
              Then I tried it on my Apple Watch. I wear it on my left wrist. My right index
              finger covered the very thing I was waiting to see.
            </p>
            <p>
              Now Beamy checks which wrist you wear your watch on. Left wrist, it fills on the
              left. Right wrist, it fills on the right. The trip to the menu can wait until
              you lift your finger.
            </p>
            <Link href="/products/beamy" className="dk-text-link">
              Explore Beamy <ArrowRight />
            </Link>
          </div>
          <WatchBookmark />
        </section>

        <section className="craft-story craft-reverse" id="performance">
          <div className="craft-copy">
            <span className="dk-kicker">On-Demand Video Loading</span>
            <h2>{Math.round(videoBytes / 1_000_000)} MB you didn’t download.</h2>
            <p>
              Browse all {programme.length} videos here. I load just the covers until you press play, so a
              slow connection won’t keep you waiting for videos you might never watch.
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
