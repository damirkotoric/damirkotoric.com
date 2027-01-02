"use client";
import { projectDisplayTitle } from "@/data/projects";
import { Heading } from "@/components/practice/heading";
import { Artwork } from "./artwork";
import { useLayoutEffect, useState, type ReactNode } from "react";
import { usePageQuery } from "@/hooks/use-page-query";
import Link from "@/components/route-link";
import { ArrowUpRight } from "lucide-react";
type Item = { preview: string; href: string; slug: string; title: string; year: string; category: string; product: boolean; line: string };
const categories = ["All", "Product design", "Data", "AI", "Culture", "Practice"] as const;
type Category = (typeof categories)[number];
type Props = {
  projects: Item[];
  decisionTitle: ReactNode;
  stories: Record<Category, ReactNode>;
};
export function Archive({ projects, decisionTitle, stories }: Props) {
  const params = usePageQuery();
  const [choice, setChoice] = useState<Category>();
  const selected = choice ?? params.get("category");
  const category = categories.find((item) => item === selected) ?? "All";
  // The initial HTML contains every project. On a direct link the browser
  // can scroll to the stories before the filtered list above them shrinks.
  useLayoutEffect(() => {
    if (category === "All" || location.hash !== "#decisions" || history.state?.dkScrollY != null) return;
    document.getElementById("decisions")?.scrollIntoView({ behavior: "instant" });
  }, [category]);

  function setCategory(value: Category) {
    const url = new URL(location.href);
    if (value === "All") url.searchParams.delete("category");
    else url.searchParams.set("category", value);
    url.hash = "index";
    history.replaceState(history.state, "", url);
    setChoice(value);
  }
  const filtered = projects.filter(
    (p) => category === "All" || p.category === category || (category === "Product design" && p.product),
  );
  return (
    <>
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
        {category === "Practice" && <p>How I brought colleagues into research sessions and taught students to lead a workshop.</p>}
        <ul>
          {filtered.map((p) => (
            <li key={p.slug}>
              <Link className="dk-project-link" href={p.href}>
                <span className="dk-index-peek">
                  <Artwork src={p.preview} sizes="(max-width: 600px) 25vw, (max-width: 960px) 19vw, 14vw" width={1200} height={630} alt="" />
                </span>
                <h3>{projectDisplayTitle(p.title)}</h3>
                <span className="dk-index-line">{p.line}</span>
                <span className="dk-index-year">{p.year}</span>
                <ArrowUpRight size={22} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {stories[category] && (
        <section className="dk-wrap dk-section dk-feature-decisions" id="decisions" aria-label="Design decisions">
          {decisionTitle}
          {stories[category]}
        </section>
      )}
    </>
  );
}
