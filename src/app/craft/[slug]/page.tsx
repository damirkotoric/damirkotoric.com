import { notFound } from "next/navigation";
import { ArticlePage, articleMetadata } from "@/components/practice/article-page";
import { studyFor, studyList } from "@/data/studies";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return studyList.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const item = studyFor((await params).slug);
  if (!item) notFound();
  return articleMetadata(item);
}

export default async function StudyPage({ params }: Props) {
  const item = studyFor((await params).slug);
  if (!item) notFound();
  return <ArticlePage article={item} />;
}
