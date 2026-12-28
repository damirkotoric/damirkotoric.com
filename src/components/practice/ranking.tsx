"use client";
import { usePageQuery } from "@/hooks/use-page-query";
import { useHydrated } from "@/hooks/use-hydrated";

import { useId, useState } from "react";
import Link from "@/components/route-link";
import { Watch } from "./watch";
import { ArrowRight, ArrowUpRight, ChevronDown, Plus } from "lucide-react";
import snapshot from "@/data/volunteering.json";
import { track } from "@/lib/analytics";

// Published Rankdat snapshot, updated in December 2025. The indicator refers to
// 2019. Use integer tenths throughout: the comparison must be reproducible
// from the two rates the reader can see in the chart and table.
const data = snapshot.map(([name, year, percent]) => ({
  name: String(name),
  year: Number(year),
  tenths: Math.round(Number(percent) * 10),
}));
const options = [...data].sort((a, b) => a.name.localeCompare(b.name, "en"));
const show = (tenths: number) => (tenths / 10).toFixed(1);
const original = ["Indonesia", "New Zealand"];
const countryInSentence = (name: string) =>
  ["United Kingdom", "United States", "Netherlands"].includes(name) ? "the " + name : name;
function selectedCountries(query: URLSearchParams) {
  const names = query.get("countries")?.split(",");
  return names?.length === 2 && names[0] !== names[1] &&
    names.every(name => data.some(d => d.name === name)) ? names : original;
}

// Each dot holds ten tenths of a percentage point. A boundary dot
// may contain the common part, the difference, and an empty segment.
function dot(index: number, rate: number, other: number) {
  const portion = (n: number) => Math.max(0, Math.min(n - index * 10, 10)) * 10;
  const filled = portion(rate);
  const shared = Math.min(filled, portion(other));
  if (!filled) return <i key={index} data-state="empty" />;
  if (shared === 100) return <i key={index} data-state="filled" />;
  if (!shared && filled === 100) return <i key={index} data-state="extra" />;
  return (
    <i key={index} data-state="partial" style={{
      background: `conic-gradient(currentColor ${shared}%, var(--gap-colour) ${shared}% ${filled}%, var(--dot-empty) ${filled}%)`,
    }} />
  );
}

