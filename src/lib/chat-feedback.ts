import { z } from "zod";

// Both sides can contain details from a visitor. Redact before queueing and
// verify the same rules on the server. Free text can still identify a person.
export function maskChat(text: string) {
  if (/\b(?:password|passcode|otp|verification code|api[ _-]?key|secret|token|confidential|private key|medical record)\b/i.test(text)) {
    return "[private details removed]";
  }
  return text
    .replace(/^.*(?:\b(?:my name is|my address is|i live at|i work at|i work for|call me at)\b|recent pages in this tab include).*$/gim, "[private details removed]")
    .replace(/\b(?:I['’]m|I am|[Tt]his is)\s+\p{Lu}[\p{L}'’-]*(?: +\p{Lu}[\p{L}'’-]*)*/gu, "[name removed]")
    .replace(/\S+/g, word => {
      // Only allow the company name on its own, never an email or a URL with a path.
      if (/^[“‘"'(]*(?:booking\.com|creative\.ai)(?:['’]s)?[”’"').,?!:;]*$/i.test(word)) return word;
      return /@|https?:\/\/|www\.|\.[a-z]{2,}\b/i.test(word) ? "[contact removed]" : word;
    })
    // Keep prices, percentages and durations. Mask likely phone numbers and long IDs.
    .replace(/[+(]?\p{N}(?:[ \t\u00a0().-]*\p{N}){6,}/gu, "[number removed]");
}

const masked = z.string().trim().min(1).max(5000).refine(value => maskChat(value) === value);
export const chatLogSchema = z.strictObject({
  kind: z.literal("chat-log"),
  conversation: z.uuid(),
  part: z.number().int().min(1).max(9999),
  turns: z.array(z.strictObject({ question: masked, reply: masked })).min(1).max(30),
});

export type ChatLog = z.infer<typeof chatLogSchema>;
