import { isPreview } from "@/lib/preview";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { findOrCreateSegment } from "@/lib/resend-segments";

// Resend renamed Audiences to Segments; this is the "audience" the waitlist lives in.
const SEGMENT_NAME = "Kaboom!! waitlist";
// A real signup is well under this; anything bigger is not from the form.
const MAX_BODY_BYTES = 1024;

const signupSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  // Honeypot: hidden from people, filled in by bots.
  website: z.string().max(200).optional().default(""),
});

let segmentIdPromise: Promise<string> | null = null;

/** Looked up once per server instance; a failed lookup is retried next time. */
function getSegmentId(resend: Resend): Promise<string> {
  segmentIdPromise ??= findOrCreateSegment(resend, SEGMENT_NAME).catch((error: unknown) => {
    segmentIdPromise = null;
    throw error;
  });
  return segmentIdPromise;
}

/** Adds the email to the waitlist. Already on it counts as success. */
async function subscribe(resend: Resend, email: string): Promise<void> {
  const segmentId = await getSegmentId(resend);

  const created = await resend.contacts.create({ email, segments: [{ id: segmentId }] });
  if (!created.error) return;

  // The contact already exists (from this list or another): put it in the segment.
  const added = await resend.contacts.segments.add({ email, segmentId });
  if (!added.error) return;

  // Adding can fail because it is already there; that is a success.
  const memberships = await resend.contacts.segments.list({ email, limit: 100 });
  if (memberships.data?.data.some((segment) => segment.id === segmentId)) return;

  throw new Error(`Add contact: ${created.error.name} / ${added.error.name}`);
}

export async function POST(request: Request) {
  if (isPreview)
    return NextResponse.json({ error: "Email is off in this private preview." }, { status: 403 });
  if (!process.env.RESEND_API_KEY)
    return NextResponse.json({ error: "Signups are temporarily unavailable." }, { status: 503 });
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "That doesn't look like an email address." }, { status: 400 });
  }

  // A filled honeypot is a bot. Look like success so it doesn't adapt.
  if (parsed.data.website !== "") {
    return NextResponse.json({ success: true });
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await subscribe(resend, parsed.data.email);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Kaboom waitlist error:", error);
    return NextResponse.json({ error: "Couldn't add you just now. Please try again." }, { status: 500 });
  }
}
