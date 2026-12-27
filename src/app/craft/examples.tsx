"use client";

import Image from "next/image";
import { useDemoPlayback } from "@/hooks/use-demo-playback";
import { useTheme } from "next-themes";
import { useHydrated } from "@/hooks/use-hydrated";
import Link from "@/components/route-link";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  CircleCheck,
  FileImage,
  FolderClosed,
  Play,
  RotateCw,
  Search,
  UserRound,
  TrainFront,
  TriangleAlert,
} from "lucide-react";

const states = ["Empty", "Loading", "Many", "Progress", "Error", "Success"] as const;
type Stage = (typeof states)[number];

export function Upload() {
  const [stage, setStage] = useState<Stage>("Error");
  const [retrying, retry] = useState(false);
  const status = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!retrying) return;
    const timeout = setTimeout(() => {
      retry(false);
      setStage("Success");
    }, 1400);
    return () => clearTimeout(timeout);
  }, [retrying]);
  const progress = stage === "Progress";
  const complete = stage === "Success";
  const failed = stage === "Error";
  const count = retrying || failed ? 49 : progress ? 32 : 50;
  function choose(next: Stage) {
    retry(false);
    setStage(next);
  }
  return (
    <div className="craft-demo upload-demo">
      <div role="group" aria-label="Show an upload state" className="craft-options">
        {states.map((name) => (
          <button key={name} type="button" aria-pressed={stage === name} onClick={() => choose(name)}>
            {name}
          </button>
        ))}
      </div>
      <div className="upload-sheet" data-stage={stage}>
        <div className="upload-title">
          <FolderClosed aria-hidden="true" /> Project covers
        </div>
        <div className="upload-content" ref={status} tabIndex={-1} role="status" aria-atomic="true">
          {stage === "Empty" ? (
            <>
              <b>No images yet</b>
              <span>Add your first project cover.</span>
            </>
          ) : stage === "Loading" ? (
            <>
              <b>Opening folder…</b>
              <span className="upload-loader" />
            </>
          ) : stage === "Many" ? (
            <>
              <b>50 images</b>
              <div className="upload-thumbs">
                {["booking-com", "harvard", "beyondwords", "nametag"].map((slug) => (
                  <Image key={slug} src={"/images/share/" + slug + ".jpg"} width={96} height={64} alt="" />
                ))}
                <span>+46</span>
              </div>
            </>
          ) : (
            <>
              <b>
                {complete ? "All 50 files uploaded" : count + " of 50 files uploaded"}
                {complete && <CircleCheck aria-hidden="true" />}
              </b>
              <progress max="50" value={count} aria-label="Files uploaded" />
              {failed ? (
                <span>
                  <TriangleAlert size={19} aria-hidden="true" /> Connection lost. One file left.
                </span>
              ) : (
                <span>
                  <FileImage size={19} aria-hidden="true" />
                  {complete
                    ? "Lighthouse.jpg saved"
                    : retrying
                      ? "Retrying Lighthouse.jpg…"
                      : "Uploading Beamy.jpg…"}
                </span>
              )}
            </>
          )}
        </div>
        {stage !== "Loading" && (
          <button
            className="upload-action"
            type="button"
            onClick={() => {
              status.current?.focus({ preventScroll: true });
              if (failed) {
                retry(true);
                setStage("Progress");
              } else
                choose(stage === "Empty" ? "Progress" : progress ? "Error" : complete ? "Many" : "Empty");
            }}
          >
            {failed ? (
              <>
                Retry Lighthouse.jpg <RotateCw size={17} />
              </>
            ) : stage === "Empty" ? (
              "Try a sample upload"
            ) : progress ? (
              "Simulate a lost connection"
            ) : complete ? (
              "View folder"
            ) : (
              "Try an empty folder"
            )}
          </button>
        )}
      </div>
    </div>
  );
}

type Project = {
  slug: string;
  name: string;
  title: string;
  description: string;
  image: { url: string; alt: string };
};

function NearbyResult() {
  return (
    <div className="og-result" aria-hidden="true">
      <span /><span /><span />
    </div>
  );
}

