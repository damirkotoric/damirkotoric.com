"use client";

import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import Image from "next/image";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useTheme } from "next-themes";
import { LivePortrait } from "@/components/live-portrait";
import { cn } from "@/lib/utils";

type Piece = {
  /** Names its files: a silent loop in /videos and a still in /images/hero. */
  id: string;
  /** A second set of files, `<id>-dark`, exists for the site's dark mode. */
  dark?: boolean;
  frame: "browser" | "phone" | "panel";
  width: number;
  height: number;
  alt: string;
  /** Position and width, as a share of the scene (left/size of its width, top of its height). */
  left: number;
  top: number;
  size: number;
  rotate: number;
  /** Behind the portrait or in front of it. */
  front: boolean;
  /** How far the piece shifts against the cursor, in px. Nearer pieces move more. */
  depth: number;
  /** Seconds for one bob up and down. */
  drift: number;
  /**
   * Where the piece sits in the small-screen scene, which is laid out on its
   * own: fewer pieces, each larger, some running off the screen edge. A
   * piece without one is left out there.
   */
  mobile?: { left: number; top: number; size: number };
};

// Laid out around the portrait's head and shoulders so nothing covers the face.
const PIECES: Piece[] = [
  {
    id: "rankdat",
    dark: true,
    frame: "browser",
    width: 960,
    height: 640,
    alt: "Rankdat home page",
    left: 1,
    top: 5,
    size: 37,
    rotate: -4,
    front: false,
    depth: -12,
    drift: 9,
    mobile: { left: -8, top: 3, size: 50 },
  },
  {
    id: "stylespin",
    dark: true,
    frame: "browser",
    width: 960,
    height: 640,
    alt: "StyleSpin landing page",
    left: 61,
    top: 20,
    size: 38,
    rotate: 3,
    front: false,
    depth: -8,
    drift: 11,
    mobile: { left: 60, top: 9, size: 50 },
  },
  {
    id: "rankdat-insight",
    dark: true,
    frame: "panel",
    width: 420,
    height: 428,
    alt: "Rankdat insight cards",
    left: 67,
    top: 1,
    size: 16,
    rotate: 6,
    front: false,
    depth: -20,
    drift: 7,
  },
  {
    id: "beamy-phone",
    dark: true,
    frame: "phone",
    width: 390,
    height: 844,
    alt: "Beamy on a phone",
    left: 8,
    top: 44,
    size: 14,
    rotate: -5,
    front: true,
    depth: 22,
    drift: 8,
    mobile: { left: 3, top: 39, size: 21 },
  },
  {
    id: "donotstay-panel",
    dark: true,
    frame: "panel",
    width: 360,
    height: 526,
    alt: "The DoNotStay extension's verdict panel",
    left: 74,
    top: 50,
    size: 22,
    rotate: 3,
    front: true,
    depth: 30,
    drift: 10,
    mobile: { left: 71, top: 37, size: 31 },
  },
];


// The layered shadow is sized for big panels; small screens get a tighter one.
const SHADOW = "shadow-lg md:shadow-layered";
// On dark the default border nearly vanishes into the page, so the frames
// get a stronger edge there.
const FRAME = cn("overflow-hidden border border-border bg-card dark:border-muted-foreground/35", SHADOW);

/** "lofi": the bare wireframe. "wire": the wireframe laid over the product, mid-build. */
type BuildStage = "lofi" | "wire";

type PieceState = {
  /** False for visitors who prefer reduced motion: stills, no drift. */
  animated: boolean;
  /** Loops run only while the hero is on screen. */
  playing: boolean;
  /** Seconds before the loop first starts, so the pieces build in turn. */
  delay: number;
  /** Stills only: show a stage of the build instead of the finished product. */
  still?: BuildStage;
};

