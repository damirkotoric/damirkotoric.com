"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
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
  type MotionStyle,
  type MotionValue,
} from "motion/react";
import { useTheme } from "next-themes";
import { LivePortrait } from "@/components/live-portrait";
import { BrushMark, SparkMark } from "@/components/portrait-marks";
import { cn } from "@/lib/utils";

export type Piece = {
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
  /** A nearer piece: on small screens it sinks faster on scroll. All pieces sit behind the portrait. */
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
  /**
   * Its left in that layout around the bust on a narrow desktop column, where
   * a piece up beside the name may come nearer the copy than the 48px kept
   * clear of its buttons.
   */
  narrowLeft?: number;
};

// Laid out around the portrait's head and shoulders so nothing covers the face.
export const PIECES: Piece[] = [
  {
    id: "rankdat",
    dark: true,
    frame: "browser",
    width: 960,
    height: 640,
    alt: "Rankdat home page",
    left: 6,
    top: 58,
    size: 37,
    rotate: -4,
    front: true,
    depth: 22,
    drift: 9,
    mobile: { left: -10, top: 42, size: 46 },
  },
  {
    id: "stylespin",
    dark: true,
    frame: "browser",
    width: 960,
    height: 640,
    alt: "StyleSpin landing page",
    left: 61,
    top: 11,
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
    left: -1,
    top: 70,
    size: 14,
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
    left: 5,
    top: 10,
    size: 14,
    rotate: -5,
    front: false,
    depth: -12,
    drift: 8,
    mobile: { left: 1, top: 7, size: 19 },
    narrowLeft: -12,
  },
  {
    id: "donotstay-panel",
    dark: true,
    frame: "panel",
    width: 720,
    height: 1052,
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

export function PieceFrame({ piece, ...state }: { piece: Piece } & PieceState) {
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
      className={cn(
        "absolute",
        compact ? "text-[2.1cqw]" : "hero-piece",
        !compact && !piece.mobile && "hero-piece-wide-only",
        // Every piece sits behind the portrait: the bust is always in front.
        "z-0"
      )}
      style={
        compact
          ? { left: `${place.left}%`, top: `${place.top}%`, width: `${place.size}%`, x, y }
          : ({
              // Large screens: the scene layout, and the phone layout around
              // the bust for a narrow column (.hero-piece, globals.css).
              "--pl": place.left,
              "--pt": place.top,
              "--ps": place.size,
              "--ml": piece.mobile?.left ?? 0,
              "--mt": piece.mobile?.top ?? 0,
              "--ms": piece.mobile?.size ?? 0,
              ...(piece.narrowLeft !== undefined && { "--nl": piece.narrowLeft, "--nmin": "-120px" }),
              x,
              y,
            } as MotionStyle)
      }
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
          // It stops with the loops once the hero is off screen.
          animate={
            animated && !compact && playing
              ? { y: ["0%", "-3%", "0%"], rotate: [piece.rotate, piece.rotate + 1, piece.rotate] }
              : { rotate: piece.rotate }
          }
          transition={
            animated && !compact && playing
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
 * it, all behind it. Each piece is a short loop: a wireframe
 * that builds into the real product in use. The pieces bob slowly and, on devices
 * with a cursor, shift against it by depth. Everything is placed in shares
 * of one scene box, so the composition scales as a unit.
 */
export function HeroStage({ className, variant = "large", stills, sceneClassName, portraitClassName }: HeroStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: "20% 0px" });
  // On small screens the glass slides up over the slower scene. In the last
  // stretch before its top edge reaches the top of the window, the scene fades
  // out: from when the edge is 64px below it to 8px below it. Once it is gone
  // the loops stop, as they do off screen, and pick up where they were.
  const panelRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: handover } = useScroll({ target: panelRef, offset: ["start 64px", "start 8px"] });
  const sceneOpacity = useTransform(handover, [0, 1], [1, 0]);
  const [covered, setCovered] = useState(false);
  useMotionValueEvent(handover, "change", (p) => setCovered(variant === "mobile" && p >= 1));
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

  // The portrait fades in on load. On large screens it waits a second for the
  // copy beside it; on small ones it leads and the copy follows.
  // No transitions: the fade's duration and delay would otherwise also
  // apply to its size, which then lags behind a resized window.
  const portraitFade =
    "animate-in fade-in fill-mode-both duration-1000 ease-out transition-none motion-reduce:animate-none lg:delay-1000";
  // Where the portrait's square sits in the scene; the marks around it share it.
  const portraitBox = cn(
    "absolute bottom-0",
    // On a large screen the bust stands on the hero's bottom edge. On
    // a small one the head stays where it was but the bust is drawn
    // larger, so more of it shows before it blurs and fades into the
    // copy below; the stage clips what runs past its bottom edge.
    compact
      ? "bottom-auto top-[6.5%] left-[calc(50%-var(--hero-stage-w)*0.485)] w-[calc(var(--hero-stage-w)*0.97)]"
      : // The head should line up with the top of the copy. On short,
        // wide screens 72% of the scene leaves the head well below it,
        // so the bust grows with the stage's height (its head starts
        // 17.7% down the image), centred where it was. On a tall,
        // narrow one that would push the face under the copy, so it
        // stops at about twice the scene's width. From lg the size and
        // place come from the scene (--hero-pw, --hero-bust-left in
        // globals.css): the head lines up with the top of the name and
        // stays inside the window, and the pieces read them too.
        cn(
          "left-[calc(50%-var(--pw)/2)] w-(--pw) [--pw:min(max(72%,calc(61cqh+195px)),210cqw)]",
          !portraitClassName && "lg:left-(--hero-bust-left) lg:w-(--hero-pw)"
        )
  );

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
      style={{ containerType: "size", containerName: "hero-stage" }}
    >
      <motion.div
        style={compact ? { opacity: sceneOpacity } : undefined}
        className={cn(
          "@container absolute",
          // The large scene keeps its shape inside whatever room the column
          // has; the small one is the stage itself.
          // The small scene is as tall as a 6:5 box of the stage width; its
          // pieces lay out across the wider --hero-pieces-w, the bust stays
          // stage-wide in the middle.
          compact
            ? "inset-x-0 top-0 mx-auto h-[calc(var(--hero-stage-w)*1.2)] w-(--hero-pieces-w)"
            : "hero-scene bottom-0 aspect-[5/4]",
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
          // On a small screen the bust's shoulders fade out at the sides when
          // the scene is narrower than the screen (globals.css).
          className={cn(portraitBox, portraitFade, compact && "hero-portrait-sides", portraitClassName)}
        />
        </div>
        {/* The hand-drawn marks, in the portrait's square: the brush at the
            very back, behind the screens, first in so the stage isn't empty
            while the rest loads; the spark in
            front of everything, last in. Not on the share image, which places the portrait
            itself and is a still. */}
        {!portraitClassName && (
          <>
            <div className={cn("pointer-events-none absolute inset-0 -z-10", compact && "hero-depth-portrait")}>
              <div className={cn(portraitBox, "aspect-square")}>
                <BrushMark delay={compact ? 0.1 : 0.3} duration={compact ? 0.8 : 0.9} />
              </div>
            </div>
            <div className={cn("pointer-events-none absolute inset-0 z-30", compact && "hero-depth-portrait")}>
              <div className={cn(portraitBox, "aspect-square")}>
                <SparkMark delay={compact ? 1.5 : 3} />
              </div>
            </div>
          </>
        )}
      </motion.div>
      {compact && <BottomBlur ref={panelRef} edgeOpacity={sceneOpacity} />}
    </div>
  );
}

// The frosted panel is a sheet of glass with a hard, rounded top edge: it
// starts as a share of the page colour over the blur, so the copy on it reads against
// anything behind, then eases (sine, as in larsenwork.com/easing-gradients) to
// solid over this distance, where the page takes over.
const FADE_PX = 120;
const FROST = 0.7;
const EASED_FADE = `linear-gradient(to bottom, ${Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  const opacity = FROST + (1 - FROST) * ((1 - Math.cos(Math.PI * t)) / 2);
  return `color-mix(in oklab, var(--background) ${(opacity * 100).toFixed(1)}%, transparent) ${Math.round(t * FADE_PX)}px`;
}).join(", ")})`;

// How far the glass blurs what is behind it, in px on a 390px stage; a wider
// stage shows a larger bust, and the blur grows with it.
const BLUR_PX = 14;
const BLUR_DESIGN_WIDTH = 390;
const BLUR = `blur(max(${BLUR_PX}px, calc(var(--hero-stage-w) * ${BLUR_PX / BLUR_DESIGN_WIDTH})))`;

/**
 * The small-screen scene ends in a frosted panel that the copy sits on. It
 * scrolls with the copy and slides up over the slower scene behind it.
 */
function BottomBlur({ ref, edgeOpacity }: { ref: RefObject<HTMLDivElement | null>; edgeOpacity: MotionValue<number> }) {
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-30 rounded-t-3xl"
      style={{
        top: "var(--hero-panel-top)",
        backdropFilter: BLUR,
        WebkitBackdropFilter: BLUR,
        backgroundImage: EASED_FADE,
      }}
      aria-hidden="true"
    >
      {/* The edge fades with the scene, so no line is left over an empty page. */}
      <motion.div className="absolute inset-0 rounded-t-3xl border-t border-border" style={{ opacity: edgeOpacity }} />
    </div>
  );
}
