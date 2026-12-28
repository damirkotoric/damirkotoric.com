import { Heading } from "@/components/practice/heading";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/route-link";
import { ArrowRight } from "lucide-react";
import { Breadcrumb, Frame } from "@/components/practice/frame";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";
import { formatPostDate, getAllPosts, getPost } from "@/lib/blog";
import { pageMetadata } from "@/lib/page-metadata";
import { StructuredData, author } from "@/lib/practice-schema";
import { NewsletterSection } from "@/components/newsletter-section";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getAllPosts()).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const data = pageMetadata({
    title: post.title + " — " + FULL_NAME,
    description: post.description,
    path: "/blog/" + slug,
    image: post.ogImage ? { url: post.ogImage, width: 1200, height: 630, alt: post.title } : undefined,
  });
  return {
    ...data,
    ...(post.draft ? { robots: { index: false, follow: false } } : {}),
    openGraph: { ...data.openGraph, type: "article", ...(post.draft ? {} : { publishedTime: post.date, modifiedTime: post.updated }) },
  };
}
const related: Record<string, [string, string]> = {
  "checkout-usability-test": ["Product redesign", "/product-redesign"],
  "audiobook-undo": ["MVP development", "/mvp-development"],
  "seo-with-ahrefs-and-claude": ["Data visualization services", "/data-visualization-services"],
};
export default async function Article({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const url = SITE_URL + "/blog/" + slug;
  const [label, href] = related[slug] ?? ["Services and pricing", "/services"];
  return (
    <Frame>
      {!post.draft && (
        <StructuredData
          data={{
            "@context": "https://schema.org",
            "@graph": [
              author,
              {
                "@type": "BlogPosting",
                "@id": url + "#post",
                headline: post.title,
                description: post.description,
                datePublished: post.date,
                dateModified: post.updated,
                url,
                mainEntityOfPage: url,
                author: { "@id": PERSON_ID },
                image: post.ogImage ? SITE_URL + post.ogImage : undefined,
              },
            ],
          }}
        />
      )}
      <article className="dk-article">
        <header className="dk-wrap dk-pagehead dk-post-head">
          <Breadcrumb section="Writing" />
          <Heading as="h1">{post.title}</Heading>
          <div className="dk-article-author">
            {post.draft ? (
              <strong>Private draft for review</strong>
            ) : (
              <>
                <Link nearby href="/about">
                  {FULL_NAME}
                </Link>
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                {post.updated && <time dateTime={post.updated}>Updated {formatPostDate(post.updated)}</time>}
              </>
            )}
          </div>
          {post.sections.length > 3 && (
            <details className="dk-contents">
              <summary>In this article</summary>
              <nav aria-label="Article sections">
                <ol>
                  {post.sections.map(({ title, id }) => (
                    <li key={id}><a href={"#" + id}>{title}</a></li>
                  ))}
                </ol>
              </nav>
            </details>
          )}
        </header>
        <div className="dk-prose dk-wrap">{post.content}</div>
      </article>
      <aside className="dk-after-post dk-wrap">
        <p>
          {slug === "seo-with-ahrefs-and-claude"
            ? "See the page for the search term I found in this post."
            : "Interested in working together?"}
        </p>
        <Link nearby className="dk-text-link" href={href}>
          {label} <ArrowRight />
        </Link>
      </aside>
      <NewsletterSection />
    </Frame>
  );
}
