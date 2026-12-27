"use client";

import { Heading } from "@/components/practice/heading";
import { ArrowUp, ArrowUpRight, Mail, Send, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, useId, type FormEvent, type ReactNode } from "react";
import { EMAIL } from "@/data/socials";
import { BUILD_PRICE } from "@/data/offer";
import { AssistantSession, useConversation } from "./assistant-session";
import type { Calculation } from "@/lib/assistant";
import { isPreview } from "@/lib/preview";
import { questionSchema, type Question } from "@/lib/inquiry";
import { useHydrated } from "@/hooks/use-hydrated";
import { attribution } from "./track";
import { ContactLimitNotice, ContactTrap } from "./contact-guard";
import "./assistant.css";

type Topic = Question["topic"];

function Orb() {
  return <span className="dk-orb" aria-hidden="true" />;
}

function QuestionForm({ topic, initial, onEdit }: { topic: Topic; initial: string; onEdit: (value: string) => void }) {
  const [outcome, setOutcome] = useState<"sending" | "failed" | "invalid" | "sent" | "noCopy" | "ready" | "limited">("ready");
  const [submitted, setSubmitted] = useState<string>();
  const lock = useRef(false);
  const ready = useHydrated();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ready || lock.current || (submitted === initial && (outcome === "sent" || outcome === "noCopy"))) return;
    const request = questionSchema.safeParse({
      ...Object.fromEntries(new FormData(e.currentTarget)),
      kind: "question", topic, source: attribution(),
    });
    if (!request.success) return setOutcome("invalid");
    setSubmitted(initial);
    if (isPreview) return setOutcome("sent");
    lock.current = true;
    setOutcome("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request.data),
        signal: AbortSignal.timeout(18000),
      });
      if (res.status === 429) return setOutcome("limited");
      const result = await res.json();
      if (!res.ok || result.success !== true) throw Error();
      setOutcome(result.confirmationSent === true ? "sent" : "noCopy");
    } catch {
      setOutcome("failed");
    } finally {
      lock.current = false;
    }
  }
  if (submitted === initial && (outcome === "sent" || outcome === "noCopy")) {
    return (
      <p role="status" className="dk-question-receipt">
        {isPreview ? "Private preview. No email was sent. On the live site, Damir gets your question and you get a copy."
          : outcome === "sent" ? "Thanks. Your question is with Damir. A copy is on its way to your email."
          : "Damir received your question, but your confirmation email didn’t go through."}
      </p>
    );
  }

  return (
    <form className="dk-question-form" onSubmit={submit} action="/api/contact" method="post">
      <label>
        Your question
        <textarea
          name="question"
          rows={initial.length > 140 ? 8 : 3}
          required
          maxLength={1800}
          readOnly={outcome === "sending"}
          value={initial}
          onChange={(e) => onEdit(e.target.value)}
          placeholder={topic === "automation" ? "We spend two hours a day copying orders into our CRM. Could you automate that?" : "What would you like to ask Damir?"}
        />
      </label>
      <label>
        Work email
        <input type="email" name="email" required autoComplete="email" placeholder="you@company.com" maxLength={254} />
      </label>
      <ContactTrap />
      <button disabled={!ready || outcome === "sending"} type="submit" className="dk-button">
        {outcome === "sending" ? "Sending…" : "Send to Damir"} <Send size={17} aria-hidden="true" />
      </button>
      <small>
        {isPreview
          ? "Private preview. Nothing is sent."
          : "You’ll get a copy by email. Please leave out private details."}
      </small>
      {outcome === "invalid" && <p role="alert">Check your work email and write your question in a few words.</p>}
      {outcome === "limited" && <ContactLimitNotice />}
      {outcome === "failed" && <p role="alert">Couldn’t confirm delivery. Try again or email <a href={"mailto:" + EMAIL}>{EMAIL}</a>.</p>}
    </form>
  );
}

