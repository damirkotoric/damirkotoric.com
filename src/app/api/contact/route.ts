import { NextResponse } from "next/server";
import { Resend } from "resend";
import { EMAIL } from "@/data/socials";
import { EMAIL_REGEX } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const { name, email, project, budget } = await request.json();

    if (!name?.trim() || !email?.trim()) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address." },
        { status: 400 }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
      from: "Contact Form <contact@damirkotoric.com>",
      to: EMAIL,
      replyTo: email,
      subject: `New inquiry from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Project: ${project || "Not provided"}`,
        `Budget: ${budget || "Not selected"}`,
      ].join("\n\n"),
    });

    if (error || !data?.id) {
      console.error("Contact form provider did not accept the message:", error?.name ?? "missing message ID");
      return NextResponse.json(
        { error: "Failed to send message. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
