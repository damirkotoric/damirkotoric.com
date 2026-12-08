import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { Breadcrumb } from "@/components/breadcrumb";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { ThemedImage } from "@/components/themed-image";
import { FULL_NAME } from "@/data/socials";
import { formatPostDate, getAllPosts } from "@/lib/blog";

const DESCRIPTION =
  "Notes on designing and building AI-powered products: the tools, the details and what actually moves the numbers.";

export const metadata: Metadata = pageMetadata({
  title: `Blog • ${FULL_NAME}`,
  description: DESCRIPTION,
  path: "/blog",
});

export default async function BlogPage() {
  const posts = await getAllPosts();

  if (posts.length === 0) notFound();

  return (
    <>
      <main>
        <header className="px-6 pt-16 pb-12 lg:px-16 lg:pt-20 lg:pb-16 2xl:px-40 3xl:px-80">
          <Breadcrumb />
          <h1 className="mb-2 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Blog
          </h1>
          <p className="max-w-[520px] text-lg text-muted-foreground">{DESCRIPTION}</p>
        </header>

        <section className="px-6 pb-24 lg:px-16 lg:pb-32 2xl:px-40 3xl:px-80">
          <ul className="max-w-4xl">
            {posts.map((post) => (
              <li key={post.slug} className="border-t border-border py-8">
                <Link
                  href={`/blog/${post.slug}`}
                  className="group block sm:flex sm:items-center sm:justify-between sm:gap-10"
                >
                  {post.hero && (
                    <div className="mb-6 max-w-[280px] sm:order-last sm:mb-0 sm:w-56 sm:shrink-0">
                      <ThemedImage
                        light={post.hero.light}
                        dark={post.hero.dark}
                        alt=""
                        width={post.hero.width}
                        height={post.hero.height}
                        sizes="280px"
                        className="h-auto w-full"
                      />
                    </div>
                  )}
                  <div>
                    <p className="mb-2 text-sm text-muted-foreground">
                      {formatPostDate(post.date)}
                      {post.draft && " (draft, hidden in production)"}
                    </p>
                    <h2 className="mb-2 text-2xl font-bold leading-tight tracking-tight text-balance group-hover:underline lg:text-3xl">
                      {post.title}
                    </h2>
                    <p className="leading-relaxed text-muted-foreground text-pretty">
                      {post.description}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Footer />
    </>
  );
}
