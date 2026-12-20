import { decisionRefs } from "@/lib/decision-links";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { notFound } from "next/navigation";
import { PortfolioDetail } from "@/components/portfolio-detail";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";
import { getProjectBySlug, getNextProject, getAllProjectSlugs } from "@/lib/portfolio-data";
import { StructuredData, author } from "@/lib/practice-schema";
import { projectShareImage } from "@/lib/share-images";
import { featuredSlugs } from "@/data/projects";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProjectBySlug(slug);
  if (!p) notFound();
  return pageMetadata({
    title: p.seoTitle + " — " + FULL_NAME,
    description: p.description,
    path: "/portfolio/" + slug,
    image: projectShareImage(p),
  });
}

export default async function PortfolioProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = getProjectBySlug(slug);
  if (!p) notFound();
  const url = SITE_URL + "/portfolio/" + slug;
  const i = featuredSlugs.indexOf(slug);
  const next = (i >= 0 ? getProjectBySlug(featuredSlugs[i + 1]) : undefined) ?? getNextProject(slug);
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            author,
            {
              "@type": "CreativeWork",
              "@id": url + "#case-study",
              name: p.title,
              headline: p.seoTitle,
              description: p.description,
              url,
              image: SITE_URL + projectShareImage(p).url,
              subjectOf: decisionRefs(slug).length ? decisionRefs(slug) : undefined,
              creator: { "@id": PERSON_ID },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                ["Home", SITE_URL],
                ["Work", SITE_URL + "/portfolio"],
                [p.title, url],
              ].map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })),
            },
          ],
        }}
      />
      <PortfolioDetail project={p} nextProject={next} />
    </>
  );
}
