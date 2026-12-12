import type { Metadata } from "next";
import { KaboomLogo } from "@/app/kaboom/kaboom-logo";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

// The /kaboom share card, captured at 1200x630 to public/kaboom/og.jpg.
export default function KaboomOgImagePage() {
  return (
    <div
      className="dark relative flex h-[630px] w-[1200px] overflow-hidden bg-background"
      style={{ minWidth: 1200, minHeight: 630, maxWidth: 1200, maxHeight: 630 }}
    >
      {/* Left half: the wordmark on the night background, like the site card. */}
      <div className="relative z-10 flex w-1/2 flex-col justify-center pl-16 pr-10">
        <KaboomLogo className="w-full" />
        <p className="mt-8 text-[34px] font-semibold leading-tight tracking-tight text-foreground">
          Pixel artillery world tour
        </p>
        <p className="mt-2 text-[26px] font-medium tracking-tight text-muted-foreground">
          iPhone, iPad and Mac
        </p>
      </div>

      {/* Right half: the trailer poster, cropped to the wave, Fuji and the torii. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/kaboom/kaboom-poster.jpg"
        alt=""
        className="absolute inset-y-0 right-0 h-full w-1/2 object-cover"
        style={{ objectPosition: "60% 45%" }}
      />
    </div>
  );
}