// Each loop opens on an empty canvas, draws the layout as a wireframe,
// resolves into the product, runs, and then plays back to empty.
function PieceMedia({ piece, animated, playing, delay, still }: { piece: Piece } & PieceState) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // The theme is only known in the browser. Until the page has hydrated the
  // loop has no source, so the markup matches the server's and a dark-mode
  // visitor never downloads the light loop first.
  const hydrated = useHydrated();
  const { resolvedTheme } = useTheme();
  const theme = hydrated ? resolvedTheme : undefined;
  const file = theme === "dark" && piece.dark ? `${piece.id}-dark` : piece.id;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let timer: number | undefined;
    const sync = () => {
      window.clearTimeout(timer);
      if (!playing || document.hidden) {
        video.pause();
        return;
      }
      const wait = video.currentTime === 0 ? delay * 1000 : 0;
      timer = window.setTimeout(() => video.play().catch(() => {}), wait);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [animated, playing, delay, file, theme]);

  if (animated) {
    return (
      <video
        ref={videoRef}
        key={file}
        src={theme ? `/videos/hero-${file}.mp4` : undefined}
        width={piece.width}
        height={piece.height}
        muted
        loop
        playsInline
        preload="auto"
        aria-label={piece.alt}
        className="block h-auto w-full"
      />
    );
  }
  return (
    <Image
      src={`/images/hero/${file}${still ? `-${still}` : ""}.avif`}
      width={piece.width}
      height={piece.height}
      alt={piece.alt}
      sizes="(min-width: 768px) 25vw, 40vw"
      className="block h-auto w-full"
    />
  );
}

function PieceFrame({ piece, ...state }: { piece: Piece } & PieceState) {
  const media = <PieceMedia piece={piece} {...state} />;
  if (piece.frame === "browser") {
    return (
      <div className={cn(FRAME, "rounded-[0.7em]")}>
        <div className="flex items-center gap-[0.4em] border-b border-border bg-muted px-[0.8em] py-[0.55em]">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-[0.5em] rounded-full bg-muted-foreground/30" />
          ))}
        </div>
        {media}
      </div>
    );
  }
  if (piece.frame === "phone") {
    return (
      // A black phone in light mode; in dark mode the foreground colour is
      // white, so the bezel takes the muted grey instead.
      <div
        className={cn(
          // The bezel is the border; the screen shows the page colour until
          // the loop or still has loaded over it.
          "overflow-hidden rounded-[1.6em] border-[0.3em] border-foreground bg-background dark:border-muted",
          // The grey bezel melts into the dark page, so it gets the same
          // outer edge as the other frames.
          "dark:outline dark:outline-1 dark:outline-muted-foreground/35",
          SHADOW
        )}
      >
        <div className="overflow-hidden rounded-[1.3em]">{media}</div>
      </div>
    );
  }
  return <div className={cn(FRAME, "rounded-[0.7em]")}>{media}</div>;
}

