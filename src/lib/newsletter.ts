import type { Resend } from "resend";
import { EMAIL, FULL_NAME, SITE_URL } from "@/data/socials";

/** The Resend segment every blog subscriber sits in. Broadcasts go to this segment only. */
const SEGMENT_NAME = "Newsletter";

export const NEWSLETTER_FROM = `${FULL_NAME} <contact@damirkotoric.com>`;
export const NEWSLETTER_REPLY_TO = EMAIL;

/** A post older than this never sends, whatever else is true about it. */
export const SEND_WINDOW_DAYS = 14;

/**
 * The name a post's broadcast is filed under in Resend. Built from the post's
 * permanent id, never its slug, so renaming a URL can't make an old post look
 * unsent.
 */
export function broadcastName(postId: string) {
  return `post:${postId}`;
}

/** Finds the subscriber segment, creating it the first time. */
export async function getNewsletterSegmentId(resend: Resend) {
  const { data: list, error: listError } = await resend.segments.list();
  if (listError) throw new Error(`Listing segments failed: ${listError.message}`);

  const existing = list?.data.find((segment) => segment.name === SEGMENT_NAME);
  if (existing) return existing.id;

  const { data: created, error: createError } = await resend.segments.create({
    name: SEGMENT_NAME,
  });
  if (createError || !created) {
    throw new Error(`Creating the segment failed: ${createError?.message}`);
  }
  return created.id;
}

/** Every broadcast name on the account, across all pages of the list. */
export async function getBroadcastNames(resend: Resend) {
  const names = new Set<string>();
  let after: string | undefined;

  for (;;) {
    const { data, error } = await resend.broadcasts.list({ limit: 100, after });
    if (error || !data) {
      throw new Error(`Listing broadcasts failed: ${error?.message}`);
    }
    for (const broadcast of data.data) names.add(broadcast.name);

    const last = data.data.at(-1);
    if (!data.has_more || !last) return names;
    after = last.id;
  }
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

type PostEmail = { title: string; description: string; slug: string };

export function postUrl(slug: string) {
  return `${SITE_URL}/blog/${slug}`;
}

/**
 * The email for a new post: title, the one-line description and a link.
 * No colours are set, so each mail client uses its own for text and links.
 */
export function renderPostEmail({ title, description, slug }: PostEmail) {
  const url = postUrl(slug);
  const host = new URL(SITE_URL).host;
  // Resend swaps this for each subscriber's own unsubscribe link.
  const unsubscribe = "{{{RESEND_UNSUBSCRIBE_URL}}}";

  const html = `<div style="font-family: -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.6; max-width: 560px;">
  <h1 style="font-size: 24px; line-height: 1.25; margin: 0 0 12px;">${escapeHtml(title)}</h1>
  <p style="margin: 0 0 20px;">${escapeHtml(description)}</p>
  <p style="margin: 0 0 32px;"><a href="${url}">Read the post</a></p>
  <p style="font-size: 13px; margin: 0;">You subscribed to new posts at ${host}. <a href="${unsubscribe}">Unsubscribe</a></p>
</div>`;

  const text = `${title}\n\n${description}\n\nRead the post: ${url}\n\nYou subscribed to new posts at ${host}. Unsubscribe: ${unsubscribe}`;

  return { html, text };
}
