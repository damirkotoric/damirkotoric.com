"use client";
import { Heading } from "@/components/practice/heading";
import { Artwork } from "./artwork";
import { useState } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import Link from "@/components/route-link";
import { ArrowUpRight } from "lucide-react";
type Item = { preview: string; href: string; slug: string; title: string; year: string; category: string; line: string };
const categories = ["All", "Product design", "Data", "AI", "Culture", "Practice"];
export function Archive({ projects }: { projects: Item[] }) {
  const ready = useHydrated();
  const [choice, setChoice] = useState<string>();
  const selected = choice ?? (ready ? history.state?.dkCategory : undefined);
  const category = categories.includes(selected) ? selected : "All";
  function setCategory(value: string) {
    history.replaceState({ ...history.state, dkCategory: value }, "");
    setChoice(value);
  }
  const filtered = projects.filter((p) => category === "All" || p.category === category);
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
      <ul>
        {filtered.map((p) => (
          <li key={p.slug}>
            <Link className="dk-project-link" href={p.href}>
              <span>{p.year}</span>
              <h3>{p.title}</h3>
              <span>{p.line}</span>
              <span className="dk-index-peek"><Artwork src={p.preview} sizes="(max-width:600px) 90px, 180px" width={1200} height={630} alt="" /></span>
              <ArrowUpRight size={22} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
