import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend, type CreateEmailOptions } from "resend";
import { EMAIL, FULL_NAME } from "@/data/socials";
import { chatLogSchema } from "@/lib/chat-feedback";
import { contactRetryAfter } from "@/lib/contact-limit";
import { isPreview } from "@/lib/preview";
import { briefText, inquirySchema, questionSchema, questionText } from "@/lib/inquiry";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const offline = () => fail("I couldn’t send your message. Please email " + EMAIL + " directly.", 503);

async function send(resend: Resend, message: CreateEmailOptions) {
  // An unchanged retry after a timeout must not deliver either email twice.
  const digest = createHash("sha256").update(JSON.stringify(message)).digest("hex");
  try {
    const { data, error } = await resend.emails.send(message, { idempotencyKey: "contact/" + digest });
    return !error && !!data?.id;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (isPreview) return fail("Email is off in this private preview.", 403);
  if (!process.env.RESEND_API_KEY) return offline();
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return fail("Please use the contact form.", 415);
  if (Number(request.headers.get("content-length")) > 16384) return fail("Please shorten the brief.", 413);
  const raw = await request.text().catch(() => "");
  if (raw.length > 16384) return fail("Please shorten the brief.", 413);
  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return fail("Please check your details.", 400);
  }
  if (typeof input === "object" && input && "kind" in input && input.kind === "chat-log") {
    if (request.headers.get("sec-fetch-site") === "cross-site") return fail("Invalid request.", 403);
    const log = chatLogSchema.safeParse(input);
    if (!log.success) return fail("Invalid chat log.", 400);
    const { conversation, part, turns } = log.data;
    const accepted = await send(new Resend(process.env.RESEND_API_KEY), {
      from: "Website transcript <contact@damirkotoric.com>",
      to: EMAIL,
      subject: "AI chat transcript · " + conversation.slice(0, 12),
      text: "Part " + part + "\n\n" + turns.map(({ question, reply }) =>
        "Visitor\n" + question + "\n\nAssistant\n" + reply).join("\n\n"),
    });
    return accepted ? NextResponse.json({ success: true }) : offline();
  }
  // Both forms include this field. A filled trap gets the same response as
  // a delivered enquiry, without consuming quota or sending either email.
  if (input && typeof input === "object" && "website" in input && typeof input.website === "string" && input.website) {
    return NextResponse.json({ success: true, confirmationSent: true });
  }
  const result = inquirySchema.or(questionSchema).safeParse(input);
  if (!result.success) return fail("Please check your name, work email and message.", 400);
  const retryAfter = await contactRetryAfter(request);
  if (retryAfter) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, {
      status: 429, headers: { "Retry-After": String(retryAfter) },
    });
  }
  const lead = result.data;
  const question = "kind" in lead;
  const details = question ? questionText(lead) : briefText(lead);
  const resend = new Resend(process.env.RESEND_API_KEY);
  const accepted = await send(resend, {
    from: "Contact Form <contact@damirkotoric.com>",
    to: EMAIL,
    replyTo: lead.email,
    subject: question
      ? lead.topic === "automation" ? "Question about process automation" : "Question from your website"
      : (lead.service === "automation" ? "Automation enquiry from " : "Retainer enquiry from ") + lead.name,
    text: details + "\n\nSource — " + lead.source,
  });
  if (!accepted) return offline();

  // The enquiry is already in. A failed receipt shouldn't prompt a second submission.
  const confirmationSent = await send(resend, {
    from: FULL_NAME + " <contact@damirkotoric.com>",
    to: lead.email,
    replyTo: EMAIL,
    subject: (question ? "Your question for " : "Your enquiry to ") + FULL_NAME,
    text: [
      "Thanks for getting in touch. I’ve received your message and I’ll reply to this address.",
      "Damir",
      "Here’s a copy of what you sent through damirkotoric.com.",
      details,
    ].join("\n\n"),
  });
  return NextResponse.json({ success: true, confirmationSent });
}
