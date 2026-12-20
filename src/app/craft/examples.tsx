"use client";

import Image from "next/image";
import Link from "@/components/route-link";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  CircleCheck,
  FileImage,
  FolderClosed,
  RotateCw,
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
      <div className="og-view" aria-live="polite" aria-atomic="true">
        <Link className={search ? "search-example" : "chat-example"} href={"/portfolio/" + project.slug}>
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
            <small>damirkotoric.com{search && " › portfolio › " + project.slug}</small>
            <b>{project.title}</b>
            {search && <span>{project.description}</span>}
          </span>
        </Link>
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
  const [dark, change] = useState(false);
  return (
    <div className="craft-demo train-demo">
      <div className="craft-options" role="group" aria-label="Ticket appearance">
        <button type="button" aria-pressed={!dark} onClick={() => change(false)}>
          Light
        </button>
        <button type="button" aria-pressed={dark} onClick={() => change(true)}>
          Dark
        </button>
      </div>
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
      <div
        className="train-ticket"
        data-night={dark}
        style={{ fontSize: size + "%" }}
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
    </div>
  );
}
