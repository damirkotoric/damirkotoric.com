"use client";

import { Artwork } from "./artwork";
import { artSet } from "@/lib/art";
import Link from "@/components/route-link";
import { useRef, useEffect, useState, type ReactNode } from "react";
import { Pause, Play, ArrowUpRight } from "lucide-react";
import { useTheme } from "next-themes";
import { useHydrated } from "@/hooks/use-hydrated";
import { Flourish } from "./identity";

/** A single scene on every device. Stills are usable with JS off. Only the
 * visible theme and a single portrait video need to load to bring it to life. */
function Still({
  name,
  sizes,
  alt = "",
  width,
  height,
}: {
  name: string;
  sizes?: string;
  alt?: string;
  width: number;
  height: number;
}) {
  const { resolvedTheme } = useTheme();
  const ready = useHydrated();
  const media = ready ? (resolvedTheme === "dark" ? "all" : "not all") : "(prefers-color-scheme: dark)";
  // The product art is less than a third of a phone's width. Let each
  // device request the appropriate density, in the selected theme only.
  const source = name + "-dark.avif";
  const dark = artSet(source) || source;
  return (
    <picture>
      <source media={media} srcSet={dark} sizes={sizes} />
      <Artwork
        alt={alt}
        sizes={sizes}
        src={name + ".avif"}
        width={width}
        height={height}
        loading="eager"
        fetchPriority={alt ? "high" : "auto"}
      />
    </picture>
  );
}

// canPlayType can succeed even when the video decoder silently discards the
// alpha channel. These local videos have a clear corner and an opaque face.
// Check the first frame after each start or resume before showing the loop.
function keepsAlpha(player: HTMLVideoElement) {
  try {
    if (!player.videoWidth || !player.videoHeight) return false;
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.drawImage(player, 2, 2, 1, 1, 0, 0, 1, 1);
    ctx.drawImage(
      player,
      Math.floor(player.videoWidth / 2),
      Math.floor(player.videoHeight / 2),
      1,
      1,
      1,
      0,
      1,
      1,
    );
    const data = ctx.getImageData(0, 0, 2, 1).data;
    return data[3] < 24 && data[7] > 230;
  } catch {
    return false;
  }
}

