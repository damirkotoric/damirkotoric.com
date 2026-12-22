import { maskChat, type ChatLog } from "./chat-feedback";
import { isPreview } from "./preview";

const idle = 30000;
const preference = "dk-private-chat";

export function privateTab() {
  try { return sessionStorage.getItem(preference) === "yes"; }
  catch { return false; }
}

// The queue lives above both chat views. It never reads the transcript, form,
// page history or draft, and only holds already masked exchanges.
export function createChatRecorder() {
  let turns: ChatLog["turns"] = [];
  let conversation: string | undefined;
  let part = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  async function deliver(body: string) {
    for (let attempt = 0; attempt < 2 && !stopped; attempt++) {
      try {
        const result = await fetch("/api/contact", {
          method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
          headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(15000),
        });
        if (result.status < 500) return;
      } catch { /* Retry the same batch once. A blocked request must never interrupt chat. */ }
      if (!attempt) await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  function flush() {
    clearTimeout(timer);
    if (stopped || !turns.length || !conversation) return;
    const batch: ChatLog = { kind: "chat-log", conversation, part: ++part, turns };
    turns = [];
    void deliver(JSON.stringify(batch));
  }

  function record(question: string, reply: string) {
    if (isPreview || stopped || privateTab()) return;
    try {
      conversation ??= crypto.randomUUID();
      const turn = { question: maskChat(question).slice(0, 2200), reply: maskChat(reply).slice(0, 2700) };
      const bytes = new TextEncoder().encode(JSON.stringify([...turns, turn])).length;
      if (turns.length >= 30 || bytes > 16000) flush();
      turns.push(turn);
      clearTimeout(timer);
      if (document.hidden) flush();
      else timer = setTimeout(flush, idle);
    } catch { /* Keep the conversation local if the browser lacks a required API. */ }
  }

  function stop() {
    stopped = true;
    clearTimeout(timer);
    turns = [];
    try { sessionStorage.setItem(preference, "yes"); }
    catch { /* The in-memory choice still applies. */ }
  }

  return { record, flush, stop };
}