function FloatingPiece({
  piece,
  place,
  compact,
  index,
  pointerX,
  pointerY,
  animated,
  playing,
  still,
}: {
  piece: Piece;
  /** Position and width in this scene, as shares of it. */
  place: { left: number; top: number; size: number };
  /** The small-screen scene: pieces are larger against it, so their chrome is too. */
  compact: boolean;
  index: number;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
} & Omit<PieceState, "delay">) {
  const x = useTransform(pointerX, (v) => v * piece.depth);
  const y = useTransform(pointerY, (v) => v * piece.depth * 0.6);

  return (
    <motion.div
      className={cn("absolute", compact ? "text-[2.1cqw]" : "text-[1.5cqw]", piece.front ? "z-20" : "z-0")}
      style={{ left: `${place.left}%`, top: `${place.top}%`, width: `${place.size}%`, x, y }}
    >
      {/* Small screens: sinks on scroll, so it scrolls slower than the page (globals.css). */}
      <div className={compact ? (piece.front ? "hero-depth-front" : "hero-depth-back") : undefined}>
      <motion.div
        initial={animated ? { opacity: 0, scale: 0.9, y: 20 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        // The pieces follow the portrait. Small screens: portrait at once,
        // pieces shortly after, both in before the copy below (1.2s). Large
        // screens: copy first, portrait at 1s, pieces from 1.4s.
        transition={
          compact
            ? { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.35 + index * 0.08 }
            : { duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 1.4 + index * 0.12 }
        }
      >
        <motion.div
          // iOS Safari doesn't smooth the edges of a tilted layer, so the
          // layer gets a transparent 1px rim and the frame's edge sits inside
          // it, where it is smoothed like any other drawn edge.
          className="p-px [backface-visibility:hidden] will-change-transform"
          initial={{ rotate: piece.rotate }}
          // The slow bob runs on large screens only; small ones have the
          // scroll parallax, and fewer things moving at once scroll smoother.
          animate={
            animated && !compact
              ? { y: ["0%", "-3%", "0%"], rotate: [piece.rotate, piece.rotate + 1, piece.rotate] }
              : { rotate: piece.rotate }
          }
          transition={
            animated && !compact
              ? { duration: piece.drift, ease: "easeInOut", repeat: Infinity, delay: index * 0.6 }
              : { duration: 0 }
          }
        >
          <PieceFrame piece={piece} animated={animated} playing={playing} still={still} delay={0.5 + index * 0.45} />
        </motion.div>
      </motion.div>
      </div>
    </motion.div>
  );
}

type HeroStageProps = {
  className?: string;
  /** Mobile is its own scene, sized by its width: fewer, larger pieces and no parallax. */
  variant?: "large" | "mobile";
  /** Pieces whose still shows a stage of the build, so a still image carries both looks. */
  stills?: Readonly<Record<string, BuildStage>>;
  /** Overrides the scene box, e.g. to fill a wide share image. */
  sceneClassName?: string;
  /** Overrides the portrait's placement, e.g. a larger bust on the share image. */
  portraitClassName?: string;
};

/**
 * The hero's visual: the live portrait with product pieces floating around
 * it — some behind, some in front. Each piece is a short loop: a wireframe
 * that builds into the real product in use. The pieces bob slowly and, on devices
 * with a cursor, shift against it by depth. Everything is placed in shares
 * of one scene box, so the composition scales as a unit.
 */
export function HeroStage({ className, variant = "large", stills, sceneClassName, portraitClassName }: HeroStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: "20% 0px" });
  // On small screens the frosted panel covers the scene once it is solid; the
  // loops stop then, as they do off screen, and pick up where they were.
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start start", "end start"] });
  // The small-screen scene fades out between 15% and 40% of the stage's
  // scroll (globals.css); once it is gone, the loops stop.
  const [covered, setCovered] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (p) => setCovered(variant === "mobile" && p >= 0.4));
  const playing = inView && !covered;
  const prefersReducedMotion = useReducedMotion();
  // The server can't know the visitor's motion preference, so the first
  // render must match its markup; reduced motion applies once hydrated.
  const hydrated = useHydrated();
  const animated = !(hydrated && prefersReducedMotion);
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const pointerX = useSpring(targetX, { stiffness: 50, damping: 18 });
  const pointerY = useSpring(targetY, { stiffness: 50, damping: 18 });
  const parallax = animated && variant === "large";

  useEffect(() => {
    if (!parallax || !window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      targetX.set((e.clientX / window.innerWidth - 0.5) * 2);
      targetY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallax, targetX, targetY]);

  const compact = variant === "mobile";
  const pieces = compact ? PIECES.filter((p) => p.mobile) : PIECES;

  return (
    <div
      ref={stageRef}
      className={cn(
        // Isolated, so the pieces' stacking stays inside the stage.
        "relative isolate",
        // On small screens the scene runs edge to edge, past the page padding.
        // The small stage runs 220px past its scene: the bust carries on into
        // that room, which is where it blurs and fades out and the copy starts.
        compact ? "-mx-6 h-(--hero-stage-h) w-[calc(100%+3rem)] overflow-hidden" : "h-full w-full",
        className
      )}
      style={{ containerType: "size" }}
    >
      <div
        className={cn(
          "@container absolute",
          compact && "hero-fade",
          // The large scene keeps its shape inside whatever room the column
          // has; the small one is the stage itself.
          compact ? "inset-x-0 top-0 aspect-[6/5]" : "hero-scene bottom-0 aspect-[5/4]",
          sceneClassName
        )}
      >
        {pieces.map((piece, index) => (
          <FloatingPiece
            key={piece.id}
            piece={piece}
            place={(compact && piece.mobile) || piece}
            compact={compact}
            index={index}
            pointerX={pointerX}
            pointerY={pointerY}
            animated={animated}
            playing={playing}
            still={stills?.[piece.id]}
          />
        ))}
        <div className={cn("absolute inset-0 z-10", compact && "hero-depth-portrait")}>
        <LivePortrait
          paused={!playing}
          extend={compact}
          className={cn(
            // Fades in on load. On large screens it waits a second for the
            // copy beside it; on small ones it leads and the copy follows.
            // No transitions: the fade's duration and delay would otherwise also
            // apply to its size, which then lags behind a resized window.
            "absolute bottom-0 animate-in fade-in fill-mode-both duration-1000 ease-out transition-none motion-reduce:animate-none md:delay-1000",
            // On a large screen the bust stands on the hero's bottom edge. On
            // a small one the head stays where it was but the bust is drawn
            // larger, so more of it shows before it blurs and fades into the
            // copy below; the stage clips what runs past its bottom edge.
            compact
              ? "bottom-auto top-[6.5%] left-[1.5%] w-[97%]"
              : // The head should line up with the top of the copy. On short,
                // wide screens 72% of the scene leaves the head well below it,
                // so the bust grows with the stage's height (its head starts
                // 17.7% down the image), centred where it was. On a tall,
                // narrow one that would push the face under the copy, so it
                // stops at about twice the scene's width. On large screens,
                // where the scene is sized from the bust (.hero-scene), it
                // stays inside the scene, or it would cover the pieces.
                "left-[calc(50%-var(--pw)/2)] w-(--pw) [--pw:min(max(72%,calc(61cqh+195px)),210cqw)] lg:[--pw:min(max(72%,calc(61cqh+195px)),92cqw)]",
            portraitClassName
          )}
        />
        </div>
      </div>
      {compact && <BottomBlur />}
    </div>
  );
}

