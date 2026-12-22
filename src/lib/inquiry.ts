import { z } from "zod";
import { sources } from "@/data/referrals";
import { BUILD_PRICE, PRICE } from "@/data/offer";
import { services, serviceKeys } from "@/data/services";

export function rateConfirmation(service: Brief["service"]) {
  return service === "automation"
    ? BUILD_PRICE + " USD a month for the build works for us."
    : PRICE + " USD a month works for us.";
}

// A single long, randomly capitalised token is a common automated submission.
// Keep normal prose, URLs, short messages and non-Latin scripts valid.
const message = z.string().trim().min(1).refine(text =>
  !/^[a-zA-Z]{20,}$/.test(text) || (text.match(/[a-z][A-Z]/g)?.length ?? 0) < 4
);

const inquiryFields = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[^\r\n]+$/),
  email: z.string().trim().max(254).pipe(z.email()),
  project: message.max(2600),
  service: z.enum([...serviceKeys, "unsure"] as const),
  budget: z.enum(["retainer", "build"]),
  source: z.enum(sources).default("direct"),
  website: z.string(),
});
export const inquirySchema = inquiryFields.refine(
  ({ service, budget }) => budget === (service === "automation" ? "build" : "retainer"),
  { path: ["budget"], message: "Please confirm the price for this service." },
);
export type Inquiry = z.infer<typeof inquirySchema>;
export type Brief = Pick<Inquiry, "name" | "email" | "project" | "budget" | "service">;

// Asking a question is separate from confirming a budget.
export const questionSchema = inquiryFields.pick({ email: true, website: true, source: true })
  .extend({
    kind: z.literal("question"),
    topic: z.enum(["automation", "home", "contact"]),
    question: message.max(1800),
  }).strict();
export type Question = z.infer<typeof questionSchema>;

export function questionText({ email, question }: Question) {
  return "Work email\n" + email + "\n\nYour question\n" + question;
}
export function serviceLabel(service: Brief["service"]) {
  return service === "unsure" ? "Let’s decide together" : services[service].action;
}
export function briefQuestion(service: Brief["service"]) {
  return service === "automation" ? "What would you like to automate?" : "What are you building?";
}
export function briefText(brief: Brief) {
  return [
    "Your name\n" + brief.name,
    "Work email\n" + brief.email,
    "What do you need?\n" + serviceLabel(brief.service),
    briefQuestion(brief.service) + "\n" + brief.project,
    (brief.service === "automation" ? "Automation build" : "Monthly retainer") + "\n" + rateConfirmation(brief.service),
  ].join("\n\n");
}
