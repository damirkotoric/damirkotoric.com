"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ChartNoAxesColumn, Table2 } from "lucide-react";
import { recycling } from "./recycling";

const ranking = [...recycling].sort((a, b) => b.rate - a.rate);
const map = "/images/automation/recycling-map.svg#";
const percent = (rate: number) => rate.toFixed(rate < 1 ? 2 : 1) + "%";

export function RecyclingChart() {
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const index = preview ?? selected;
  const country = ranking[index];
  const count = ranking.length;

  return (
    <figure className="dk-report-demo dk-recycling">
      <figcaption><strong>Recycling rate</strong> OECD · 2019</figcaption>
      <fieldset>
        <legend className="sr-only">View recycling rates as</legend>
        <div className="dk-report-switch">
          <label><input type="radio" name="recycling" value="data" /><Table2 size={17} />Spreadsheet</label>
          <label><input type="radio" name="recycling" value="ranking" defaultChecked /><ChartNoAxesColumn size={17} />Rankdat</label>
        </div>
        <div className="dk-rank-result">
          <div className="dk-rank-insight">
            <svg viewBox={country.viewBox} aria-hidden="true">
              <use href={map + "world"} />
              <use href={map + country.code} />
            </svg>
            <div aria-live={preview === null ? "polite" : "off"} aria-atomic="true">
              <span>{country.name}</span>
              <strong>{percent(country.rate)}</strong>
              <span>Rank {index + 1} of {count}</span>
            </div>
          </div>
          <div className="dk-rank-bars" onPointerLeave={() => setPreview(null)} aria-hidden="true">
            {ranking.map(({ code, rate }, position) => (
              <div
                key={code}
                className={index === position ? "is-current" : undefined}
                onPointerEnter={event => {
                  if (event.pointerType === "mouse") setPreview(position);
                }}
                onClick={() => setSelected(position)}
              >
                <i style={{ height: rate / ranking[0].rate * 100 + "%" }} />
              </div>
            ))}
          </div>
          <div className="dk-rank-controls">
            <button type="button" aria-label="Previous country" onClick={() => setSelected((selected + count - 1) % count)}><ArrowLeft /></button>
            <span>Explore {count} countries</span>
            <button type="button" aria-label="Next country" onClick={() => setSelected((selected + 1) % count)}><ArrowRight /></button>
          </div>
        </div>
        <div className="dk-rank-raw" tabIndex={0} role="region" aria-label="Spreadsheet with recycling rates for 39 countries">
          <table>
            <thead><tr><th>Country</th><th>Year</th><th>Rate (%)</th></tr></thead>
            <tbody>{recycling.map(({ code, rate }) => (
              <tr key={code}><th scope="row">{code}</th><td>2019</td><td>{rate}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </fieldset>
    </figure>
  );
}