// The frosted panel's top edge, in px: it reaches 70% of the page colour over
// the blur, so the copy on it reads against anything behind, then eases
// (sine, as in larsenwork.com/easing-gradients) to solid over this distance.
const FADE_PX = 120;
// The first stretch brings the panel in from nothing, so the bust sinks into
// it instead of stopping at a line. The copy starts just below that stretch.
const FADE_IN_PX = 40;
const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const fadeStop = (opacity: number, px: number) =>
  `color-mix(in oklab, var(--background) ${(opacity * 100).toFixed(1)}%, transparent) ${Math.round(px)}px`;
const easedFade = (frost: number) =>
  `linear-gradient(to bottom, ${[
    ...Array.from({ length: 6 }, (_, i) => fadeStop(frost * easeInOut(i / 6), (i / 6) * FADE_IN_PX)),
    ...Array.from({ length: 13 }, (_, i) =>
      fadeStop(frost + (1 - frost) * easeInOut(i / 12), FADE_IN_PX + (i / 12) * (FADE_PX - FADE_IN_PX))
    ),
  ].join(", ")})`;
// On light, a dark shirt under 70% of the page colour reads as a grey smudge,
// so the light panel holds more of it; the blur still shows through.
const DARK_FADE = easedFade(0.7);
const LIGHT_FADE = easedFade(0.85);

// Each layer blurs what is behind it and comes in a little lower than the one
// before, so the blur deepens down the panel's edge. In px on a 390px stage;
// a wider stage shows a larger bust, and the blur grows with it.
const BLUR_STEPS = [4, 12];
const BLUR_DESIGN_WIDTH = 390;

/**
 * The small-screen scene ends in a frosted panel that the copy sits on. It
 * scrolls with the copy, over the slower scene behind it.
 */
function BottomBlur() {
  const step = FADE_PX / BLUR_STEPS.length;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-30"
      style={{ top: "var(--hero-panel-top)" }}
      aria-hidden="true"
    >
      {BLUR_STEPS.map((px, i) => {
        const mask = `linear-gradient(to bottom, transparent ${Math.round(i * step)}px, black ${Math.round((i + 1) * step)}px)`;
        const blur = `blur(max(${px}px, calc(var(--hero-stage-w) * ${px / BLUR_DESIGN_WIDTH})))`;
        return (
          <div
            key={px}
            className="absolute inset-0"
            style={{ backdropFilter: blur, WebkitBackdropFilter: blur, maskImage: mask, WebkitMaskImage: mask }}
          />
        );
      })}
      <div className="absolute inset-0 dark:hidden" style={{ backgroundImage: LIGHT_FADE }} />
      <div className="absolute inset-0 hidden dark:block" style={{ backgroundImage: DARK_FADE }} />
    </div>
  );
}
