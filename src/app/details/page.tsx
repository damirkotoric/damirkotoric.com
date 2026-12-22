import { Heading } from "@/components/practice/heading";
import Image from "next/image";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FULL_NAME } from "@/data/socials";
import { Frame } from "@/components/practice/frame";
import { ThemeButton } from "@/components/practice/navigation";
import { Listening } from "@/components/practice/listening";
import { pageMetadata } from "@/lib/page-metadata";

// Unlisted design notebook. Keep these original fragment URLs working for review.
export const metadata = {
  ...pageMetadata({
    title: "The small things — " + FULL_NAME,
    description: "How I think about discovery, accessibility and recovery in the products I build.",
    path: "/details",
  }),
  robots: { index: false, follow: false },
};
export default function Details() {
  return (
    <Frame>
      <header className="dk-wrap dk-pagehead">
        <p className="dk-eyebrow">Design notebook</p>
        <Heading as="h1">The small things.</Heading>
        <p className="dk-body-lead">
          The first thing someone sees might be a link in a group chat. The last thing they remember might be
          whether they could fix a mistake. A few details I look for on both sides of the launch.
        </p>
      </header>
      <div className="dk-wrap dk-notebook">
        <section id="share-cards">
          <div>
            <Heading as="h2">Before the first click.</Heading>
            <p>
              I give a shared link the same attention as the first screen. A colleague sending a case study
              should be able to see which project they’ve picked.
            </p>
            <Link nearby className="dk-text-link" href="/portfolio/booking-com">
              Open the case study <ArrowRight />
            </Link>
          </div>
          <Image
            alt="The social preview for my Booking.com case study"
            src="/images/share/booking-com.jpg"
            width={1200}
            height={630}
            unoptimized
          />
        </section>
        <section id="lighthouse">
          <Heading as="h2">On a slow connection.</Heading>
          <p>
            Start with the words and a still image. Wait for the visitor to press play before downloading a
            whole video. I use Lighthouse to spot problems, then try the page on a small screen, with motion
            reduced and with just a keyboard.
          </p>
        </section>
        <section id="sitemap">
          <Heading as="h2">Helping a crawler find it.</Heading>
          <div>
            <p>
              A useful page needs a route in from another page. I also generate the sitemap from the same data
              as the project index. If a draft is private it stays out of the list.
            </p>
            <a href="/sitemap.xml" className="dk-text-link">
              See the sitemap <ArrowRight />
            </a>
          </div>
        </section>
        <section id="dark-mode">
          <Heading as="h2">After dark.</Heading>
          <div>
            <p>
              I want the hierarchy to survive a change of theme. Notice the difference between the main type
              and captions, the shadows behind a screenshot and the contrast of the smallest icon.
            </p>
            <div className="dk-theme-demo">
              <ThemeButton /> Try the other colour scheme
            </div>
          </div>
        </section>
      </div>
      <div id="small-touches">
        <Listening />
      </div>
      <div className="dk-wrap dk-notebook">
        <section id="app-store">
          <div>
            <Heading as="h2">What if I lose my place?</Heading>
            <p>
              Two screens answer that question in Beamy. Undo takes you back after a slip.
              If you only notice later, you can find the spot in Places.
            </p>
            <a
              href="https://apps.apple.com/app/id6825644259"
              target="_blank"
              rel="noopener noreferrer"
              className="dk-text-link"
            >
              Beamy on the App Store <ArrowUpRight />
            </a>
          </div>
          <figure className="dk-store-demo">
            <Image
              unoptimized
              width={804}
              height={1748}
              src="/images/studio/appstore-undo.webp"
              alt="Undo in Beamy on iPhone"
            />
            <Image
              unoptimized
              width={804}
              height={1748}
              src="/images/studio/appstore-places.webp"
              alt="Bookmarks and recent places on iPhone"
            />
          </figure>
        </section>
        <section id="ab-testing">
          <Heading as="h2">After a release.</Heading>
          <div>
            <p>
              At Booking.com we tracked completed bookings, but also abandonment and requests for help. I want
              to know if the change fixed a problem or simply moved it to another team.
            </p>
            <Link nearby className="dk-text-link" href="/product-redesign">
              How I approach a redesign <ArrowRight />
            </Link>
          </div>
        </section>
      </div>
    </Frame>
  );
}
