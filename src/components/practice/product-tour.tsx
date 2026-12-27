"use client";

import { Heading } from "@/components/practice/heading";
import { useDemoPlayback } from "@/hooks/use-demo-playback";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Play, RotateCcw } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { poster, products, type ProductKey } from "@/data/products";
import { tourSource, tours } from "@/data/tours";
import { track } from "@/lib/analytics";

const stamp = (time: number) => Math.floor(time / 60) + ":" + String(time % 60).padStart(2, "0");

export function ProductTour({ product, compact = false }: { product: ProductKey; compact?: boolean }) {
  const ready = useHydrated();
  const media = useRef<HTMLVideoElement>(null);
  useDemoPlayback(media, media);
  const progress = useRef<HTMLDivElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const startAt = useRef<number | null>(null);
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState(false);
  const [at, setAt] = useState(0);
  const source = tourSource(product);
  const tour = tours[product];
  const name = products[product].name;
  const key = "tour-" + product;

  useEffect(() => {
    const player = media.current;
    if (!player) return;
    // Clip links are deliberately paused. Never download a video on an
    // ordinary page view. Only four known offsets are accepted per tour.
    function cue() {
      const t = new URLSearchParams(location.search).get("t");
      if (!player || location.hash !== "#tour" || !t) return;
      const target = tour.chapters.find((c) => String(c.at) === t);
      if (!target) return;
      player.pause();
      setAt(target.at);
      setStarted(true);
      setOver(false);
      startAt.current = target.at;
      if (player.readyState === 0) {
        player.preload = "metadata";
        player.load();
      } else {
        player.currentTime = target.at;
        startAt.current = null;
      }
    }
    cue();
    window.addEventListener("popstate", cue);
    return () => window.removeEventListener("popstate", cue);
  }, [tour]);

  const advance = (video: HTMLVideoElement) => {
    const t = startAt.current ?? video.currentTime;
    const current = tour.chapters.reduce((a, b) => (b.at <= t + 0.01 ? b : a));
    setAt(current.at);
    progress.current?.style.setProperty("--position", Math.min(1, t / tour.duration).toString());
  };

  const play = (target: number, moveFocus: boolean) => {
    const video = media.current;
    if (!video) return;
    setError(false);
    setOver(false);
    setAt(target);
    setStarted(true);
    if (video.error) video.load();
    startAt.current = target;
    if (video.readyState > 0) {
      video.currentTime = target;
      startAt.current = null;
    }
    // Call play within the original gesture, including on iOS. The queued
    // seek is applied at loadedmetadata if this was the first interaction.
    void video.play().catch((e: DOMException) => {
      if (e.name !== "AbortError" && e.name !== "NotAllowedError") setError(true);
    });
    if (moveFocus) requestAnimationFrame(() => video.focus({ preventScroll: true }));
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 25 || bounds.bottom > window.innerHeight + 10) {
      video.scrollIntoView({ block: "center", behavior: "instant" });
    }
    track("demo_used", { item: product + "_tour" });
  };
  const choose = (e: MouseEvent<HTMLAnchorElement>, t: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    play(t, false);
  };

  const player = (
      <div className="dk-tour-page">
        <div className="dk-tour-media" data-product={product}>
          <video
            ref={media}
            data-demo-media=""
            muted={!tour.narration}
            playsInline
            controls={!ready || started}
            tabIndex={started ? 0 : undefined}
            preload="none"
            title={name + " product tour"}
            aria-label={name + (tour.narration ? ". Narrated product tour." : ". Silent product tour.")}
            aria-describedby={key + "-description"}
            src={source}
            poster={poster(product)}
            width={1200}
            height={product === "donotstay" ? 750 : 900}
            onPlay={() => {
              setOver(false);
              setStarted(true);
              setError(false);
            }}
            onLoadedMetadata={(e) => {
              if (startAt.current !== null) {
                e.currentTarget.currentTime = startAt.current;
                startAt.current = null;
              }
              advance(e.currentTarget);
            }}
            onTimeUpdate={(e) => advance(e.currentTarget)}
            onEnded={(e) => {
              const focused = document.activeElement === e.currentTarget;
              setOver(true);
              setStarted(false);
              if (focused) requestAnimationFrame(() => startButton.current?.focus({ preventScroll: true }));
            }}
            onError={() => setError(true)}
          >
            {tour.narration && (
              <track kind="captions" srcLang="en" label="English" src={tour.narration.captions} />
            )}
          </video>
          {ready && !started && (
            <button
              ref={startButton}
              type="button"
              className="dk-tour-play"
              aria-label={
                (over ? "Replay " : "Play ") + name + " tour, " + Math.round(tour.duration) + " seconds"
              }
              onClick={() => play(0, true)}
            >
              <span>
                {over ? <RotateCcw size={17} /> : <Play size={15} fill="currentColor" />}
                {over ? "Replay" : "Play tour"}
                <span>{stamp(Math.round(tour.duration))}</span>
              </span>
            </button>
          )}
        </div>
        {!compact && <div className="dk-tour-progress" aria-hidden="true" ref={progress}>
          <i />
        </div>}
        <p className={compact ? "sr-only" : "dk-tour-desc"} id={key + "-description"}>
          {tour.description}
        </p>
        {error && (
          <p role="status" className="dk-tour-desc">
            The tour couldn’t play. <a href={source}>Open the MP4</a>.
          </p>
        )}
      </div>
  );
  if (compact) return player;
  return (
    <section className="dk-wrap dk-tour" id="tour" aria-labelledby={key}>
      {player}
      <div className="dk-tour-menu">
        <p>
          {name} <span>·</span> {products[product].kind}
        </p>
        <Heading as="h2" id={key}>{tour.title}</Heading>
        <ol aria-label={name + " tour chapters"}>
          {tour.chapters.map((chapter) => {
            const current = (started || over) && at === chapter.at;
            return (
              <li key={chapter.at}>
                <a
                  href={source + "#t=" + chapter.at}
                  onClick={(e) => choose(e, chapter.at)}
                  aria-current={current ? "step" : undefined}
                  aria-label={"Play from " + stamp(chapter.at) + ". " + chapter.name}
                  aria-describedby={key + "-" + chapter.at}
                >
                  <span className="dk-tour-time">
                    <Play size={10} fill="currentColor" />
                    {stamp(chapter.at)}
                  </span>
                  <span className="dk-tour-point">{chapter.name}</span>
                </a>
                <p id={key + "-" + chapter.at}>{chapter.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
