import { isPreview } from "@/lib/preview";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getAllPosts, type Post } from "@/lib/blog";
import {
  NEWSLETTER_FROM,
  NEWSLETTER_REPLY_TO,
  SEND_WINDOW_DAYS,
  broadcastName,
  getBroadcastNames,
  getNewsletterSegmentId,
} from "@/lib/newsletter";
import { postUrl, renderPostEmail } from "@/lib/newsletter-email";

// Reads Resend on every call, so it can never be cached.
export const dynamic = "force-dynamic";

type SendablePost = Post & { id: string };

/**
 * Emails subscribers about a newly public post. Vercel's cron calls this on
 * the production site (see vercel.json).
 *
 * A post is sent once, and only if all of these hold:
 * - it is public (drafts are invisible in production),
 * - it has a permanent `id` in its frontmatter,
 * - it is dated within the send window,
 * - Resend has no broadcast filed under that id.
 *
 * One post per call, oldest first. Add `?dry` to see which post would go out
 * without sending anything; /api/newsletter/preview/<slug> shows the email.
 */
export async function GET(request: Request) {
  if (isPreview)
    return NextResponse.json({ error: "Email is off in this private preview." }, { status: 403 });
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const dryRun = new URL(request.url).searchParams.has("dry");
  if (process.env.VERCEL_ENV !== "production" && !dryRun) {
    return NextResponse.json({ skipped: "Only production sends." });
  }

  if (!process.env.RESEND_API_KEY)
    return NextResponse.json({ error: "Email is unavailable." }, { status: 503 });
  const cutoff = Date.now() - SEND_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const recent = (await getAllPosts())
    .filter((post): post is SendablePost => Boolean(post.id))
    .filter((post) => new Date(post.date).getTime() >= cutoff)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (recent.length === 0) return NextResponse.json({ sent: null });

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const alreadySent = await getBroadcastNames(resend);
    const post = recent.find((p) => !alreadySent.has(broadcastName(p.id)));
    if (!post) return NextResponse.json({ sent: null });

    const { html, text } = await renderPostEmail(post);
    if (dryRun) {
      return NextResponse.json({
        wouldSend: { id: post.id, subject: post.title, url: postUrl(post.slug), text },
      });
    }

    const { data, error } = await resend.broadcasts.create({
      name: broadcastName(post.id),
      segmentId: await getNewsletterSegmentId(resend),
      from: NEWSLETTER_FROM,
      replyTo: NEWSLETTER_REPLY_TO,
      subject: post.title,
      html,
      text,
      send: true,
    });
    if (error || !data) throw new Error(`Sending failed: ${error?.message}`);

    return NextResponse.json({ sent: post.id, broadcast: data.id });
  } catch (error) {
    console.error("Newsletter send error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
