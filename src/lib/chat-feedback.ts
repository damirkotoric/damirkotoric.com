import { z } from "zod";

// Apply to both sides. Replies can repeat details from earlier messages.
// This is a first pass. People still review the exact copy before sending.
export function maskChat(text: string) {
  return text
    .replace(/^.*(?:\b(?:password|passcode|api[ _-]?key|secret|token|my name is|my address is|confidential)\b|recent pages in this tab include).*$/gim, "[private details removed]")
    // Inspect entire tokens so the local part of an address is never left behind.
    .replace(/\S+/g, word => /@|https?:\/\/|www\.|\.[a-z]{2,}\b/i.test(word) ? "[contact removed]" : word)
    .replace(/(?:[+$£€(]\s*)?\p{N}(?:[\p{N}\s.,()\-]*\p{N})?[kKmM]?/gu, "[number]");
}

export const chatFeedback = z.object({
  kind: z.literal("chat-feedback"),
  consent: z.literal(true),
  copy: z.string().trim().min(1).max(10000).refine(value => maskChat(value) === value),
  website: z.literal(""),
}).strict();

// Stay within the contact endpoint’s byte limit, including JSON escaping.
// Keep whole exchanges, newest first when choosing which ones fit.
export function reviewCopy(turns: { visitor: string; answer: { text: string } }[]) {
  let copy = "";
  let count = 0;
  for (const { visitor, answer } of turns.slice().reverse()) {
    const exchange = "Visitor\n" + maskChat(visitor) + "\n\nAssistant\n" + maskChat(answer.text);
    const next = copy ? exchange + "\n\n" + copy : exchange;
    if (next.length > 10000 || new TextEncoder().encode(JSON.stringify(next)).length > 16000) break;
    copy = next;
    count++;
  }
  return { copy, count };
}
