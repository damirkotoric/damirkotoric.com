import type { Resend } from "resend";
import { EMAIL, FULL_NAME } from "@/data/socials";
import { findOrCreateSegment } from "@/lib/resend-segments";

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
export function getNewsletterSegmentId(resend: Resend) {
  return findOrCreateSegment(resend, SEGMENT_NAME);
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