function Chat({ inline = false, onHandoff }: { inline?: boolean; onHandoff: () => void }) {
  const { draft, setDraft, turns, pending, response, partial, ask, greeting, options, last,
    flushChat } = useConversation();
  const notice = useId();
  useEffect(() => flushChat, [flushChat]);
  const busy = !!pending;
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const scrollPosition = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const subject = inline && !last ? "What’s one thing your team would happily never do again?" : greeting.text;
  const prompts = response || last ? options : inline
    ? ["Could you automate invoices?", "Can we keep our old software?", "Estimate my savings"]
    : greeting.choices;
  useLayoutEffect(() => {
    const transcript = log.current;
    if (!transcript) return;
    if (pending && !response) follow.current = true;
    if (!follow.current) return;
    const reply = transcript.querySelector<HTMLElement>(".dk-exchange:last-of-type p:last-child");
    if (reply && busy && response) {
      const edge = transcript.getBoundingClientRect();
      const line = reply.firstElementChild?.getBoundingClientRect().bottom ?? 0;
      const start = reply.getBoundingClientRect().top - edge.top - 6;
      transcript.scrollTop += Math.max(start, line - edge.bottom + 6);
    } else if (reply && !busy && reply.offsetHeight > transcript.clientHeight - 24) {
      transcript.scrollTop += reply.getBoundingClientRect().top - transcript.getBoundingClientRect().top - 12;
    } else {
      transcript.scrollTop = transcript.scrollHeight;
    }
    scrollPosition.current = transcript.scrollTop;
  }, [turns, busy, pending, partial, response]);

  function submit(text: string) {
    if (!text.trim() || busy) return;
    follow.current = true;
    void ask(text);
    if (!matchMedia("(pointer: coarse)").matches) input.current?.focus({ preventScroll: true });
  }

  return (
    <div className="dk-chat">
      <div className="dk-chat-privacy">
        <span id={notice}>{isPreview ? "Preview chats aren’t saved." : "Damir gets an email with each question you send here and the reply. That includes suggested questions. Leave out private details."}</span>{" "}
        <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy<span className="sr-only"> (opens in a new tab)</span></a>
      </div>
      <div className="dk-thread" ref={log} tabIndex={0} aria-label="Chat history" role="region"
        onScroll={({ currentTarget: box }) => {
          follow.current = box.scrollTop >= scrollPosition.current - 4 || box.scrollHeight - box.clientHeight - box.scrollTop < 12;
        }}>
        <div className="dk-conversation" role="log" aria-label="Conversation" aria-busy={busy}>
          {!last && !busy && <p>{subject}</p>}
          {turns.map(({ visitor, answer }, i) => (
            <div className="dk-exchange" key={i}>
              <p><span className="sr-only">You asked </span>{visitor}</p>
              <p><span className="sr-only">Assistant replied </span>{answer.text}</p>
            </div>
          ))}
          {busy && (
            <div className="dk-exchange" aria-hidden="true">
              <p>{pending}</p>
              <p className="dk-streaming" data-reply={response?.text}><span>{partial}</span></p>
            </div>
          )}
        </div>
        {!busy && last?.answer.handoff ? (
          <button type="button" className="dk-button dk-talk" onClick={onHandoff}>
            <Mail size={18} aria-hidden="true" /> Talk to Damir
          </button>
        ) : !!prompts?.length && (
          <div className="dk-suggestions">
            {prompts.map((prompt) => <button type="button" key={prompt} aria-describedby={notice} onClick={() => submit(prompt)} disabled={busy}>{prompt}</button>)}
          </div>
        )}
      </div>
      <form className="dk-composer" onSubmit={(e) => { e.preventDefault(); submit(draft); }}>
        <textarea
          aria-label="Ask the AI assistant"
          aria-describedby={notice}
          rows={inline ? 2 : 1}
          placeholder={last || busy ? "Ask a follow-up…" : "Ask a question…"}
          maxLength={1800}
          ref={input}
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit(draft);
            }
          }}
        />
        <button type="submit" aria-label="Send to AI" disabled={!draft.trim() || busy}>
          <ArrowUp size={21} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

function useHandoff() {
  const { draft, question, setQuestion, summary, edited } = useConversation();
  return {
    question, setQuestion,
    prepare() {
      if (edited?.basis === summary) return;
      const note = draft.trim();
      if (note && !summary.includes(note)) setQuestion([summary, note].filter(Boolean).join("\n\n").slice(0, 1800));
    },
  };
}

function InlineQuestions() {
  const { entry } = useConversation();
  const [chat, setChat] = useState(false);
  const { question, setQuestion, prepare } = useHandoff();
  function talk() { prepare(); setChat(false); }
  return (
    <div className="dk-ask">
      <div className="dk-ask-options" role="group" aria-label="Who should answer?">
        <button type="button" aria-pressed={!chat} onClick={talk}>
          <Mail size={17} aria-hidden="true" /> Ask Damir
        </button>
        <button type="button" aria-pressed={chat} onClick={() => {
          if (entry.open) entry.close(false);
          setChat(true);
        }}>
          <Orb /> Ask AI
        </button>
      </div>
      <div hidden={chat && !entry.open}>
        <QuestionForm topic="automation" initial={question} onEdit={setQuestion} />
      </div>
      {chat && !entry.open && <Chat inline onHandoff={talk} />}
    </div>
  );
}

