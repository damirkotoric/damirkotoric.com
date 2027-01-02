"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDownToLine, Check, ChevronDown, Globe, Mail, Camera } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { track } from "@/lib/analytics";
import { LabelMark, Record } from "@/components/practice/record";

export function Timeline({ stages }: { stages: { id: string; name: string; day: string }[] }) {
  const [current, setCurrent] = useState(stages[0].id);
  useEffect(() => {
    const nodes = stages.map(({ id }) => document.getElementById(id));
    let frame = 0;
    const read = () => {
      frame = 0;
      const threshold = Math.max(110, window.innerHeight * .29);
      const visited = nodes.filter(el => el && el.getBoundingClientRect().top <= threshold);
      setCurrent(visited.at(-1)?.id ?? stages[0].id);
    };
    const update = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, [stages]);
  return (
    <nav className="dk-timeline-index" aria-label="Project timeline">
      {stages.map(({ id, name, day }, i) => (
        <div key={id}>
          {day !== stages[i - 1]?.day && <h2>{day}</h2>}
          <a href={"#" + id} aria-current={current === id ? "location" : undefined}>{name}</a>
        </div>
      ))}
    </nav>
  );
}

const editions = [
  { colour: "Black", price: "£24" },
  { colour: "Red", price: "£28" },
];

const dates = ["14 May", "21 May", "28 May"];
const ReleaseContext = createContext<{ date: string; setDate: (date: string) => void } | null>(null);

export function Release({ children }: { children: ReactNode }) {
  const [date, setDate] = useState(dates[0]);
  return <ReleaseContext.Provider value={{ date, setDate }}>{children}</ReleaseContext.Provider>;
}

function useRelease() {
  const release = useContext(ReleaseContext);
  if (!release) throw new Error("The shop and launch drafts must share a release.");
  return release;
}

export function AlbumPage() {
  const { date } = useRelease();
  const [choice, select] = useState(0);
  const ready = useHydrated();
  const edition = editions[choice];
  function change(index: number) {
    select(index);
    track("demo_used", { item: "album_pressing" });
  }
  return (
    <section className="lt-shop" aria-label="Undertow album page prototype">
      <div className="lt-shop-bar"><LabelMark /> Low Tide Records</div>
      <div className="lt-product">
        <button className="lt-sample" type="button" disabled={!ready}
          aria-label={"Show " + editions[1 - choice].colour.toLowerCase() + " vinyl"}
          onClick={() => change(1 - choice)}>
          <Record key={edition.colour} ember={choice === 1} />
        </button>
        <div className="lt-info">
          <h2>Undertow</h2>
          <p>Mira Vale</p>
          <div className="lt-colours" role="group" aria-label="Vinyl colour">
            {editions.map(({ colour }, i) => (
              <button key={colour} type="button" disabled={!ready}
                aria-pressed={choice === i} onClick={() => change(i)}>
                <span aria-hidden="true" />{colour}
              </button>
            ))}
          </div>
          <p className="lt-shipping" aria-live="polite" aria-atomic="true">
            <span className="sr-only">{edition.colour} vinyl </span><b>{edition.price}</b> · Ships {date}
          </p>
        </div>
      </div>
      <details>
        <summary>Tracklist <ChevronDown size={18} /></summary>
        <div className="lt-tracks">
          <div><b>Side A</b><ol><li>Night Ferry</li><li>Undertow</li><li>Red Glass</li></ol></div>
          <div><b>Side B</b><ol start={4}><li>Heat Signal</li><li>Half Awake</li><li>Salt Lines</li></ol></div>
        </div>
      </details>
    </section>
  );
}

function releaseCopy(date: string) {
  return {
    shop: "Black vinyl £24 · Red vinyl £28",
    subject: "Mira Vale’s Undertow arrives " + date,
    body: "Side A opens with “Night Ferry”. Flip it over for “Heat Signal”. Pre-order Undertow on black or red vinyl. Both editions ship on " + date + ".",
    caption: "We matched the red vinyl to the sun on the sleeve. Mira Vale’s Undertow is out " + date + ". Pre-order via the link in our bio.",
    alt: "Mira Vale in silhouette against a red sun over the ocean. Undertow, out " + date + ".",
  };
}

function copyFile(date: string) {
  const { shop, subject, body, caption, alt } = releaseCopy(date);
  return [
    "LOW TIDE RECORDS · UNDERTOW", "Approved for " + date,
    "SHOP", "Mira Vale — Undertow", shop, "Ships " + date,
    "NEWSLETTER", "Subject: " + subject, body,
    "INSTAGRAM", caption, "Alt text: " + alt,
  ].join("\n\n");
}

// The preview is the export, so a date change can never leave the old date in the artwork.
function drawPoster(canvas: HTMLCanvasElement, cover: HTMLImageElement, date: string) {
  const pen = canvas.getContext("2d");
  if (!pen) return;
  pen.drawImage(cover, 0, 0, 1080, 1080);
  const fade = pen.createLinearGradient(0, 550, 0, 1080);
  fade.addColorStop(0, "transparent");
  fade.addColorStop(1, "rgba(8, 10, 25, .84)");
  pen.fillStyle = fade;
  pen.fillRect(0, 550, 1080, 530);
  pen.fillStyle = "#fff5e7";
  pen.textAlign = "center";
  pen.font = "bold 42px Arial, sans-serif";
  pen.fillText("M I R A   V A L E", 540, 92);
  pen.font = "bold 147px Arial, sans-serif";
  pen.fillText("UNDERTOW", 540, 892, 980);
  pen.font = "bold 60px Arial, sans-serif";
  pen.fillText("OUT " + date.toUpperCase(), 540, 995);
}

export function LaunchDesk() {
  const { date, setDate } = useRelease();
  const [approved, approve] = useState(false);
  const [cover, setCover] = useState<HTMLImageElement>();
  const [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ready = useHydrated();
  const copy = releaseCopy(date);
  const filename = "Undertow-" + date.replace(" ", "-");
  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      if (canvas.current?.getContext("2d")) setCover(image);
      else setFailed(true);
    };
    image.onerror = () => setFailed(true);
    image.src = "/media/week/undertow.webp";
    return () => { image.onload = image.onerror = null; };
  }, []);
  useEffect(() => {
    if (canvas.current && cover) drawPoster(canvas.current, cover, date);
  }, [cover, date]);

  // Keep each date together and briefly highlight the parts that changed.
  function dated(text: string) {
    const [before, after] = text.split(date);
    return <>{before}<span className="lt-date" key={date}>{date}</span>{after}</>;
  }

  function reschedule(next: string) {
    if (date === next) return;
    approve(false);
    setDate(next);
    track("demo_used", { item: "release_date" });
  }
  function saveArtwork() {
    if (!approved || !canvas.current || !cover) return;
    const link = document.createElement("a");
    link.href = canvas.current.toDataURL("image/jpeg", .96);
    link.download = filename + ".jpg";
    link.click();
  }
  return (
    <section className="lt-desk" aria-label="Record release automation">
      <div className="lt-schedule">
        <h2>Release date</h2>
        <div className="lt-dates" role="group" aria-label="Release date">
          {dates.map(d => (
            <button type="button" key={d} disabled={!ready} aria-pressed={d === date}
              onClick={() => reschedule(d)}>{d}</button>
          ))}
        </div>
      </div>
      <div className="lt-drafts">
        <div className="lt-text">
          <div>
            <h3><Globe /> Shop</h3>
            <b><a href="#prototype">Undertow · Mira Vale</a></b>
            <p>{copy.shop}</p>
            <p>Ships <strong>{dated(date)}</strong></p>
          </div>
          <div>
            <h3><Mail /> Newsletter</h3>
            <b>{dated(copy.subject)}</b>
            <p>{dated(copy.body)}</p>
          </div>
        </div>
        <div className="lt-post">
          <h3><Camera /> Instagram</h3>
          <canvas ref={canvas} width="1080" height="1080" role="img" aria-label={copy.alt} />
          <p>{dated(copy.caption)}</p>
        </div>
      </div>
      <div className="lt-approval">
        <div role="status" aria-atomic="true">
          {approved ? <span><Check size={17} /> Approved for {date}</span> : <span>3 drafts for {date}</span>}
          <small>Demo only. Nothing gets published.</small>
        </div>
        <button type="button" disabled={!ready} onClick={() => approve(!approved)}>
          {approved ? "Undo approval" : "Approve drafts"}
        </button>
      </div>
      {approved && (
        <div className="lt-files">
          <a download={filename + ".txt"} href={"data:text/plain;charset=utf-8," + encodeURIComponent(copyFile(date))}>
            <ArrowDownToLine /> Download copy
          </a>
          {failed ? <span>Artwork unavailable</span> : (
            <button type="button" disabled={!cover} onClick={saveArtwork}>
              <ArrowDownToLine /> Download artwork
            </button>
          )}
        </div>
      )}
    </section>
  );
}
