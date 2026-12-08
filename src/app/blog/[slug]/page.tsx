import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { Breadcrumb } from "@/components/breadcrumb";
import { notFound } from "next/navigation";
import { NewsletterSection } from "@/components/newsletter-section";
import { Footer } from "@/components/footer";
import { ThemedImage } from "@/components/themed-image";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";
import { formatPostDate, getAllPosts, getPost } from "@/lib/blog";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) return { title: "Post Not Found" };

  const title = `${post.title} • ${FULL_NAME}`;

  const metadata = pageMetadata({
    title,
    description: post.description,
    path: `/blog/${post.slug}`,
    image: post.ogImage
      ? { url: post.ogImage, width: 1200, height: 630, alt: post.title }
      : undefined,
  });

  return {
    ...metadata,
    robots: post.draft ? { index: false } : undefined,
    openGraph: { ...metadata.openGraph, type: "article", publishedTime: post.date },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) notFound();

  const url = `${SITE_URL}/blog/${post.slug}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    url,
    author: { "@id": PERSON_ID },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main className="px-6 pt-16 pb-24 lg:px-16 lg:pt-20 lg:pb-32 2xl:px-40 3xl:px-80">
        {/* On a wide screen the hero sits in the empty space to the right of
            the title. Below that it drops in between the date and the text. */}
        <article className="xl:grid xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)] xl:gap-x-16">
          <header className="max-w-[680px]">
            <Breadcrumb trail={[{ label: "Blog", href: "/blog" }]} />
            <h1 className="mb-4 text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {post.title}
            </h1>
            <p className="mb-12 text-sm text-muted-foreground">
              {formatPostDate(post.date)}
              {post.draft && " (draft, hidden in production)"}
            </p>
          </header>
          {post.hero && (
            <div className="mb-12 max-w-[520px] xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-8 xl:mb-0 xl:justify-self-end">
              <ThemedImage
                light={post.hero.light}
                dark={post.hero.dark}
                alt=""
                width={post.hero.width}
                height={post.hero.height}
                priority
                className="h-auto w-full"
              />
            </div>
          )}
          <div className="max-w-[680px] text-lg xl:col-start-1">{post.content}</div>
        </article>
      </main>

      <NewsletterSection />

      <Footer />
    </>
  );
}
