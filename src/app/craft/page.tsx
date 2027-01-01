import { Heading } from "@/components/practice/heading";
import { FilmPoster } from "@/components/practice/film-poster";
import { ArchiveGallery } from "@/components/practice/decision-exhibits";
import { Watch } from "@/components/practice/watch";
import { archiveFilm } from "@/data/films";
import { filmSchema } from "@/lib/film-schema";
import { StructuredData } from "@/lib/practice-schema";
import { Platforms } from "@/components/practice/platforms";
import { Toolbelt } from "@/components/practice/toolbelt";
import { ProjectPreview } from "@/components/practice/project-messages";
import Image from "next/image";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { InkFilter } from "@/components/practice/artwork";
import { Frame } from "@/components/practice/frame";
import { LighthouseScores } from "@/components/practice/craft-link";
import { WatchBookmark } from "@/components/practice/watch-bookmark";
import { FULL_NAME, SITE_URL } from "@/data/socials";
import { getProjectBySlug } from "@/lib/portfolio-data";
import { projectShareImage } from "@/lib/share-images";
import { pageMetadata } from "@/lib/page-metadata";
import { Appearance, FeatureUpdate, Previews, Ticket, Upload } from "./examples";
import "./craft.css";

export const metadata = pageMetadata({
  title: "Product design and development craft — " + FULL_NAME,
  description:
    "How I design, build and launch products, with interactive examples of accessible layouts, multilingual interfaces and the updates I share with clients.",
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
      <StructuredData data={{ "@context": "https://schema.org", ...filmSchema(archiveFilm) }} />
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
            <p>Try a few of the things I check before launch. <a href="#upload">Retry a failed upload</a>, <a href="#accessibility">double the text size</a> on a train ticket or <a href="#watch-bookmark">switch wrists</a> on an Apple Watch.</p>
            <Link nearby className="dk-text-link" href="/decisions">
              See the decisions behind my work <ArrowRight />
            </Link>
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
            <Heading as="h2" id="audit">What I check before launch.</Heading>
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
            <Heading as="h2">What happens next?</Heading>
            <p>
              I design what people see when a screen is empty, when it’s loading and when something
              goes wrong. If an upload fails, they can see what’s saved and retry just the missing files.
            </p>
          </div>
          <Upload />
        </section>

        <section className="craft-story craft-reverse" id="internationalisation" tabIndex={-1}>
          <div className="craft-copy">
            <span className="dk-kicker">Internationalisation</span>
            <Heading as="h2">Right‑to‑left layouts.</Heading>
            <p>
              Orpheus helps archivists publish collections online. Switch from English or Greek
              to Arabic to see the whole layout change direction.
            </p>
            <div className="craft-archive-actions">
              <Watch slug={archiveFilm} variant="solid" anchor />
              <Link href="/work/orpheus#archive-layouts" className="dk-text-link">
                Compare full layouts <ArrowRight />
              </Link>
            </div>
          </div>
          <div id="archive-gallery" tabIndex={-1}>
            <ArchiveGallery />
          </div>
        </section>

        <section className="craft-story" id="accessibility">
          <div className="craft-copy">
            <span className="dk-kicker">Accessible Text Resizing</span>
            <Heading as="h2">Room for larger text.</Heading>
            <p>
              I double the text size and check that people can still read every label and reach
              every button. Enlarge the ticket. Can you still see the new platform without scrolling sideways?
            </p>
          </div>
          <Ticket />
        </section>

        <section className="craft-story craft-reverse" id="appearance">
          <div className="craft-copy">
            <span className="dk-kicker">Dark Mode</span>
            <Heading as="h2">Light or dark. Your call.</Heading>
            <p>
              Choose a look for this site, or let it follow your device. I check that text and
              controls are easy to see in both modes.
            </p>
          </div>
          <Appearance />
        </section>

        <Platforms>
          I design for mobile first. On Rankdat, the layout adapts from a single menu on a
          phone to separate export and embed buttons on a laptop.
        </Platforms>

        <section className="craft-story" id="measurement">
          <div className="craft-copy">
            <span className="dk-kicker">Usability Testing</span>
            <Heading as="h2">What did you expect to happen?</Heading>
            <p>
              At Booking.com, some travellers tapped Pay expecting one more chance to check their booking.
              I’d have missed that if I’d only counted who finished.
            </p>
          </div>
          <div className="craft-studies">
            <Link href="/craft/testing-the-pay-button" className="dk-text-link">
              <Image unoptimized src="/images/decisions/testing-the-pay-button.jpg" width={840} height={560} alt="" />
              <span><span className="dk-kicker">Booking.com</span>When will my card be charged?</span>
              <ArrowRight aria-hidden />
            </Link>
            <Link href="/craft/tree-test-or-first-click" className="dk-text-link">
              <Image unoptimized src="/images/decisions/tree-test-or-first-click.jpg" width={840} height={560} alt="" />
              <span><span className="dk-kicker">NSW Climate Data Portal</span>Why did people miss the link?</span>
              <ArrowRight aria-hidden />
            </Link>
          </div>
        </section>

        <section className="craft-story craft-reverse" id="watch-bookmark">
          <div className="craft-copy">
            <span className="dk-kicker">On-Device Testing</span>
            <Heading as="h2">What does your finger hide?</Heading>
            <p>
              I test touch controls on real devices, switching hands to see what’s hard to reach or
              easy to cover up. In Beamy, the bookmark switches sides so you can see it fill on either wrist.
            </p>
            <a className="dk-text-link" href="https://getbeamy.app/#apple-watch" target="_blank" rel="noopener noreferrer">
              Try Beamy’s Apple Watch preview <ArrowUpRight />
            </a>
          </div>
          <WatchBookmark />
        </section>

        <section className="craft-story" id="slack">
          <div className="craft-copy">
            <span className="dk-kicker">Project Updates in Slack</span>
            <Heading as="h2">See the work as it happens.</Heading>
            <p>
              I post regular updates in your Slack channel with annotated screenshots and working
              prototypes. You can see what changed, try it yourself and answer questions in the thread.
            </p>
            <Link href="/services/week-one" className="dk-text-link">
              Read the sample Slack conversation <ArrowRight />
            </Link>
          </div>
          <ProjectPreview />
        </section>

        <section className="craft-story craft-reverse" id="ai">
          <div className="craft-copy">
            <span className="dk-kicker">AI releases</span>
            <Heading as="h2">Would I switch?</Heading>
            <p>
              I follow these teams on X for news about their AI tools. Before switching, I’d give
              the new version a task where a small mistake matters. Can it tell the difference
              between a target date and a promise?
            </p>
            <Link href="/ai-integration-services#brief" className="dk-text-link">
              Check a draft against the call <ArrowRight />
            </Link>
          </div>
          <ul className="craft-sources" aria-label="AI updates on X">
            {[
              ["Anthropic", "AnthropicAI", "anthropic"],
              ["OpenAI", "OpenAI", "openai-mark"],
              ["Google Gemini", "GeminiApp", "gemini"],
            ].map(([name, handle, logo]) => (
              <li key={handle}>
                <a href={"https://x.com/" + handle} target="_blank" rel="noopener noreferrer">
                  <Image src={"/images/tools/tool-" + logo + ".svg"} width={38} height={38} alt="" />
                  <span>{name}<small>@{handle}</small></span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <Toolbelt />

        <section className="craft-story" id="seo">
          <div className="craft-copy">
            <span className="dk-kicker">SEO &amp; Keyword Research</span>
            <Heading as="h2">What do your customers search for?</Heading>
            <p>
              I use Ahrefs to find the phrases people search for when they’re ready to buy.
              I build pages around those searches to grow your organic traffic over time.
            </p>
            <Link href="/blog/seo-with-ahrefs-and-claude" className="dk-text-link">
              How I work on SEO <ArrowRight />
            </Link>
          </div>
          <figure className="craft-demo craft-keywords">
            <figcaption>
              <Image src="/images/tools/tool-ahrefs.svg" width={26} height={26} alt="" />
              Ahrefs estimates · Dec 2026
            </figcaption>
            <table>
              <thead>
                <tr>
                  <th scope="col">Keyword</th>
                  <th scope="col">Monthly searches</th>
                  <th scope="col">Difficulty (0–100)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">mvp development</th>
                  <td>1,200</td><td>33</td>
                </tr>
                <tr>
                  <th scope="row">mvp development <span className="dk-brush">services</span></th>
                  <td>1,900</td><td>7</td>
                </tr>
              </tbody>
            </table>
            <p>Adding “services” turned up a more popular search with less competition.</p>
          </figure>
        </section>

        <section className="craft-story craft-reverse" id="sharing">
          <div className="craft-copy">
            <span className="dk-kicker">Open Graph Metatags</span>
            <Heading as="h2">Every page gets its own preview.</Heading>
            <p>
              I use AI to automatically generate a custom image, title and description from each
              page’s content. That way, people can see what’s behind a link before they open it.
            </p>
          </div>
          <Previews projects={previews} />
        </section>

        <section className="craft-story" id="feature-updates">
          <div className="craft-copy">
            <span className="dk-kicker">Feature Update Videos</span>
            <Heading as="h2">Show people what’s new.</Heading>
            <p>
              I make short, vertical videos for social media. Here’s one I made for Beamy, my audiobook player. Open a bookmark and Beamy starts two seconds earlier so you hear the beginning of the line.
            </p>
            <a className="dk-text-link" href="https://getbeamy.app/changelog/bookmarks" target="_blank" rel="noopener noreferrer">
              Read the release notes <ArrowUpRight />
            </a>
          </div>
          <FeatureUpdate />
        </section>

        <section className="craft-story craft-reverse" id="performance">
          <div className="craft-copy">
            <span className="dk-kicker">Lazy Loading</span>
            <Heading as="h2">Load the essentials first.</Heading>
            <p>
              The next clip shows what happens when you skip too far in Beamy. At nearly 7 MB, it can take several seconds
              to download on a slow connection. I load the cover first so you can read the page straight away.
              The video downloads when you press play.
            </p>
          </div>
          <div className="dk-featured-film"><FilmPoster id="undo-audiobook-skips" lazy /></div>
        </section>
      </div>
    </Frame>
  );
}
