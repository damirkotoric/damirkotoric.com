"use client";

import { CopyLink } from "./copy-link";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import dynamic from "next/dynamic";

import Link, { rememberPosition } from "@/components/route-link";
import {
  ArrowDown,
  ArrowUpRight,
  Captions,
  ChevronLeft,
  ChevronRight,
  FileText,
  ListVideo,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { articlePath, isStudy } from "@/data/studies";
import {
  archiveFilm,
  chapters,
  exhibitAction,
  filmAsset,
  filmPath,
  films,
  filmSource,
  filmTime,
  hasFilm,
  isArticleFilm,
  isDecisionFilm,
  type FilmId,
} from "@/data/films";
import { watchPlayback } from "@/lib/playback";
import { track } from "@/lib/analytics";

const Reading = dynamic(() => import("./film-reading").then((m) => m.FilmReading));
const ChapterList = dynamic(() => import("./film-reading").then((m) => m.Chapters));
type Session = { id: FilmId; portrait: boolean; programme: FilmId[] } & LocalPreferences;
type LocalPreferences = { mute: boolean; captions: boolean };
type Panel = "chapters" | "text";
const bound = (n: number, max: number) => Math.max(0, Math.min(max, n));
const number = (n: number) => String(n).padStart(2, "0");
// WebKit may fetch a video with preload="none" when a track is present.
// Until the first play or seek the element only knows its poster.
function attach(video: HTMLVideoElement) {
  if (!video.hasAttribute("src") && video.dataset.src) video.src = video.dataset.src;
}

// Pausing a movie leaves its network and decoding resources alive in WebKit.
// Drop the media resource when the viewer closes or the film changes.
// Keep data-src intact so a fresh play still requires an explicit action.
function releaseMovie(video?: HTMLVideoElement | null) {
  if (!video) return;
  video.pause();
  if (video.hasAttribute("src")) {
    video.removeAttribute("src");
    video.load();
  }
}
const start = (video?: HTMLVideoElement | null) => {
  if (!video) return;
  attach(video);
  // A device can require a second tap, for instance when Low Power Mode is on.
  // The same Play button stays available in that case.
  if (video.ended) video.currentTime = 0;
  video.play()?.catch(() => {});
};
function fromLocation() {
  const { hash, pathname } = location;
  if (hash === "#reel" && pathname === "/") return "reel";
  if (hash === "#film" && pathname === "/product-redesign") return "redesign";
  if (pathname + hash === filmPath(archiveFilm)) return archiveFilm;
  if (hash === "#film") {
    const key = pathname.split("/")[2];
    if (hasFilm(key) && isArticleFilm(key) && pathname === articlePath(key)) return key;
  }
}

// Follow the order the visitor actually saw, including any topic filter.
// A single embedded film or direct link has no implicit playlist.
function filmsInView(opener: HTMLElement | null, id: FilmId) {
  if (!isDecisionFilm(id)) return [id];
  const group = opener?.closest(".dk-decision-tiles, .dk-project-decisions");
  if (!group) return [id];
  const films = new Set<FilmId>();
  for (const link of group.querySelectorAll<HTMLElement>("[data-film-play]")) {
    const key = link.dataset.filmPlay;
    if (hasFilm(key) && isDecisionFilm(key) && link.getClientRects().length) films.add(key);
  }
  return films.has(id) ? Array.from(films) : [id];
}

/** One native dialog for a whole page of links. Creating the video and
 * calling play in the originating event keeps the gesture intact on iOS.
 * The orientation is chosen once, so rotation never restarts the film. */
export function Cinema() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const launchPoint = useRef<{ url: string; top: number } | null>(null);
  const prefs = useRef<LocalPreferences>({ mute: false, captions: false });
  const [session, setSession] = useState<Session | null>(null);

  const open = useCallback((id: FilmId, button?: HTMLElement, play = true) => {
    const modal = dialog.current;
    if (!modal?.showModal || (!modal.open && document.querySelector("dialog[open]"))) return false;
    if (button) {
      opener.current = button;
      launchPoint.current = { url: location.href, top: window.scrollY };
    }
    // Preserve the current filter, fragment and scroll position. Back closes
    // the whole player, even after moving through several films in a row.
    if (!modal.open && play && button) {
      rememberPosition();
      history.pushState({ dkFilm: id }, "");
      history.scrollRestoration = "auto";
    } else if (modal.open && history.state?.dkFilm) {
      history.replaceState({ ...history.state, dkFilm: id }, "");
    }
    releaseMovie(modal.querySelector("video"));
    const portrait = matchMedia("(orientation: portrait) and (max-width: 1024px)").matches;
    const programme = filmsInView(opener.current, id);
    flushSync(() => setSession({ id, portrait, programme, ...prefs.current }));
    if (!modal.open) modal.showModal();
    modal.querySelector<HTMLElement>(".dk-screen")?.focus({ preventScroll: true });
    const node = modal.querySelector("video");
    if (node) {
      node.muted = prefs.current.mute;
      if (play) start(node);
    }
    return true;
  }, []);

  useEffect(() => {
    const modal = dialog.current;
    const launch = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.shiftKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLElement>("[data-film-play]");
      const id = link?.dataset.filmPlay;
      if (link && hasFilm(id) && open(id, link)) event.preventDefault();
    };
    const deepLink = () => {
      const stored = history.state?.dkFilm;
      const id = hasFilm(stored) ? stored : fromLocation();
      if (id && !modal?.open) {
        const link = document.querySelector<HTMLElement>('[data-film-play="' + id + '"]');
        if (link || stored) open(id, link ?? undefined, false);
      } else if (!id && modal?.open) modal.close();
    };
    const quiet = () => {
      if (document.hidden) dialog.current?.querySelector("video")?.pause();
    };
    const frame = requestAnimationFrame(deepLink);
    window.addEventListener("popstate", deepLink);
    window.addEventListener("hashchange", deepLink);
    document.addEventListener("click", launch);
    document.addEventListener("visibilitychange", quiet);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", deepLink);
      window.removeEventListener("hashchange", deepLink);
      document.removeEventListener("click", launch);
      document.removeEventListener("visibilitychange", quiet);
      modal?.querySelector("video")?.pause();
    };
  }, [open]);

  const close = () => {
    releaseMovie(dialog.current?.querySelector("video"));
    if (history.state?.dkFilm) history.back();
    else dialog.current?.close();
  };
  const follow = () => {
    // The destination replaces the temporary player entry. Let the new
    // page or in-page example take focus rather than refocusing the poster.
    opener.current = null;
    launchPoint.current = null;
    releaseMovie(dialog.current?.querySelector("video"));
    dialog.current?.close();
  };
  return (
    <dialog
      ref={dialog}
      className="dk-film"
      data-tall={session?.portrait || undefined}
      data-ratio={session?.id === "evidence-in-ai-reviews" && !session.portrait ? "8:5" : undefined}
      aria-label={session ? films[session.id].title : "Video player"}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onClose={() => {
        if (dialog.current?.open) return;
        releaseMovie(dialog.current?.querySelector("video"));
        setSession(null);
        const point = launchPoint.current;
        const link = opener.current;
        opener.current = null;
        launchPoint.current = null;
        if (!point || location.href !== point.url) return;
        history.scrollRestoration = "auto";
        const deepLink = fromLocation();
        if (deepLink) {
          const section = deepLink === archiveFilm ? "#internationalisation" : "";
          history.replaceState(history.state, "", location.pathname + location.search + section);
          if (section) document.getElementById(section.slice(1))?.scrollIntoView({ behavior: "instant" });
        }
        link?.focus({ preventScroll: true });
        if (location.hash) requestAnimationFrame(() => {
          if (location.href !== point.url || dialog.current?.open || !link?.isConnected) return;
          window.scrollTo({ top: point.top, behavior: "instant" });
          link.focus({ preventScroll: true });
        });
      }}
    >
      {session && (
        <Screening
          key={session.id}
          session={session}
          remember={(key, value) => {
            prefs.current[key] = value;
          }}
          change={open}
          close={close}
          follow={follow}
          replace={!!history.state?.dkFilm}
        />
      )}
    </dialog>
  );
}

