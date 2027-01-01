import { articlePath, studyList } from "@/data/studies";
import { essays, type Decision } from "@/data/decisions";
import { products, isProductKey } from "@/data/products";
import { getProjectBySlug } from "@/lib/portfolio-data";
import { SITE_URL } from "@/data/socials";

const names: Record<string, string> = {
  harvard: "The Giza Project",
  "teaching-at-general-assembly": "General Assembly",
  "zhejiang-museum-ar": "Zhejiang University Museum",
  "gsq-open-data-portal": "Queensland Open Data",
  "boston-north-end": "Boston’s North End",
};
export function projectPath(project: string) {
  return (isProductKey(project) ? "/products/" : "/work/") + project;
}
export function projectLabel(project: string) {
  if (isProductKey(project)) return products[project].name;
  const p = getProjectBySlug(project);
  if (!p) throw new Error("Unknown decision project: " + project);
  return names[project] ?? p.title;
}
export function decisionPath(d: Decision) {
  return d.note ? projectPath(d.project) + "#decision-" + d.slug : "/decisions/" + d.slug;
}
export function decisionRefs(project: string) {
  return [...essays, ...studyList]
    .filter((d) => d.project === project)
    .map((d) => ({ "@type": "Article", name: d.title, url: SITE_URL + articlePath(d.slug) }));
}
