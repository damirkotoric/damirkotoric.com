"use client";
import { useHydrated } from "@/hooks/use-hydrated";

import { useId, useState } from "react";
import { ArrowUpRight, ChevronDown, Plus } from "lucide-react";
import snapshot from "@/data/volunteering.json";
import { track } from "@/lib/analytics";

// Published Rankdat snapshot, updated in December 2025. The indicator refers to
// 2019, not the date the site imported the series. Keep precision when comparing.
const data = snapshot.map(([name, year, percent]) => ({
  name: String(name),
  year: Number(year),
  value: Number(percent),
}));
const options = [...data].sort((a, b) => a.name.localeCompare(b.name, "en"));
const show = (n: number) => n.toFixed(1);
export function Ranking({ people = false }: { people?: boolean }) {
  const ready = useHydrated();
  const id = useId();
  const [pair, setPair] = useState(["Indonesia", "New Zealand"]);
  const rows = pair.map((name) => data.find((d) => d.name === name)!);
  const gap = Math.abs(rows[0].value - rows[1].value);
  const higher = rows[0].value > rows[1].value ? rows[0] : rows[1];
  const counts = rows.map(row => Math.round(row.value));
  const extra = Math.abs(counts[0] - counts[1]);
  const choose = (i: number, name: string) => {
    setPair((p) => p.map((n, j) => (j === i ? name : n)));
    track("demo_used", { item: "rankdat_compare" });
  };
  return (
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
            <strong>{Number(show(row.value))}%</strong>
            <div className="dv-people" aria-hidden="true">
              {Array.from({length:100},(_,j)=><i key={j} data-state={j>=counts[i] ? "empty" : j>=counts[1-i] ? "extra" : "filled"} />)}
            </div>
          </div>)}
        </div>
        <p className="dv-gap" role="status" aria-atomic="true">
          {extra ? <><strong>{extra} more {extra===1?"volunteer":"volunteers"}</strong> per 100 people in {higher.name}.</> : "Both round to the same number of volunteers per 100 people."}
        </p>
        <p>{extra > 0 && "Yellow marks the difference. "}The dots show 2019 rates for ages 15 and over, rounded to the nearest person.</p>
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
              <strong>{show(row.value)}%</strong>
            </label>
            <div aria-hidden="true">
              <div style={{ width: (row.value / 60) * 100 + "%" }} />
            </div>
          </div>
        ))}
        <div className="dk-scale" aria-hidden="true">
          <span>0</span>
          <span>15</span>
          <span>30</span>
          <span>45</span>
          <span>60%</span>
        </div>
      </div>
      <p className="dk-compare-result" role="status" aria-live="polite" aria-atomic="true">
        <strong>{show(gap)}</strong> {Number(show(gap)) === 1 ? "percentage point" : "percentage points"}{" "}
        {gap === 0 ? "difference." : "higher in " + higher.name + "."}
      </p>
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
                    <td>{show(d.value)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  );
}