type PlayerProps = {
  session: Session;
  remember: (key: keyof LocalPreferences, value: boolean) => void;
  change: (key: FilmId) => void;
  close: () => void;
  follow: () => void;
  replace: boolean;
};

function Screening({
  session: { id, portrait, programme, mute: initialMute, captions: initialCaptions },
  remember,
  change,
  close,
  follow,
  replace,
}: PlayerProps) {
  const player = useRef<HTMLVideoElement>(null);
  const showreel = id === "reel";
  const article = isArticleFilm(id);
  const movie = films[id];
  const max = movie.duration;
  const index = showreel ? -1 : programme.indexOf(id);
  const next = (step = 1) => programme[(index + programme.length + step) % programme.length];
  const stage = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const pendingSeek = useRef<number | null>(null);
  const counted = useRef(false);
  const completed = useRef(false);
  const [paused, setPaused] = useState(true);
  const [done, setDone] = useState(false);
  const [muted, setMuted] = useState(initialMute);
  const [cc, setCc] = useState(initialCaptions);
  const [full, setFull] = useState(false);
  const [failure, setFailure] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [elapsed, tick] = useState(0);
  const [panel, setPanel] = useState<Panel | null>(null);
  const tall = portrait && !portraitFailed;
  const chapter = Math.max(0, chapters.filter((c) => c.time <= elapsed).length - 1);
  const example = id === archiveFilm
    ? { target: "archive-gallery", label: "Browse the gallery" }
    : article && location.pathname === articlePath(id)
      ? { target: "try", label: exhibitAction[id] }
      : null;

  useEffect(() => {
    const update = () => setFull(!!document.fullscreenElement);
    const node = player.current;
    const stopWatching = node ? watchPlayback(node) : undefined;
    document.addEventListener("fullscreenchange", update);
    return () => {
      stopWatching?.();
      document.removeEventListener("fullscreenchange", update);
      // Strict Mode also runs cleanup while a live player is still on screen.
      if (node && !node.isConnected) releaseMovie(node);
    };
  }, [player]);

  // A lazily loaded transcript might mount several frames after the click.
  // Move focus only once the panel and its controls have committed.
  useLayoutEffect(() => {
    if (panel) overlay.current?.focus({ preventScroll: true });
    else if (returnTo.current) {
      returnTo.current.focus({ preventScroll: true });
      returnTo.current = null;
    }
  }, [panel]);

  function showPanel(type: Panel, button: HTMLButtonElement) {
    returnTo.current = button;
    player.current?.pause();
    setPanel(type);
  }
  function hidePanel() {
    setPanel(null);
  }
  function seek(time: number) {
    const node = player.current;
    const to = bound(time, max);
    if (!node) return;
    attach(node);
    if (node.readyState === 0) {
      if (pendingSeek.current === null) node.load();
      pendingSeek.current = to;
    } else node.currentTime = to;
    tick(to);
    setDone(to >= max);
  }
  function toggle() {
    const node = player.current;
    if (node?.paused) start(node);
    else node?.pause();
  }
  function mute() {
    const node = player.current;
    if (!node) return;
    node.muted = !node.muted;
    remember("mute", node.muted);
    setMuted(node.muted);
  }
  function captions(nextValue: boolean) {
    // The silent reel already displays the full text on the video.
    // Keep caption preferences for the next film with sound.
    if (showreel) return;
    const node = player.current;
    if (!node?.textTracks[0]) return;
    node.textTracks[0].mode = nextValue ? "showing" : "disabled";
    remember("captions", nextValue);
    setCc(nextValue);
  }
  async function expand() {
    const node = player.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (stage.current?.requestFullscreen && document.fullscreenEnabled)
        await stage.current.requestFullscreen();
      else if (node?.webkitEnterFullscreen) {
        attach(node);
        node.webkitEnterFullscreen();
      } else setFull((f) => !f);
    } catch {
      setFull((f) => !f);
    }
  }
  const playLabel = done ? "Replay" : paused ? "Play" : "Pause";
  const Icon = done ? RotateCcw : paused ? Play : Pause;
  return (
    <div
      className="dk-screen"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (panel) {
          if (e.key === "Escape") {
            e.preventDefault();
            hidePanel();
          }
          return;
        }
        if (e.target instanceof HTMLInputElement) return;
        switch (e.key.toLowerCase()) {
          case " ":
            if (e.target instanceof HTMLButtonElement) return;
            if (e.target instanceof HTMLAnchorElement) return;
            toggle();
            break;
          case "k":
            toggle();
            break;
          case "m":
            if (showreel) return;
            mute();
            break;
          case "f":
            void expand();
            break;
          case "c":
            captions(!cc);
            break;
          case "arrowleft":
            seek(elapsed - 5);
            break;
          case "arrowright":
            seek(elapsed + 5);
            break;
          case "escape":
            if (!full || document.fullscreenElement) return;
            setFull(false);
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <div className="dk-screen-bar" inert={!!panel}>
        {!article ? (
          <span className="dk-single-project">
            {showreel ? "Showreel" : id === archiveFilm ? "Internationalisation" : movie.title}
          </span>
        ) : programme.length > 1 ? (
          <div className="dk-programme" role="group" aria-label="Videos in this selection">
            <button
              type="button"
              aria-label="Previous video"
              title={films[next(-1)].project + " · " + films[next(-1)].title}
              onClick={() => change(next(-1))}
            >
              <ChevronLeft size={21} />
            </button>
            <span aria-live="polite" aria-atomic="true">
              {number(index + 1)} <span>/</span> {number(programme.length)}
            </span>
            <button
              type="button"
              aria-label="Next video"
              title={films[next()].project + " · " + films[next()].title}
              onClick={() => change(next())}
            >
              <ChevronRight size={21} />
            </button>
            <span className="dk-screen-edition">Videos</span>
          </div>
        ) : (
          <span className="dk-single-project">{isStudy(id) ? "Usability testing" : "Design decision"}</span>
        )}
        <div className="dk-screen-tools">
          <CopyLink
            key={id}
            path={filmPath(id)}
            label="Video link"
            className="dk-chip-text"
            onCopy={() => track("film_link_copied", { item: id })}
          />
          <button
            type="button"
            className="dk-screen-close"
            aria-label={showreel ? "Close reel" : "Close video"}
            onClick={close}
          >
            <X size={22} />
          </button>
        </div>
      </div>
      <div
        ref={stage}
        inert={!!panel}
        className="dk-screen-player"
        data-full={full || undefined}
        data-portrait={tall || undefined}
      >
        <div className="dk-screen-inner">
          <video
            ref={player}
            aria-label={movie.title}
            data-src={filmSource(id, tall)}
            poster={filmAsset(id, tall ? "poster-tall.jpg" : "poster.jpg")}
            playsInline
            preload="none"
            onLoadStart={() => setBuffering(false)}
            onPlay={() => {
              setPaused(false);
              setDone(false);
            }}
            onLoadedMetadata={(e) => {
              if (pendingSeek.current !== null) {
                e.currentTarget.currentTime = pendingSeek.current;
                pendingSeek.current = null;
              }
              captions(cc);
              setMuted(!!player.current?.muted);
            }}
            onWaiting={() => setBuffering(true)}
            onCanPlay={() => setBuffering(false)}
            onPlaying={() => {
              setBuffering(false);
              setDone(false);
              setPaused(false);
              if (!counted.current) {
                track(showreel ? "reel_played" : "film_played", { item: id });
                counted.current = true;
              }
            }}
            onTimeUpdate={(e) => tick(e.currentTarget.currentTime)}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onPause={(e) => setPaused(e.currentTarget.paused)}
            onEnded={() => {
              setDone(true);
              setPaused(true);
              if (!completed.current) {
                track("film_finished", { item: id });
                completed.current = true;
              }
            }}
            onError={(e) => {
              if (tall) {
                const node = e.currentTarget;
                setPortraitFailed(true);
                node.src = filmSource(id);
                setPaused(true);
                start(node);
              } else {
                setFailure(true);
                setBuffering(false);
              }
            }}
          >
            {!showreel && <track label="English" kind="captions" srcLang="en" src={filmAsset(id, "en.vtt")} />}
            {showreel && (
              <track label="Chapters" kind="chapters" srcLang="en" src={filmAsset(id, "chapters.vtt")} />
            )}
          </video>
          {failure ? (
            <div className="dk-screen-error" role="status">
              <p>The movie couldn’t load.</p>
              <a href={filmSource(id)}>Open MP4</a>
              <a href={filmAsset(id, "transcript.txt")}>Read transcript</a>
            </div>
          ) : (
            <button
              type="button"
              tabIndex={-1}
              aria-label={playLabel + " video"}
              onClick={toggle}
              onDoubleClick={() => void expand()}
              className="dk-screen-hit"
            >
              {buffering && !paused ? (
                <span className="dk-loading" />
              ) : (
                paused && (done || elapsed === 0) && (
                  <span className="dk-screen-main-play">
                    <Icon size={29} fill={done ? "none" : "currentColor"} strokeWidth={done ? 2 : 1.7} />
                  </span>
                )
              )}
            </button>
          )}
        </div>
        {!failure && (
          <div className="dk-controls" role="group" aria-label="Playback">
            <button type="button" onClick={toggle} aria-label={playLabel} title={playLabel + " (K)"}>
              <Icon size={20} fill={done ? "none" : "currentColor"} />
            </button>
            <span className="dk-timer">{filmTime(Math.floor(elapsed))}</span>
            <Scrubber id={id} elapsed={elapsed} onSeek={seek} />
            <span className="dk-timer dk-runtime">{filmTime(max)}</span>
            {!showreel && (
              <button
                type="button"
                aria-label={muted ? "Unmute" : "Mute"}
                title={muted ? "Unmute (M)" : "Mute (M)"}
                onClick={mute}
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            )}
            {!showreel && (
              <button
                type="button"
                aria-label="English captions"
                aria-pressed={cc}
                onClick={() => captions(!cc)}
                title="English captions (C)"
              >
                <Captions size={22} />
              </button>
            )}
            <button
              type="button"
              aria-label={full ? "Exit full screen" : "Full screen"}
              title="Full screen (F)"
              onClick={() => void expand()}
            >
              {full ? <Minimize size={20} /> : <Maximize size={19} />}
            </button>
          </div>
        )}
      </div>
      <div className="dk-screen-meta" inert={!!panel}>
        <div className="dk-screen-caption">
          <p>{movie.project}</p>
          <h2>{movie.title}</h2>
        </div>
        <div className="dk-film-actions">
          <button
            type="button"
            className="dk-chip-text"
            onClick={(e) => showPanel("text", e.currentTarget)}
            aria-expanded={panel === "text"}
          >
            <FileText size={17} /> Transcript
          </button>
          {showreel ? (
            <button
              type="button"
              className="dk-film-action"
              onClick={(e) => showPanel("chapters", e.currentTarget)}
              aria-expanded={panel === "chapters"}
            >
              <ListVideo size={20} /> Chapters
            </button>
          ) : id === "redesign" ? (
            <Link className="dk-film-action" href="/work#selected" replace={replace} onNavigate={follow}>
              See the work <ArrowUpRight size={16} />
            </Link>
          ) : example ? (
            <Link
              className="dk-film-action"
              href={"#" + example.target}
              replace={replace}
              onNavigate={(event) => {
                const target = document.getElementById(example.target);
                follow();
                if (!target) return;
                // Jump to the controls already on this page without refetching it.
                event.preventDefault();
                const hash = "#" + target.id;
                if (replace) history.replaceState(null, "", hash);
                else history.pushState(null, "", hash);
                target.focus({ preventScroll: true });
                target.scrollIntoView({ block: "start", behavior: "instant" });
              }}
            >
              {example.label} <ArrowDown size={16} />
            </Link>
          ) : (
            <Link className="dk-film-action" href={article ? articlePath(id) + "#try" : "/craft#internationalisation"} replace={replace} onNavigate={follow}>
              {article ? exhibitAction[id] : "Compare layouts"} <ArrowUpRight size={16} />
            </Link>
          )}
        </div>
      </div>
      {panel && (
        <div
          className="dk-screen-panel"
          role="dialog"
          aria-modal="true"
          aria-label={panel === "text" ? "Video transcript" : "Showreel chapters"}
          onKeyDown={(e) => {
            if (e.key !== "Tab") return;
            const nodes = e.currentTarget.querySelectorAll<HTMLElement>("a,button");
            const first = nodes[0];
            const last = nodes[nodes.length - 1];
            if (e.shiftKey && [overlay.current, first].includes(document.activeElement as HTMLElement)) {
              last?.focus();
              e.preventDefault();
            } else if (!e.shiftKey && document.activeElement === last) {
              first?.focus();
              e.preventDefault();
            }
          }}
        >
          <div className="dk-screen-panel-inner" ref={overlay} tabIndex={-1}>
            <div>
              <button type="button" className="dk-chip-text" onClick={hidePanel}>
                <ChevronLeft size={18} /> Back to video
              </button>
              <button type="button" aria-label="Close player" onClick={close}>
                <X size={21} />
              </button>
            </div>
            <h2>{panel === "chapters" ? "Chapters" : movie.title}</h2>
            {panel === "text" ? (
              <Reading slug={id} />
            ) : (
              <ChapterList
                current={chapter}
                close={follow}
                replace={replace}
                play={(time) => {
                  hidePanel();
                  seek(time);
                  start(player.current);
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Scrubber({ id, elapsed, onSeek }: { id: FilmId; elapsed: number; onSeek: (n: number) => void }) {
  const [peek, setPeek] = useState<number>();
  const duration = films[id].duration;
  const max = Math.ceil(duration * 10);
  const pos = bound(elapsed / duration, 1);
  const second = Math.floor(bound(peek ?? 0, Math.ceil(duration) - 1));
  const rows = Math.ceil(duration / 10);
  return (
    <div className="dk-scrub" style={{ "--progress": (100 * pos).toFixed(2) + "%" } as CSSProperties}>
      <div className="dk-scrub-line">
        {id === "reel" &&
          chapters.slice(1).map((c) => <i key={c.time} style={{ left: (100 * c.time) / duration + "%" }} />)}
      </div>
      <input
        type="range"
        aria-label="Seek in video"
        min={0}
        max={max}
        value={bound(Math.round(elapsed * 10), max)}
        aria-valuetext={filmTime(Math.floor(elapsed)) + " of " + filmTime(duration)}
        onChange={(e) => onSeek(Number(e.currentTarget.value) / 10)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            onSeek(elapsed + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          setPeek(bound((e.clientX - b.left) / b.width, 1) * duration);
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") setPeek(undefined);
        }}
        onPointerCancel={() => setPeek(undefined)}
        onPointerLeave={() => setPeek(undefined)}
      />
      {peek !== undefined && (
        <span className="dk-peek" aria-hidden="true" style={{ left: (100 * peek) / duration + "%" }}>
          <span
            style={{
              backgroundImage: 'url("' + filmAsset(id, "scrub.jpg") + '")',
              backgroundSize: "1000% " + 100 * rows + "%",
              backgroundPosition:
                (second % 10) * (100 / 9) + "% " + (Math.floor(second / 10) * 100) / (rows - 1) + "%",
            }}
          />
          <span>{filmTime(second)}</span>
        </span>
      )}
    </div>
  );
}
