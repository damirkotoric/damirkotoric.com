import type { Resend } from "resend";

/** Finds a Resend segment (formerly "audience") by name, creating it the first time. */
export async function findOrCreateSegment(resend: Resend, name: string) {
  let after: string | undefined;

  for (;;) {
    const { data, error } = await resend.segments.list({ limit: 100, after });
    if (error || !data) throw new Error(`Listing segments failed: ${error?.message}`);

    const existing = data.data.find((segment) => segment.name === name);
    if (existing) return existing.id;

    const last = data.data.at(-1);
    if (!data.has_more || !last) break;
    after = last.id;
  }

  const { data: created, error: createError } = await resend.segments.create({ name });
  if (createError || !created) {
    throw new Error(`Creating the segment failed: ${createError?.message}`);
  }
  return created.id;
}
