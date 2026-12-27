"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { createChatRecorder } from "@/lib/chat-recorder";
import type { Reply } from "@/data/answers";
import type { ServiceKey } from "@/data/services";
import type { Calculation, Conversation, EnquirySummary } from "@/lib/assistant";
import { contextualReply, followUps, interestFor, pageContext, visit, visitorService, welcome, type Interest } from "@/lib/assistant-visit";

type Exchange = { visitor: string; answer: Reply };
type Thread = {
  turns: Exchange[];
  state: Conversation;
  recent: Interest[];
  visited: string[];
  selected?: ServiceKey;
  figures?: Calculation;
  dismissed?: boolean;
};

function note(recent: Interest[], service: ServiceKey | undefined, weight: number) {
  return service ? [...recent.slice(-11), { service, weight }] : recent;
}

type Entry = {
  open: boolean;
  started: boolean;
  dismissed: boolean;
  launch: (el: HTMLElement, prompt?: string, figures?: Calculation) => void;
  close: (restore?: boolean) => void;
  dismiss: () => void;
  remember: (figures?: Calculation) => void;
  select: (service?: ServiceKey) => void;
};

// One root owns the transcript and the stream. Closing an entry point or
// navigating while a reply is being written must not start a second answer.
function useSession() {
  const path = usePathname();
  const [recorder] = useState(createChatRecorder);
  useEffect(() => {
    const hidden = () => { if (document.hidden) recorder.flush(); };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", recorder.flush);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", recorder.flush);
    };
  }, [recorder]);

  const [contact, select] = useState<ServiceKey>();
  const page = useMemo(() => pageContext(path, contact), [path, contact]);
  const [thread, setThread] = useState<Thread>(() => ({
    turns: [], state: {}, selected: page.service, visited: visit([], page),
    recent: note([], page.service ?? page.hint, page.service ? 3 : 1),
  }));
  const [moved, setMoved] = useState(false);
  const [previous, setPrevious] = useState(page);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [response, setResponse] = useState<Reply>();
  const [partial, setPartial] = useState("");
  const [open, setOpen] = useState(false);
  const [human, setHuman] = useState(false);
  const [enquiry, setEnquiry] = useState<EnquirySummary>();
  const summary = enquiry?.message ?? "";
  const [edited, setEdited] = useState<{ basis: string; value: string }>();
  const origin = useRef<HTMLElement | null>(null);
  const lock = useRef(false);
  const frame = useRef(0);
  const { turns, state, figures } = thread;
  const started = !!(turns.length || pending);
  const last = turns.at(-1);

  if (previous.path !== page.path || previous.service !== page.service) {
    setPrevious(page);
    setMoved(true);
    if (path !== "/contact" && contact) select(undefined);
    setThread((old) => ({
      ...old, selected: page.service ?? old.selected, visited: visit(old.visited, page),
      recent: note(old.recent, page.service ?? page.hint, page.service ? 3 : 1),
    }));
  }
  const suggested = interestFor(thread.recent) ?? page.hint;
  const service = thread.selected ?? page.service;
  const greeting = welcome(page, suggested, !!(figures || state.estimate));
  const options = followUps(page, response ?? last?.answer, state, moved);
  const remember = useCallback((figures?: Calculation) => {
    setThread((old) => ({ ...old, figures, selected: "automation" }));
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  async function ask(raw: string, supplied?: Calculation, fromChat = true) {
    const visitor = raw.trim().slice(0, 1800);
    if (!visitor || lock.current) return;
    lock.current = true;
    setPending(visitor);
    setMoved(false);
    if (raw === draft) setDraft("");
    let reply: Reply;
    const useLatest = /(?:my|our) (?:numbers|estimate|figures)|calculator|pay ?back|break ?even|worth (?:it|the fee)|half as much|add maintenance|where were we|recap|what do you remember|bottom line/i.test(visitor);
    const snapshot = supplied ?? (useLatest ? figures : undefined);
    const selected = snapshot ? "automation" : visitorService(visitor) ?? service;
    let next = state;

    try {
      const { loadIndex, answer, withFigures, summariseEnquiry, refreshDraft } = await import("@/lib/assistant");
      const base = snapshot ? withFigures(state, snapshot) : state;
      const context = { ...base, automation: selected ? selected === "automation" : base.automation };
      const local = contextualReply(visitor, context, page, suggested ?? selected, thread.visited, enquiry?.topics);
      if (local) {
        reply = local;
        next = context;
      } else {
        const result = answer(visitor, context, await loadIndex(), selected === "automation");
        next = result.state;
        reply = { text: result.text, choices: result.choices, handoff: result.handoff };
      }
      const updatedEnquiry = summariseEnquiry(enquiry, visitor, context, next, local);
      setEnquiry(updatedEnquiry);
      const updated = updatedEnquiry.message;
      setEdited(old => {
        if (!old || old.basis === updated) return old;
        const value = refreshDraft(old.basis, old.value, updated);
        return value === updated ? undefined : { basis: updated, value };
      });
    } catch {
      reply = { text: "I couldn’t open the assistant. You can still ask Damir a question here." };
    }

    // Page shortcuts open the chat with a preset question before the notice
    // is visible. Only the composer and suggestions inside chat are logged.
    if (fromChat) recorder.record(visitor, reply.text);
    const complete = () => {
      setThread((old) => {
        const active = next.automation ? "automation" : selected === "automation" ? undefined : selected;
        return {
          ...old, state: next,
          // Keep edits made while the answer was streaming.
          selected: old.selected !== thread.selected ? old.selected : active,
          figures: old.figures !== figures || (!snapshot && next.estimate === state.estimate) ? old.figures : undefined,
          turns: [...old.turns.slice(-29), { visitor, answer: reply }],
          recent: note(old.recent, active, 4),
        };
      });
      setPending("");
      setResponse(undefined);
      setPartial("");
      lock.current = false;
    };
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return complete();
    setResponse(reply);
    const words = reply.text.match(/\S+\s*/g) ?? [];
    const duration = Math.min(3800, 260 + words.length * 48);
    const start = performance.now();
    let shown = 0;
    const reveal = (now: number) => {
      const elapsed = now - start;
      if (motion.matches || elapsed >= duration) return complete();
      const count = Math.ceil(words.length * (elapsed - 150) / (duration - 150));
      if (count > shown) {
        shown = count;
        setPartial(words.slice(0, count).join("").trimEnd());
      }
      frame.current = requestAnimationFrame(reveal);
    };
    frame.current = requestAnimationFrame(reveal);
  }

  function launch(el: HTMLElement, prompt?: string, calculation?: Calculation) {
    origin.current = el;
    setHuman(false);
    setOpen(true);
    if (prompt) void ask(prompt, calculation, false);
  }
  const close = useCallback((restore = true) => {
    setOpen(false);
    if (!restore) return;
    requestAnimationFrame(() => {
      const source = origin.current;
      const target = source?.getClientRects().length ? source :
        document.querySelector<HTMLElement>(".dk-resume button") ?? document.querySelector<HTMLElement>(".dk-header-ask");
      target?.focus({ preventScroll: true });
    });
  }, []);
  function dismiss() {
    setThread((old) => ({ ...old, dismissed: true }));
    document.querySelector<HTMLElement>(".dk-header-ask")?.focus({ preventScroll: true });
  }

  const entry: Entry = { open, started, dismissed: !!thread.dismissed, launch, close, dismiss, remember, select };
  const question = edited?.basis === summary ? edited.value : summary;
  function setQuestion(value: string) {
    setEdited({ basis: summary, value });
  }
  return {
    entry, turns, draft, setDraft, pending, response, partial, ask, last, greeting, options, human, setHuman,
    question, setQuestion, summary, edited,
    flushChat: recorder.flush,
    automation: service ? service === "automation" : !!state.automation, path,
  };
}

const Session = createContext<ReturnType<typeof useSession> | null>(null);
// Keep calculator edits in this visit only. Neither costs nor volumes belong
// in a link, persistent storage or a contact request the visitor hasn't sent.
export type EstimateInputs = Record<"volume" | "rate" | "before" | "after" | "reviewPercent", string>;
type EstimateVisit = {
  current?: string;
  drafts: Record<string, { values: EstimateInputs; maintenance: boolean }>;
  summary?: string;
};
function useVisitInputs({ remember, select }: Pick<Entry, "remember" | "select">) {
  const [estimates, setEstimates] = useState<EstimateVisit>({ drafts: {} });
  return useMemo(() => ({ remember, select, estimates, setEstimates }), [remember, select, estimates]);
}
const Inputs = createContext<ReturnType<typeof useVisitInputs> | null>(null);
export function AssistantSession({ children }: { children: ReactNode }) {
  const session = useSession();
  // Changes to an answer in progress should never rerender the calculators or the brief.
  const inputs = useVisitInputs(session.entry);
  return <Session.Provider value={session}><Inputs.Provider value={inputs}>{children}</Inputs.Provider></Session.Provider>;
}
export function useAssistantInputs() {
  const actions = useContext(Inputs);
  if (!actions) throw new Error("Missing assistant session");
  return actions;
}
export function useConversation() {
  const session = useContext(Session);
  if (!session) throw new Error("Missing assistant session");
  return session;
}
