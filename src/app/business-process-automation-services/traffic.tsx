"use client";

import { useState } from "react";
import { Artwork } from "@/components/practice/artwork";

// Aggregate excerpt from seo-report/data/2026-12-21.json. Pairs are previous and current.
const sites = [
  ["My portfolio", "/icon.png", [[91,85],[400,305],[1,4],[70,66],[0,0],[0,8]]],
  ["Beamy", "/images/mvp-montage/beamy-icon.webp", [[27,49],[89,143],[2,0],[65,86],[1,0],[7,7]]],
  ["DoNotStay", "/media/donotstay-mark.svg", [[638,278],[722,345],[131,108],[28997,22531],[0,5],[0,208]]],
] as const;
const metrics = ["Visitors", "Page views", "Google clicks", "Google impressions", "Bing clicks", "Bing impressions"];

export function Traffic() {
  const [index, select] = useState(1);
  const [site,, values] = sites[index];
  return <figure className="dk-report-demo dk-weekly">
    <div role="group" aria-label="Choose a website">
      {sites.map(([name,icon], i) => <button key={name} aria-pressed={index===i} onClick={() => select(i)}>
        <Artwork src={icon} alt="" width={48} height={48} />{name}
      </button>)}
    </div>
    <div aria-live="polite">
      <table>
        <caption>{site}<small>Weekly report · 21 Dec 2026</small></caption>
        <thead><tr><th>Metric</th><th>Prior 7 days</th><th>Last 7 days</th></tr></thead>
        <tbody>{values.map(([previous,current],i) => <tr key={i}>
          <th scope="row">{metrics[i]}</th><td>{previous.toLocaleString("en-US")}</td>
          <td>{current.toLocaleString("en-US")}</td>
        </tr>)}</tbody>
      </table>
      <p>Traffic from Vercel. Google’s latest week runs from 11 to 17 December because search data arrives three days later.</p>
    </div>
  </figure>;
}
