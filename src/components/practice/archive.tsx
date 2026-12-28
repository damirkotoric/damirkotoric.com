"use client";
import { Heading } from "@/components/practice/heading";
import { Artwork } from "./artwork";
import { useState } from "react";
import { usePageQuery } from "@/hooks/use-page-query";
import Link from "@/components/route-link";
import { ArrowUpRight } from "lucide-react";
type Item = { preview: string; href: string; slug: string; title: string; year: string; category: string; product: boolean; line: string };
const categories = ["All", "Product design", "Data", "AI", "Culture", "Practice"];
export function Archive({ projects }: { projects: Item[] }) {
  const params = usePageQuery();
  const [choice, setChoice] = useState<string>();
  const selected = choice ?? params.get("category");
  const category = selected && categories.includes(selected) ? selected : "All";
  function setCategory(value: string) {
    const url = new URL(location.href);
    if (value === "All") url.searchParams.delete("category");
    else url.searchParams.set("category", value);
    url.hash = "index";
    history.replaceState(history.state, "", url);
    setChoice(value);
  }
  const filtered = projects.filter((p) =>
    category === "All" || p.category === category || (category === "Product design" && p.product)
  );
  return (
    <section id="index" className="dk-wrap dk-section dk-archive">
      <div className="dk-section-head">
        <Heading as="h2">Project index</Heading>
        <span className="sr-only" role="status">
          {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        </span>
      </div>
      <div className="dk-filters" role="group" aria-label="Filter the project index">
        {categories.map((k) => (
          <button key={k} type="button" aria-pressed={category === k} onClick={() => setCategory(k)}>
            {k}
          </button>
        ))}
      </div>
      {category === "Practice" && <p>How I taught design and helped teams run their own workshops.</p>}
      <ul>
        {filtered.map((p) => (
          <li key={p.slug}>
            <Link className="dk-project-link" href={p.href}>
              <span className="dk-index-peek">
                <Artwork src={p.preview} sizes="(max-width: 600px) 25vw, (max-width: 960px) 19vw, 14vw" width={1200} height={630} alt="" />
              </span>
              <h3>{p.title}</h3>
              <span className="dk-index-line">{p.line}</span>
              <span className="dk-index-year">{p.year}</span>
              <ArrowUpRight size={22} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
