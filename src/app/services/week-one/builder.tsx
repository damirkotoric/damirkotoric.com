"use client";

import { useState } from "react";
import { ArrowRight, Check, Columns2, MessageCircle, X } from "lucide-react";
import { Artwork } from "@/components/practice/artwork";
import { TarnMark } from "@/components/practice/tarn-mark";
import { track } from "@/lib/analytics";
import { useProject } from "./deliverables";
import { plan } from "./plan";
import { Exterior } from "./exterior";
import { Viewer } from "./viewer";
import { CabinChat } from "./chat";
import { exteriorAlt } from "./regions";
import { DownloadFile } from "./download";
import {
  cabins, cost, estimate, enquiry, extras, models, money, modelPhoto, options, processBatch,
  type Access, type Design, type Model, initial,
} from "./quoting";

const accessChoices: [Access, string][] = [["clear", "Clear"], ["tight", "Tight"], ["unknown", "Not sure"]];

function Drawing({ design }: { design: Design }) {
  const { src, width, height } = plan(design);
  const cabin = cabins[design.model];
  return (
    <Artwork src={src} width={width} height={height}
      alt={cabin.name + " concept plan. " + cabin.rooms + ", " + cabin.length + " by " + cabin.width + " metres, with " + (design.upgrades.includes("deck") ? "an extended 2.4 metre" : "a standard 1.2 metre") + " deck." + exteriorAlt(design.upgrades.filter(u => u !== "deck"))} />
  );
}

export function PriceLines({ design, rate, final }: { design: Design; rate: number; final?: boolean }) {
  const { lines, freight, distance, subtotal, total } = estimate(design, rate);
  return (
    <dl className="tn-lines">
      {lines.map(({ label, amount }) => <div key={label}><dt>{label}</dt><dd>{money(amount)}</dd></div>)}
      <div>
        <dt>Delivery {freight ? "(" + distance + " km × " + money(rate) + ")" : ""}</dt>
        <dd>{freight === null ? "Site check" : freight === 0 ? "Included" : money(freight)}</dd>
      </div>
      <div><dt>{total === null ? "Before delivery" : final ? "Quote incl. GST" : "Estimate incl. GST"}</dt><dd>{money(total ?? subtotal)}</dd></div>
    </dl>
  );
}

export function CabinBuilder() {
  const { example } = useProject();
  return <Planner key={example?.question ?? "custom"} />;
}

