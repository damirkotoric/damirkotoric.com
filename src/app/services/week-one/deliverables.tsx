"use client";

import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, Download, RotateCcw } from "lucide-react";
import { Artwork } from "@/components/practice/artwork";
import { TarnMark } from "@/components/practice/tarn-mark";
import { useHydrated } from "@/hooks/use-hydrated";
import { usePageQuery } from "@/hooks/use-page-query";
import { track } from "@/lib/analytics";
import { audit, cabins, type Design, modelPhoto, models, money, savedDesign, standardRate } from "./quoting";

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

function useProjectState(start: ReturnType<typeof savedDesign>) {
  const [design, setDesign] = useState<Design>(start.design);
  const [rate, setRate] = useState(start.rate);
  const [processed, setProcessed] = useState(false);
  const [active, select] = useState(0);
  const ready = useHydrated();

  function revise(change: Partial<Design>) {
    setDesign(old => ({ ...old, ...change }));
    // A change to the price or the site invalidates the entire previous export.
    setProcessed(false);
    select(0);
  }
  function reprice(next: number) {
    setRate(next);
    setProcessed(false);
  }
  function run(fromBuilder = false) {
    if (fromBuilder) select(0);
    setProcessed(true);
    track("demo_used", { item: "tarn_sales" });
  }
  return { design, revise, rate, reprice, ready, processed, active, select, run };
}

const Context = createContext<ReturnType<typeof useProjectState> | null>(null);

export function Project({ children }: { children: ReactNode }) {
  const start = savedDesign(usePageQuery());
  return <ProjectSession key={JSON.stringify(start)} start={start}>{children}</ProjectSession>;
}

function ProjectSession({ children, start }: { children: ReactNode; start: ReturnType<typeof savedDesign> }) {
  const value = useProjectState(start);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useProject() {
  const project = useContext(Context);
  if (!project) throw new Error("Tarn controls need a project");
  return project;
}

export function HeroCabin() {
  const { design: { model }, revise, ready } = useProject();
  const cabin = cabins[model];
  function choose(step: number) {
    revise({ model: models[(models.indexOf(model) + step + models.length) % models.length] });
  }
  return (
    <div className="tn-hero" role="group" aria-label="Explore the cabin designs">
      <a href="#planner" aria-label={"Configure " + cabin.name}>
        <Artwork key={model} src={modelPhoto(model)} width={1350} height={900}
          alt={cabin.alt} loading="eager" fetchPriority="high" />
        <TarnMark />
        <span className="tn-hero-name" aria-live="polite" aria-atomic="true">
          <strong>{cabin.name}</strong>
          {cabin.rooms} · {cabin.length * cabin.width} m²
        </span>
      </a>
      <div>
        <button type="button" disabled={!ready} aria-label="Previous cabin" onClick={() => choose(-1)}><ArrowLeft /></button>
        <button type="button" disabled={!ready} aria-label="Next cabin" onClick={() => choose(1)}><ArrowRight /></button>
      </div>
    </div>
  );
}

export function PricingAudit() {
  const { rate, reprice, ready } = useProject();
  const rows = audit(rate);
  const [open, setOpen] = useState<string | null>("Miena");
  const flagged = rows.filter(r => r.difference !== 0);
  return (
    <section className="tn tn-audit" aria-label="Quote audit">
      <div className="tn-toolbar">
        <h2>Quote audit</h2>
        <a href="/media/week/tarn-rates.pdf" download="Tarn-cabin-pricing.pdf" className="tn-inline">
          Rate card <Download aria-hidden="true" />
        </a>
      </div>
      <div className="tn-table">
        <div className="tn-columns"><span>Site</span><span>Original</span><span>Repriced</span><span>Change</span></div>
        {rows.map(row => {
          const expanded = open === row.town;
          return (
            <div className="tn-audit-row" key={row.town}>
              <button type="button" disabled={!ready} className="tn-columns" onClick={() => setOpen(expanded ? null : row.town)}
                aria-expanded={expanded} aria-controls={"quote-" + row.town}>
                <span>{row.town}<small>{row.cabin.name} · {row.km} km</small></span>
                <span>{money(row.original)}</span>
                <span>{money(row.revised)}</span>
                <span data-delta={Math.sign(row.difference)}>
                  {row.difference === 0 ? "Match" : (row.difference < 0 ? "−" : "+") + money(Math.abs(row.difference))}
                </span>
                <ChevronDown aria-hidden="true" />
              </button>
              <div className="tn-row-detail" hidden={!expanded} id={"quote-" + row.town}>
                <p>{row.note}</p>
                <p>{row.lines.map(l => l.label + " " + money(l.amount)).join(" + ")} + {row.distance > 0 ? row.distance + " km × " + money(rate) : "included delivery"} = <b>{money(row.revised)}</b></p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="tn-audit-controls" id="research">
        <label className="tn-range">
          <span>Freight after 50 km <b>{money(rate)} / km</b></span>
          <input type="range" min="20" max="70" step="5" disabled={!ready} value={rate} aria-label="Freight rate per kilometre" aria-valuetext={money(rate) + " per kilometre"} onChange={e => reprice(Number(e.target.value))} />
        </label>
        <span role="status">{flagged.length} of {rows.length} differ</span>
        <button type="button" disabled={rate === standardRate} onClick={() => reprice(standardRate)} className="tn-inline"><RotateCcw /> Reset</button>
      </div>
      <p className="tn-fine">Changing this rate reprices all six jobs, the cabin builder and the sales inbox.</p>
    </section>
  );
}