function Portrait({ animate }: { animate: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const { resolvedTheme } = useTheme();
  const ready = useHydrated();
  const dark = ready && resolvedTheme === "dark";
  const file = dark ? "-dark" : "";
  const [alphaSupported, setAlphaSupported] = useState(true);
  const movie =
    ready && alphaSupported
      ? "/videos/portrait-loop" + file + (/Apple/.test(navigator.vendor) ? ".mov" : ".webm")
      : "";
  useEffect(() => {
    const player = video.current;
    if (!player || !movie || !animate) return;

    // A background tab can lose its decoded frame without a media error.
    // The photograph stays painted underneath, even during playback.
    let frame: number | undefined;
    let disposed = false;
    const showStill = () => {
      if (frame !== undefined) player.cancelVideoFrameCallback(frame);
      frame = undefined;
      delete player.dataset.playing;
    };
    const showFrame = () => {
      frame = undefined;
      if (disposed || document.hidden || player.paused || player.readyState < player.HAVE_CURRENT_DATA)
        return;
      if (keepsAlpha(player)) {
        player.dataset.playing = "true";
      } else {
        player.pause();
        setAlphaSupported(false);
      }
    };
    const onPlaying = () => {
      showStill();
      if (typeof player.requestVideoFrameCallback === "function") {
        frame = player.requestVideoFrameCallback(showFrame);
      } else {
        showFrame();
      }
    };
    const playWhenReady = () => {
      if (disposed || document.hidden || !player.isConnected) return;
      if (player.getAttribute("src") !== movie) player.src = movie;
      player.play().catch(() => {
        if (!disposed) showStill();
      });
    };
    const interruptions = ["pause", "waiting", "emptied", "error"];
    interruptions.forEach((event) => player.addEventListener(event, showStill));
    player.addEventListener("playing", onPlaying);

    // Give the first still, type and controls priority on first load.
    let cancelStart: (() => void) | undefined;
    if (player.getAttribute("src") === movie) {
      playWhenReady();
    } else if ("requestIdleCallback" in window) {
      const task = window.requestIdleCallback(playWhenReady, { timeout: 1200 });
      cancelStart = () => window.cancelIdleCallback(task);
    } else {
      const timer = setTimeout(playWhenReady, 260);
      cancelStart = () => clearTimeout(timer);
    }
    return () => {
      disposed = true;
      cancelStart?.();
      interruptions.forEach((event) => player.removeEventListener(event, showStill));
      player.removeEventListener("playing", onPlaying);
      showStill();
      player.pause();
    };
  }, [animate, movie]);
  return (
    <div className="dk-bust">
      <Still
        alt="Damir Kotorić"
        name="/images/damir"
        sizes="(max-width: 859px) 85vw, (max-width: 2120px) 48vw, 974px"
        width={1478}
        height={1478}
      />
      <video
        key={movie}
        ref={video}
        aria-hidden="true"
        muted
        loop
        playsInline
        preload="none"
      />
    </div>
  );
}

function Piece({ slug, label, children }: { slug: string; label: string; children: ReactNode }) {
  return (
    <Link
      href={"/products/" + slug}
      className={"dk-float dk-" + slug}
      aria-label={"Explore " + label}
    >
      <span className="dk-float-layer dk-float-inner">{children}</span>
      <span className="dk-float-layer dk-float-label" aria-hidden="true">
        <span className="dk-float-caption">
          {label} <ArrowUpRight size={14} />
        </span>
      </span>
    </Link>
  );
}

export function Stage() {
  const stage = useRef<HTMLDivElement>(null);
  const ready = useHydrated();
  const [active, setActive] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [paused, setPaused] = useState(false);
  const moving = active && !paused && !reduce;
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    let initial = true;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const hover = matchMedia("(hover: hover) and (pointer: fine)");
    let inView = false;
    const sync = () => {
      setReduce(motion.matches);
      setActive(inView && !document.hidden && !document.querySelector("dialog[open]"));
    };
    const observer = new IntersectionObserver((entries) => {
      // On constrained mobile links keep the portrait still until requested.
      if (initial && (connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "")))
        setPaused(true);
      initial = false;
      // A rapid resize can report leaving and re-entering the viewport together.
      inView = entries[entries.length - 1].isIntersecting;
      sync();
    });
    observer.observe(node);
    const dialogObserver = new MutationObserver(sync);
    dialogObserver.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    const suspend = () => setActive(false);
    window.addEventListener("pagehide", suspend);
    window.addEventListener("pageshow", sync);
    const point = (e: PointerEvent) => {
      if (!inView || motion.matches || !hover.matches || node.dataset.moving !== "true") return;
      node.style.setProperty("--sx", String(e.clientX / window.innerWidth - 0.5));
      node.style.setProperty("--sy", String(e.clientY / window.innerHeight - 0.5));
    };
    window.addEventListener("pointermove", point, { passive: true });
    sync();
    return () => {
      observer.disconnect();
      dialogObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", suspend);
      window.removeEventListener("pageshow", sync);
      motion.removeEventListener("change", sync);
      window.removeEventListener("pointermove", point);
    };
  }, []);
  return (
    <div ref={stage} className="dk-stage" data-moving={moving}>
      <div className="dk-scene">
        <Artwork
          src="/fit/paint.svg"
          alt=""
          className="dk-paint"
          width={740}
          height={645}
          fetchPriority="high"
          loading="eager"
          decoding="sync"
        />
        <Piece slug="beamy" label="Beamy">
          <span className="dk-mobile-frame">
            <Artwork
              src="/images/studio/beamy-iphone-player.jpg"
              alt=""
              width={1206}
              height={2622}
              sizes="(max-width: 859px) 22vw, 188px"
              loading="eager"
            />
          </span>
        </Piece>
        <Piece slug="stylespin" label="StyleSpin">
          <span className="dk-browser">
            <span aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <Still
              name="/images/hero/stylespin"
              sizes="(max-width: 859px) 32vw, (max-width: 2120px) 20vw, 390px"
              width={960}
              height={640}
            />
          </span>
        </Piece>
        <Piece slug="rankdat" label="Rankdat">
          <span className="dk-browser">
            <span aria-hidden="true"><i /><i /><i /></span>
            <Still name="/images/hero/rankdat" sizes="(max-width: 2120px) 21vw, 415px" width={960} height={640} />
          </span>
          <span className="dk-data-point">
            <Still name="/images/hero/rankdat-insight" width={420} height={428} />
          </span>
        </Piece>
        <Piece slug="donotstay" label="DoNotStay">
          <Still
            name="/images/hero/donotstay-panel"
            sizes="(max-width: 859px) 22vw, (max-width: 1500px) 13vw, 195px"
            width={720}
            height={1052}
          />
        </Piece>
        <Portrait animate={moving} />
        <Flourish />
      </div>
      {ready && !reduce && (
        <button
          className="dk-stage-toggle"
          type="button"
          aria-label={paused ? "Play portrait motion" : "Pause portrait motion"}
          title={paused ? "Play motion" : "Pause motion"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
        </button>
      )}
    </div>
  );
}
