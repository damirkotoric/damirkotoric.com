import { isPreview } from "@/lib/preview";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { EMAIL } from "@/data/socials";
import { EMAIL_REGEX } from "@/lib/email";
import { getNewsletterSegmentId, NEWSLETTER_FROM } from "@/lib/newsletter";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const unavailable = () => fail("I couldn’t confirm your subscription. Please try again.", 503);
export async function POST(request: Request) {
  if (isPreview) return fail("Email is off in this private preview.", 403);
  if (!process.env.RESEND_API_KEY) return unavailable();
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return fail("Please use the subscription form.", 415);
  if (Number(request.headers.get("content-length")) > 2048) return fail("Please check the address.", 413);
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL_REGEX.test(email)) return fail("That email doesn’t look right.", 400);
  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    const segmentId = await getNewsletterSegmentId(resend);
    const created = await resend.contacts.create({ email, segments: [{ id: segmentId }] });
    if (!created.error && created.data?.id) return NextResponse.json({ success: true });
    if (created.error && /already exists/i.test(created.error.message)) {
      const added = await resend.contacts.segments.add({ email, segmentId });
      if (!added.error) return NextResponse.json({ success: true });
      const member = await resend.contacts.segments.list({ email, limit: 100 });
      if (member.data?.data.some((s) => s.id === segmentId)) return NextResponse.json({ success: true });
    }
  } catch {
    // A pending request can still be forwarded to the owner below.
  }
  try {
    // Keep the existing manual fallback distinct from confirmed membership.
    const sent = await resend.emails.send({
      from: NEWSLETTER_FROM,
      to: EMAIL,
      subject: "Newsletter signup needs review",
      text:
        email +
        " requested a newsletter subscription. Confirm consent and check the Newsletter segment before adding this address manually.",
    });
    if (!sent.error && sent.data?.id) return NextResponse.json({ pending: true }, { status: 202 });
  } catch {
    /* Return an honest retry state. */
  }
  return unavailable();
}
