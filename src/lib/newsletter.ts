import type { Resend } from "resend";
import { EMAIL, FULL_NAME } from "@/data/socials";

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
