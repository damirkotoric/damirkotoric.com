import { Metadata } from "next";
import { HeroStage } from "@/components/hero-stage";
import { Highlighter } from "@/components/ui/highlighter";
import { FULL_NAME, ROLE } from "@/data/socials";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function OgImagePage() {
  return (
    <div
      className="dark relative w-[1200px] h-[630px] bg-background flex overflow-hidden"
      style={{ minWidth: 1200, minHeight: 630, maxWidth: 1200, maxHeight: 630 }}
    >
      {/* Left half - Text content */}
      <div className="relative z-10 w-1/2 flex flex-col justify-center pl-16 pr-8">
        <h1 className="w-min text-[96px] font-bold leading-[1.0] text-foreground">
          {FULL_NAME}
        </h1>
        <p className="relative text-[28px] font-semibold text-muted-foreground mt-3 tracking-tight">
          <Highlighter color="var(--highlight)" delay={0} padding={[4, 16]} className="relative inline-block bg-transparent tracking-tight" activeClassName="text-highlight-foreground transition-colors">{ROLE}</Highlighter>
        </p>
      </div>

      {/* The homepage hero: Damir among the products he built. The scene is
          stretched over everything right of the name and only just bleeds off,
          so the pieces spread into the room; the bust stays the size it was. */}
      <div className="absolute inset-y-0 left-[420px] w-[800px]">
        {/* A still can't show the build: Rankdat as a bare wireframe, Stay caught mid-build. */}
        <HeroStage
          stills={{ rankdat: "lofi", "donotstay-panel": "wire" }}
          sceneClassName="inset-0 aspect-auto w-auto"
          portraitClassName="left-[15%] w-[75.6%]"
        />
      </div>
    </div>
  );
}
