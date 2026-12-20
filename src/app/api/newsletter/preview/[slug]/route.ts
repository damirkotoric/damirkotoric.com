import { NextResponse } from "next/server";
import { getPost } from "@/lib/blog";
import { UNSUBSCRIBE_PLACEHOLDER, postUrl, renderPostEmail } from "@/lib/newsletter-email";

type Props = { params: Promise<{ slug: string }> };

// Read-only in every environment. Opening a URL cannot send email.
export async function GET(request: Request, { params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return NextResponse.json({ error: "No such post." }, { status: 404 });
  const { origin } = new URL(request.url);
  const email = await renderPostEmail(post, origin);
  const html = email.html.replaceAll(UNSUBSCRIBE_PLACEHOLDER, postUrl(post.slug));
  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "private, no-store",
    },
  });
}
