import type { Metadata } from "next";
import Link from "next/link";
import { XLogo } from "@phosphor-icons/react/dist/ssr";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME, socials } from "@/data/socials";
import { KaboomLogo } from "./kaboom-logo";
import { WaitlistForm } from "./waitlist-form";

const TITLE = "Kaboom!! — pixel artillery world tour";
const DESCRIPTION =
  "Kaboom!! is a turn-based artillery game where every shot carves up a destructible pixel world. Join the waitlist for a world tour from Edo Japan to Bali to New York, on iPhone, iPad and Mac.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/kaboom",
  image: {
    url: "/kaboom/og.jpg",
    width: 1200,
    height: 630,
    alt: "Kaboom!!: a pixel-art great wave and Mount Fuji from the game's Edo Japan stage",
  },
});

export default function KaboomPage() {
  return (
    // Always dark: the game's colours sit on a night background whatever the site theme.
    <div className="dark flex min-h-svh flex-col bg-background text-foreground lg:h-svh lg:flex-row">
      <section className="flex flex-1 flex-col px-6 py-12 sm:px-12 lg:w-1/2 lg:flex-none lg:px-16 xl:px-20">
        <div className="my-auto">
        <h1 className="mb-8">
          <KaboomLogo className="h-auto w-full max-w-[min(100%,34rem)]" />
        </h1>
        <p className="mb-8 max-w-md text-lg lg:max-w-none text-muted-foreground">
          A turn-based artillery game where every shot carves up a destructible pixel
          world. Take the fight on a world tour from Edo Japan to Bali to New York, on
          iPhone, iPad and Mac.
        </p>
        <WaitlistForm />
        <p className="mt-8 text-sm text-muted-foreground">
          <a
            href={socials.x}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            <XLogo weight="bold" className="size-4" />
            Follow the build on X
          </a>
        </p>
        </div>
        <p className="pt-12 text-xs text-muted-foreground">
          A game by{" "}
          <Link href="/" className="underline-offset-4 transition-colors hover:text-foreground hover:underline">
            {FULL_NAME}
          </Link>
        </p>
      </section>

      <div className="relative order-first h-[60svh] shrink-0 overflow-hidden bg-black lg:order-none lg:h-auto lg:w-1/2">
        <video
          className="absolute inset-0 size-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/kaboom/kaboom-poster.jpg"
          aria-label="Kaboom!! gameplay trailer"
        >
          <source src="/kaboom/kaboom-trailer.webm" type="video/webm" />
          <source src="/kaboom/kaboom-trailer.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
