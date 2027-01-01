import { notFound } from "next/navigation";
import { ArticlePage, articleMetadata } from "@/components/practice/article-page";
import { essayFor, essays } from "@/data/decisions";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return essays.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const item = essayFor((await params).slug);
  if (!item) notFound();
  return articleMetadata(item);
}

export default async function DecisionPage({ params }: Props) {
  const item = essayFor((await params).slug);
  if (!item) notFound();
  return <ArticlePage article={item} />;
}