function Planner() {
  const { design, revise, rate, ready, run } = useProject();
  const { model, upgrades, km, budget, access } = design;
  const [view, setView] = useState<"photo" | "plan" | "3d">("photo");
  const [compare, showComparison] = useState(false);
  const { cabin, total, subtotal, review, over } = estimate(design, rate);
  function choose(m: Model) {
    if (m !== model) revise({ model: m });
    showComparison(false);
    track("demo_used", { item: "tarn_model" });
  }
  return (
    <section id="planner" aria-label="Design a Tarn cabin" className="tn tn-builder">
      <div className="tn-toolbar">
        <TarnMark />
        {!compare && <a className="tn-inline tn-chat-link" href="#chat"><MessageCircle /> Ask Tarn</a>}
        <button type="button" disabled={!ready} className="tn-inline" aria-label={compare ? undefined : "Compare models"} aria-expanded={compare} aria-controls="compare-cabins" onClick={() => showComparison(!compare)}>
          {compare ? <><X /> Close comparison</> : <><Columns2 /> <span>Compare<span className="tn-model-word"> models</span></span></>}
        </button>
      </div>
      <div id="compare-cabins" hidden={!compare}>
        {compare && <>
          <div className="tn-compare">
            {models.map(m => {
              const option = { ...design, model: m };
              const { cabin: c, total: sum, subtotal: base } = estimate(option, rate);
              return (
                <button type="button" key={m} aria-pressed={m === model} onClick={() => choose(m)}>
                  <Exterior design={option} />
                  <Drawing design={option} />
                  <span><b>{c.name}</b>{c.rooms}<span className="tn-area">{c.width * c.length} m²</span><strong>{money(sum ?? base)}</strong>
                  <small>{sum === null ? "Before delivery" : sum > budget ? money(sum - budget) + " over budget" : money(budget - sum) + " to spare"}</small></span>
                </button>
              );
            })}
          </div>
          <p className="tn-fine">Prices include your selected extras. Choose a cabin to keep designing.</p>
        </>}
      </div>
      {!compare && (
        <div className="tn-layout">
          <div className="tn-showcase">
            <div className="tn-picture" data-plan={view === "plan" || undefined}>
              {view === "plan" ? <Drawing design={design} /> :
                view === "3d" ? <Viewer design={design} /> : <Exterior design={design} />}
            </div>
            <div className="tn-pills tn-views" role="group" aria-label="Cabin view">
              <button type="button" disabled={!ready} aria-pressed={view === "photo"} onClick={() => setView("photo")}>Exterior</button>
              <button type="button" disabled={!ready} aria-pressed={view === "plan"} onClick={() => setView("plan")}>Floor plan</button>
              <button type="button" disabled={!ready} aria-pressed={view === "3d"} onClick={() => setView("3d")}>3D model</button>
            </div>
            <div className="tn-model-copy">
              <h2>{cabin.name}</h2>
              <p>{cabin.rooms} · {cabin.width * cabin.length} m² · {cabin.material}</p>
            </div>
            <div className="tn-models" role="group" aria-label="Cabin model">
              {models.map(m => (
                <button key={m} type="button" disabled={!ready} aria-pressed={m === model} onClick={() => choose(m)}>
                  <Artwork src={modelPhoto(m, true)} alt="" width={498} height={332} />
                  <span>{cabins[m].name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="tn-choices">
            <fieldset className="tn-extras">
              <legend>Options</legend>
              {options.map(o => {
                const on = upgrades.includes(o);
                return (
                  <label key={o}>
                    <input type="checkbox" disabled={!ready} checked={on}
                      onChange={() => revise({ upgrades: on ? upgrades.filter(x => x !== o) : [...upgrades, o] })} />
                    <span aria-hidden="true">{on && <Check />}</span>
                    {extras[o]} <small>+{money(cost(model, o))}</small>
                  </label>
                );
              })}
            </fieldset>
            <label className="tn-range">
              <span>From the workshop <b>{km} km</b></span>
              <input type="range" value={km} min="0" max="400" step="10" aria-label="Distance from the workshop" aria-valuetext={km + " km"} disabled={!ready}
                onChange={e => revise({ km: Number(e.target.value) })} />
            </label>
            <fieldset className="tn-access">
              <legend>Truck access</legend>
              <div className="tn-pills">
                {accessChoices.map(([key, label]) => (
                  <button key={key} type="button" disabled={!ready} aria-pressed={access === key} onClick={() => { if (access !== key) revise({ access: key }); }}>{label}</button>
                ))}
              </div>
            </fieldset>
            <label className="tn-range">
              <span>Your budget <b>{money(budget)}</b></span>
              <input type="range" min="100000" max="350000" step="5000" value={budget} aria-label="Your budget" aria-valuetext={money(budget)} disabled={!ready}
                onChange={e => revise({ budget: Number(e.target.value) })} />
            </label>
            <div className="tn-estimate" role="status" aria-atomic="true">
              <span>{review ? "Before delivery" : "Estimated price"}</span>
              <strong>{money(total ?? subtotal)}</strong>
              <small data-attention={!!(review || over) || undefined}>
                {review ? review + ". Delivery to be confirmed."
                  : over ? money(over) + " over budget, including delivery."
                    : total === budget ? "Right on budget." : money(budget - total!) + " under budget, including delivery."}
              </small>
            </div>
          </div>
        </div>
      )}
      <div className="tn-order" hidden={compare}>
        <CabinChat />
        <div className="tn-summary">
          <h3>Price breakdown</h3>
          <PriceLines design={design} rate={rate} />
          <p className="tn-fine">{review
            ? "We’ll check the route before pricing delivery."
            : "This is a rough estimate in AUD. We’ll email a final quote after a call to confirm your design and site access."}</p>
          <div className="tn-order-actions">
            {total !== null && <DownloadFile kind="estimate" rows={processBatch([enquiry(design)], rate)} rate={rate} />}
            <a className="tn-button" href="#system" onClick={() => run(true)}>See the sales inbox <ArrowRight /></a>
          </div>
        </div>
      </div>
      {compare && <button className="tn-inline tn-reset" type="button" onClick={() => { revise(initial); showComparison(false); }}>Reset to original design</button>}
    </section>
  );
}
