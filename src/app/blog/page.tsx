import { Heading } from "@/components/practice/heading";
import Image from "next/image";
import Link from "@/components/route-link";
import { ArrowRight } from "lucide-react";
import { Frame } from "@/components/practice/frame";
import { NewsletterSection } from "@/components/newsletter-section";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME } from "@/data/socials";
import { formatPostDate, getAllPosts } from "@/lib/blog";

export const metadata = pageMetadata({
  title: "Writing on product design and development — " + FULL_NAME,
  description: "Working notes on product design, building apps with AI and finding customers for independent software.",
  path: "/blog",
  image: { url: "/images/share/blog.jpg", width: 1200, height: 630, alt: "Writing by " + FULL_NAME },
});
export default async function BlogPage() {
  const posts = await getAllPosts();
  return (
    <Frame>
      <section className="dk-wrap dk-pagehead dk-writing">
        <Heading as="h1">Writing</Heading>
        <p className="dk-body-lead">
          Notes on designing software, shipping it and finding the people who need it.
        </p>
        <ul>
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={"/blog/" + post.slug} className="dk-story-entry" nearby>
                <div>
                  {post.ogImage && <Image alt="" src={post.ogImage} width={1200} height={630} unoptimized />}
                </div>
                <div>
                  <span className="dk-kicker">
                    {post.draft ? (
                      "Private draft"
                    ) : (
                      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                    )}
                  </span>
                  <Heading as="h2">{post.title}</Heading>
                  <p>{post.description}</p>
                  <span className="dk-text-link">
                    Read {post.draft ? "draft" : "article"} <ArrowRight />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <NewsletterSection />
    </Frame>
  );
}
