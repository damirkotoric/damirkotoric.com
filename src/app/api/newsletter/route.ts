import { NextResponse } from "next/server";
import { Resend } from "resend";
import { EMAIL } from "@/data/socials";
import { EMAIL_REGEX } from "@/lib/email";
import { getNewsletterSegmentId } from "@/lib/newsletter";

export async function POST(request: Request) {
  const { email } = await request.json();

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return NextResponse.json(
      { error: "That email doesn't look right." },
      { status: 400 }
    );
  }

  const address = email.trim().toLowerCase();
  const resend = new Resend(process.env.RESEND_API_KEY);

  // Broadcasts go to the newsletter segment, so a contact outside it would
  // never hear about a post.
  const segmentId = await getNewsletterSegmentId(resend).catch(() => null);

  const { error } = await resend.contacts.create({
    email: address,
    segments: segmentId ? [{ id: segmentId }] : undefined,
  });
  if (!error && segmentId) return NextResponse.json({ success: true });

  // A repeat signup is still a signup: make sure the contact is in the segment.
  if (error && segmentId && /already exists/i.test(error.message)) {
    const { error: segmentError } = await resend.contacts.segments.add({
      email: address,
      segmentId,
    });
    if (!segmentError) return NextResponse.json({ success: true });
  }

  const reason = error?.message ?? "the newsletter segment could not be found";

  // If the API key can't manage contacts, don't lose the subscriber:
  // send the address to me so it can be added by hand.
  console.error("Newsletter contact error:", reason);
  const { error: mailError } = await resend.emails.send({
    from: "Newsletter <contact@damirkotoric.com>",
    to: EMAIL,
    subject: `New newsletter subscriber: ${address}`,
    text: `${address} subscribed, but adding them to the newsletter in Resend failed: ${reason}`,
  });

  if (mailError) {
    console.error("Newsletter fallback error:", mailError);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