function Drawer({ open }: { open: boolean }) {
  const { entry, automation, path, pending, human, setHuman } = useConversation();
  const { question, setQuestion, prepare } = useHandoff();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const { close } = entry;
  const topic = automation ? "automation" : path === "/contact" ? "contact" : "home";
  function talk() { prepare(); setHuman(true); }

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel || !open) return;
    const sheet = matchMedia("(max-width: 980px)");
    const screen = window.visualViewport;
    function viewport() {
      if (!screen || !sheet.matches) return;
      panel!.style.setProperty("--panel-height", screen.height + "px");
      panel!.style.setProperty("--panel-y", screen.offsetTop + "px");
    }
    function display() {
      if (panel!.open) panel!.close();
      if (sheet.matches) {
        panel!.showModal();
        viewport();
        closeButton.current?.focus({ preventScroll: true });
      } else {
        panel!.show();
        panel!.querySelector<HTMLTextAreaElement>(".dk-chat textarea")?.focus({ preventScroll: true });
      }
    }
    display();
    screen?.addEventListener("resize", viewport);
    screen?.addEventListener("scroll", viewport);
    sheet.addEventListener("change", display);
    return () => {
      panel.close();
      screen?.removeEventListener("resize", viewport);
      screen?.removeEventListener("scroll", viewport);
      sheet.removeEventListener("change", display);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog:modal")) return;
      e.preventDefault();
      close();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open, close]);

  return (
    <dialog id="dk-assistant" ref={dialog} className="dk-drawer" aria-labelledby="dk-drawer-title"
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <div className="dk-drawer-top">
        <h2 id="dk-drawer-title">{human ? <Mail size={20} aria-hidden="true" /> : <Orb />}{human ? "Ask Damir" : "Damir’s AI"}</h2>
        <button type="button" className="dk-drawer-mode" onClick={() => {
          if (human) setHuman(false);
          else talk();
        }}>{human ? "Back to AI" : "Ask Damir"}</button>
        <button type="button" ref={closeButton} className="dk-drawer-close" aria-label="Close assistant" onClick={() => close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div hidden={!human} className="dk-ask dk-personal">
        <QuestionForm topic={topic} initial={question} onEdit={setQuestion} />
      </div>
      {open && !human && <Chat key="panel" onHandoff={talk} />}
      {!!pending && human && <span className="sr-only">AI reply in progress</span>}
    </dialog>
  );
}

function SiteAssistant() {
  const { entry: { open, launch, started, dismissed, dismiss }, path } = useConversation();
  const ready = useHydrated();
  if (!ready || path.startsWith("/og-image")) return null;
  return (
    <div className="dk dk-assistant-shell">
      <Drawer open={open} />
      {!open && started && !dismissed && path !== "/kaboom" && (
        <div className="dk-resume">
          <button type="button" aria-label="Continue chat" aria-haspopup="dialog" aria-controls="dk-assistant"
            onClick={e => launch(e.currentTarget)}>
            <span>Continue chat</span><Orb />
          </button>
          <button type="button" aria-label="Hide chat shortcut" onClick={dismiss}>
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  return <AssistantSession>{children}<SiteAssistant /></AssistantSession>;
}

export function AssistantButton() {
  const { entry } = useConversation();
  const ready = useHydrated();
  if (!ready) return null;
  return (
    <button
      className={"dk-assistant-link " + (entry.started ? "dk-started " : "") + "dk-header-ask"}
      type="button" aria-haspopup="dialog" aria-controls="dk-assistant" aria-expanded={entry.open}
      onClick={(event) => entry.open ? entry.close(false) : entry.launch(event.currentTarget)}>
      <Orb /><span>{entry.open ? "Close chat" : entry.started ? "Continue chat" : "Ask AI"}</span>
    </button>
  );
}

export function AskInContext({ prompt, figures }: { prompt: string; figures?: Calculation }) {
  const { entry, pending } = useConversation();
  if (!useHydrated()) return null;
  return (
    <button className="dk-ask-context" type="button" aria-controls="dk-assistant" aria-haspopup="dialog"
      disabled={!!pending} onClick={(event) => {
        const button = event.currentTarget;
        button.closest("dialog")?.close();
        entry.launch(button, prompt, figures);
      }}>
      <Orb />{figures ? "Ask AI about the numbers" : "Ask AI about maintenance"}
    </button>
  );
}
export function EstimateContact({ message }: { message: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const [previous, setPrevious] = useState(message);
  const ready = useHydrated();
  if (!ready) return <a className="dk-button" href="#ask">Ask Damir <ArrowUpRight /></a>;
  return (
    <>
      <button type="button" className="dk-button" aria-haspopup="dialog" onClick={() => {
        if (previous !== message || question === null) {
          setPrevious(message);
          setQuestion(message);
        }
        dialog.current?.showModal();
      }}>
        Ask Damir <ArrowUpRight aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="dk-ask-dialog dk-estimate-contact" aria-label="Ask Damir about your estimate"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <button type="button" className="dk-ask-close" aria-label="Close question" onClick={() => dialog.current?.close()}>
            <X size={21} />
          </button>
          <h2>Ask Damir</h2>
          <div className="dk-ask">
            {question !== null && <QuestionForm topic="automation" initial={question} onEdit={setQuestion} />}
          </div>
          <a className="dk-text-link" href={"mailto:" + EMAIL}><Mail size={18} />{EMAIL}</a>
        </div>
      </dialog>
    </>
  );
}

export function AskSection() {
  const ready = useHydrated();
  return (
    <section id="ask" className="dk-ask-section dk-section" aria-labelledby="ask-title">
      <div className="dk-ask-intro">
        <Heading as="h2" id="ask-title">What’s taking too long?</Heading>
        <p>Which two systems make your team type the same thing twice? I’ll tell you what I’d connect first and whether the time saved could cover a month of development at {BUILD_PRICE}.</p>
        <a className="dk-text-link" href={"mailto:" + EMAIL}><Mail size={20} aria-hidden="true" />{EMAIL}</a>
      </div>
      {ready ? <InlineQuestions /> : <noscript>Email me directly to ask.</noscript>}
    </section>
  );
}