export function Ranking({ people = false }: { people?: boolean }) {
  const ready = useHydrated();
  const id = useId();
  const [selection, setPair] = useState<string[]>();
  const query = usePageQuery();
  const pair = selection ?? selectedCountries(query);
  const params = pair.every((n, i) => n === original[i]) ? "" : "?" + new URLSearchParams({ countries: pair.join(",") });
  const rows = pair.map((name) => data.find((d) => d.name === name)!);
  const gap = Math.abs(rows[0].tenths - rows[1].tenths);
  const higher = rows[0].tenths > rows[1].tenths ? rows[0] : rows[1];
  const lower = rows[0].tenths > rows[1].tenths ? rows[1] : rows[0];
  const whole = rows.every(row => row.tenths % 10 === 0);
  const gapLabel = <><strong>{gap / 10} percentage {gap === 10 ? "point" : "points"}</strong> higher in {countryInSentence(higher.name)}.</>;
  const choose = (i: number, name: string) => {
    if (pair.includes(name)) return;
    const next = pair.map((n, j) => (j === i ? name : n));
    const url = new URL(location.href);
    if (next.every((country, index) => country === original[index])) url.searchParams.delete("countries");
    else url.searchParams.set("countries", next.join(","));
    history.replaceState(history.state, "", url);
    setPair(next);
    track("demo_used", { item: "rankdat_compare" });
  };
  return (
    <>
    <section className="dk-ranking" aria-label="Try a Rankdat comparison">
      {people ? <>
        <div className="dv-pair">
          {rows.map((row,i) => <div key={i}>
            <label>
              <span>{row.name}</span><ChevronDown size={20} />
              <select aria-label={i ? "Second country" : "First country"} value={row.name} disabled={!ready} onChange={e=>choose(i,e.target.value)}>
                {options.map(o=><option disabled={o.name===pair[1-i]} key={o.name}>{o.name}</option>)}
              </select>
            </label>
            <strong>{Number(show(row.tenths))}%</strong>
            <div className="dv-people" aria-hidden="true">
              {Array.from({ length: 100 }, (_, j) => dot(j, row.tenths, rows[1-i].tenths))}
            </div>
          </div>)}
        </div>
        <p className="dv-gap" role="status" aria-atomic="true">
          {!gap ? "Both countries have the same rate." : whole
            ? <><strong>{gap / 10} more {gap === 10 ? "volunteer" : "volunteers"}</strong> per 100 people in {countryInSentence(higher.name)}.</>
            : gapLabel}
        </p>
        <p>{gap > 0 && "Yellow marks the difference. "}2019 figures for ages 15 and over.
          {!whole && " Each dot represents one percentage point. The gap uses the rates shown, rounded to one decimal place."}
        </p>
      </> : <>
      <div className="dk-rank-header">
        <h3>Volunteering through organisations</h3>
        <span>2019</span>
      </div>
      <p>Share of people aged 15 or older. Choose two countries to compare.</p>
      <div className="dk-bars">
        {rows.map((row, i) => (
          <div className="dk-bar-row" key={i}>
            <label htmlFor={id + "-country" + i}>
              <span>
                {row.name}
                <ChevronDown size={19} />
                <select
                  disabled={!ready}
                  id={id + "-country" + i}
                  aria-label={i ? "Second country" : "First country"}
                  value={row.name}
                  onChange={(e) => choose(i, e.target.value)}
                >
                  {options.map((o) => (
                    <option disabled={o.name === pair[1 - i]} key={o.name} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </span>
              <strong>{row.tenths / 10}%</strong>
            </label>
            <div aria-hidden="true">
              <div style={{ width: row.tenths / 10 + "%" }} />
            </div>
            {i === 0 && (
              <span className="dk-rank-gap" aria-hidden="true" style={{
                left: lower.tenths / 10 + "%",
                width: gap / 10 + "%",
                opacity: gap ? 1 : 0,
              }} />
            )}
          </div>
        ))}
        <div className="dk-scale" aria-hidden="true">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100%</span>
        </div>
      </div>
      <p className="dk-compare-result" role="status" aria-live="polite" aria-atomic="true">
        {!gap ? "Both countries have the same rate." : (
          <><strong>{gap / 10}</strong> <span>{gap === 10 ? "percentage point" : "percentage points"} higher in {countryInSentence(higher.name)}.
            {whole && <small>That’s {gap / 10} more {gap === 10 ? "volunteer" : "volunteers"} per 100 people.</small>}
          </span></>
        )}
      </p>
      {!whole && <p className="dk-rate-note">The gap uses the rates shown, rounded to one decimal place.</p>}
      </>}
      <div className="dk-rank-foot">
        <a
          href="https://rankdat-io.vercel.app/volunteering-through-organisations"
          target="_blank"
          rel="noopener noreferrer"
        >
          OECD via Rankdat <ArrowUpRight size={15} />
        </a>
        <details>
          <summary>
            All {data.length} countries <Plus size={16} />
          </summary>
          <div className="dk-table-scroll" role="region" aria-label="Complete dataset" tabIndex={0}>
            <table>
              <caption>Volunteering, 2019 · Ages 15+</caption>
              <thead>
                <tr>
                  <th scope="col">Country</th>
                  <th scope="col">Share</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.name}>
                    <th scope="row">{d.name}</th>
                    <td>{show(d.tenths)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
    {people && (
      <div className="dk-actions">
        <Watch slug="percentage-points" variant="solid" />
        <Link nearby className="dk-text-link" href={"/decisions/percentage-points" + params}>
          Why I used percentage points <ArrowRight />
        </Link>
      </div>
    )}
    </>
  );
}