export function Previews({ projects }: { projects: Project[] }) {
  const [project, select] = useState(projects[0]);
  const [search, showSearch] = useState(false);
  return (
    <div className="craft-demo og-demo">
      <div className="craft-options" role="group" aria-label="Preview format">
        <button type="button" aria-pressed={!search} onClick={() => showSearch(false)}>
          Group chat
        </button>
        <button type="button" aria-pressed={search} onClick={() => showSearch(true)}>
          Search result
        </button>
      </div>
      <div className="og-view" data-format={search ? "search" : "chat"} aria-live="polite" aria-atomic="true">
        {search ? (
          <div aria-hidden="true">
            <div className="og-query"><Search size={17} /><span /></div>
            <NearbyResult />
          </div>
        ) : (
          <div className="og-thread" aria-hidden="true">
            <span className="og-reply" />
            <span className="og-message"><UserRound size={16} /></span>
          </div>
        )}
        <Link className={search ? "search-example" : "chat-example"} href={"/work/" + project.slug}>
          {!search && (
            <Image
              key={project.slug}
              src={project.image.url}
              width={1200}
              height={630}
              alt={project.image.alt}
              sizes="(max-width: 860px) 75vw, (max-width: 1200px) 38vw, 456px"
            />
          )}
          <span>
            <small>damirkotoric.com{search && " › work › " + project.slug}</small>
            <b>{project.title}</b>
            {search && <span>{project.description}</span>}
          </span>
        </Link>
        {search ? <NearbyResult /> : (
          <div className="og-thread" aria-hidden="true">
            <span className="og-message"><UserRound size={16} /></span>
            <span className="og-reply" />
          </div>
        )}
      </div>
      <div className="craft-picks" role="group" aria-label="Choose a case study">
        {projects.map((p) => (
          <button key={p.slug} type="button" aria-pressed={p.slug === project.slug} onClick={() => select(p)}>
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Ticket() {
  const [size, resize] = useState(100);
  return (
    <div className="craft-demo train-demo">
      <label className="ticket-size">
        Text size
        <input
          type="range"
          min={100}
          max={200}
          step={5}
          value={size}
          aria-valuetext={size + " percent"}
          onChange={(e) => resize(e.target.valueAsNumber)}
        />
        <span aria-hidden="true">{size}%</span>
      </label>
      <div className="ticket-stage">
        <TrainTicket size={200} measure />
        <TrainTicket size={size} />
      </div>
    </div>
  );
}

function TrainTicket({ size, measure = false }: { size: number; measure?: boolean }) {
  return (
    <div
      className="train-ticket"
      style={{ fontSize: size + "%" }}
      aria-hidden={measure || undefined}
      role="group"
      aria-label="Example train ticket"
    >
      <div>
        <TrainFront aria-hidden="true" /> Intercity 624
      </div>
      <strong>
        Amsterdam <ArrowRight aria-label="to" role="img" /> Rotterdam
      </strong>
      <dl>
        <div>
          <dt>Departure</dt>
          <dd>09:15</dd>
        </div>
        <div>
          <dt>Coach</dt>
          <dd>6</dd>
        </div>
        <div>
          <dt>Seat</dt>
          <dd>24A</dd>
        </div>
      </dl>
      <p>
        Platform changed from <s>4</s> to <b>12</b>
      </p>
    </div>
  );
}

function PageSample() {
  return (
    <svg viewBox="0 0 136 112" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="10" r="2" />
      <circle cx="19" cy="10" r="2" />
      <circle cx="26" cy="10" r="2" />
      <path opacity=".13" d="M0 19h136v1H0z" />
      <rect x="14" y="32" width="68" height="8" rx="2" />
      <path fill="#ffde36" d="M12 45l49-2 1 12-50 2z" />
      <rect x="14" y="47" width="44" height="6" rx="1" fill="#131416" />
      <g opacity=".48">
        <rect x="14" y="68" width="104" height="4" rx="2" />
        <rect x="14" y="77" width="78" height="4" rx="2" />
      </g>
      <rect x="14" y="90" width="32" height="11" rx="5.5" />
    </svg>
  );
}

export function Appearance() {
  const ready = useHydrated();
  const { theme, setTheme } = useTheme();
  return (
    <div className="craft-demo site-appearance" role="group" aria-label="Site colour scheme">
      {["Light", "Dark", "System"].map((name) => {
        const value = name.toLowerCase();
        return (
          <button
            type="button"
            key={value}
            disabled={!ready}
            aria-pressed={(ready ? theme : "system") === value}
            onClick={() => setTheme(value)}
          >
            <span className="page-sample" data-scheme={value}>
              <PageSample />
              {value === "system" && <PageSample />}
            </span>
            {name}
          </button>
        );
      })}
    </div>
  );
}

export function FeatureUpdate() {
  const media = useRef<HTMLVideoElement>(null);
  useDemoPlayback(media);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = "/media/craft/bookmarks-vertical.mp4";
  const title = "Introducing Bookmarks in Beamy";

  function play() {
    const video = media.current;
    const frame = video?.parentElement;
    if (!video || !frame) return;
    const bounds = frame.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      frame.scrollIntoView({ block: "center", behavior: "instant" });
    }
    video.src = src;
    video.hidden = false;
    setStarted(true);
    video.focus({ preventScroll: true });
    void video.play().catch((error: DOMException) => {
      if (error.name === "NotSupportedError") setFailed(true);
    });
  }

  return (
    <div className="craft-update">
      {!started && (
        <button className="dk-featured-play" aria-label={"Watch " + title + ", 26 seconds"} onClick={play}>
          <Image src="/media/craft/bookmarks-vertical.jpg" width={720} height={1280} alt="" unoptimized />
          <span className="dk-watch dk-watch-hero">
            <span className="dk-watch-icon"><Play size={14} fill="currentColor" /></span>
            <span>Watch video</span>
            <span className="dk-time">0:26</span>
          </span>
        </button>
      )}
      <video
        ref={media}
        data-demo-media=""
        controls
        playsInline
        hidden={!started}
        preload="none"
        aria-label={title}
        width={720}
        height={1280}
        onError={() => setFailed(true)}
      >
        <track src="/media/craft/bookmarks-vertical.en.vtt" kind="captions" srcLang="en" label="English" />
      </video>
      {failed && <a className="dk-text-link" href={src}>Download the Bookmarks video</a>}
    </div>
  );
}
