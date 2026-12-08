import { NextResponse } from "next/server";
import { Resend } from "resend";
import { EMAIL } from "@/data/socials";
import { EMAIL_REGEX } from "@/lib/email";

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

  const { error } = await resend.contacts.create({ email: address });

  // A repeat signup is still a signup.
  if (!error || /already exists/i.test(error.message)) {
    return NextResponse.json({ success: true });
  }

  // If the API key can't manage contacts, don't lose the subscriber:
  // send the address to me so it can be added by hand.
  console.error("Newsletter contact error:", error);
  const { error: mailError } = await resend.emails.send({
    from: "Newsletter <contact@damirkotoric.com>",
    to: EMAIL,
    subject: `New newsletter subscriber: ${address}`,
    text: `${address} subscribed, but adding them to Resend contacts failed: ${error.message}`,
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
