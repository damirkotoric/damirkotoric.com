import { NextResponse } from "next/server";
import { Resend } from "resend";
import { EMAIL } from "@/data/socials";
import { getPost } from "@/lib/blog";
import { NEWSLETTER_FROM } from "@/lib/newsletter";
import { UNSUBSCRIBE_PLACEHOLDER, postUrl, renderPostEmail } from "@/lib/newsletter-email";

type Props = { params: Promise<{ slug: string }> };

/**
 * Shows a post's email in the browser, exactly as subscribers would get it.
 *
 * On a preview deployment, `?send` also emails it to me, and only to me, so
 * it can be checked in a real inbox before the post goes public.
 */
export async function GET(request: Request, { params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return NextResponse.json({ error: "No such post." }, { status: 404 });

  const { searchParams, origin } = new URL(request.url);
  const sending = searchParams.has("send") && process.env.VERCEL_ENV === "preview";

  // In the browser, images come from this deployment, so a draft shows in
  // full. An inbox can't reach a preview deployment, so a sent test uses the
  // live site, and shows only the images that are already public.
  const email = await renderPostEmail(post, sending ? undefined : origin);
  // There is no subscriber here, so the unsubscribe link has nowhere to go.
  const html = email.html.replaceAll(UNSUBSCRIBE_PLACEHOLDER, postUrl(post.slug));

  if (sending) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: NEWSLETTER_FROM,
      to: EMAIL,
      subject: `[Test] ${post.title}`,
      html,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
