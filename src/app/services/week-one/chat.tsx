"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, MessageCircle, RotateCcw } from "lucide-react";
import { answer } from "./answers";
import { useProject } from "./deliverables";
import { cabins, estimate, extras, money, type Change, type Design } from "./quoting";

function changeLabel(design: Design, change: Change) {
  if (change.model !== design.model) return "Try " + cabins[change.model].name;
  const added = change.upgrades.filter(o => !design.upgrades.includes(o));
  const dropped = design.upgrades.filter(o => !change.upgrades.includes(o));
  if (added.length && dropped.length) return "Apply changes";
  if (added.length === 1) return "Add " + extras[added[0]].toLowerCase();
  if (dropped.length === 1) return dropped[0] === "deck" ? "Use the standard deck" : "Remove " + extras[dropped[0]].toLowerCase();
  return "Try this design";
}

function beginReply() {
  return typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? null : "";
}

// Reveal whole words, keeping prices and measurements intact. A longer
// answer picks up the pace so even the full inclusions list stays quick.
function typeReply(text: string, show: (value: string | null) => void) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let elapsed = 0;
  const words = text.matchAll(/\S+(?:\s+(?:km|m²?)[.,]?(?=\s|$))?/gu);
  const steps = Array.from(words, match => {
    const word = match[0];
    const at = elapsed;
    elapsed += 25 + Math.min(30, word.length * 3) + (/[.!?]$/.test(word) ? 64 : /,$/.test(word) ? 26 : 0);
    return { at, end: match.index + word.length };
  });
  const speed = Math.max(1, elapsed / 1450);
  const start = performance.now() + 300;
  let frame: number;
  let shown = 0;
  function tick(now: number) {
    const time = (now - start) * speed;
    if (motion.matches || time >= elapsed) {
      show(null);
      return;
    }
    const previous = shown;
    while (shown < steps.length && time >= steps[shown].at) shown++;
    if (shown > previous) show(text.slice(0, steps[shown - 1].end));
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

export function CabinChat() {
  const { design, rate, ready, revise, example, restore } = useProject();
  const { cabin, total, subtotal, over } = estimate(design, rate);
  const [input, setInput] = useState("");
  function turn(question: string, id: number) {
    return { id, question, initial: answer(question, design, rate).text };
  }
  const [questions, setQuestions] = useState(() => example ? [turn(example.question, 0)] : []);
  const [partial, setPartial] = useState<string | null>(() => example ? beginReply() : null);
  const replies = useMemo(() => questions.map(({ question }) => answer(question, design, rate)), [questions, design, rate]);
  const latest = questions.at(-1);
  // Only new questions animate. A reprice updates the transcript immediately.
  const incoming = partial === null ? undefined : latest;
  if (incoming && incoming.initial !== replies.at(-1)?.text) setPartial(null);
  useEffect(() => {
    if (incoming) return typeReply(incoming.initial, setPartial);
  }, [incoming]);
  const prompts = [
    "What’s included?",
    total === null ? "How do you check access?" : "How much is delivery?",
    over && !example ? "Can I get within budget?" : design.upgrades.includes("solar") ? "How much without solar?" : "How much with solar?",
    "How big is the deck?",
    "Compare the cabins",
    "Is this a final quote?",
    "Can I go off grid?",
    "Do I need a permit?",
    "How long is the wait?",
  ].filter(q => !questions.some(({ question }) => question === q)).slice(0, 3);
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  useLayoutEffect(() => {
    const box = log.current;
    if (!box || !follow.current) return;
    box.scrollTop = box.scrollHeight;
  }, [replies, partial]);

  function ask(question: string) {
    if (!question.trim()) return;
    follow.current = true;
    const next = turn(question.trim(), (latest?.id ?? 0) + 1);
    setQuestions(old => [...old.slice(-5), next]);
    setPartial(beginReply());
    setInput("");
  }

  return (
    <section id="chat" className="tn-chat" aria-label="Ask Tarn">
      <div className="tn-chat-heading">
        <h3><MessageCircle /> Ask Tarn</h3>
        <span>{cabin.name} · {money(total ?? subtotal)}{total === null && " before delivery"}</span>
      </div>
      <div ref={log} className="tn-chat-log" role="log" aria-label="Cabin questions" aria-busy={!!incoming}
        onScroll={({ currentTarget: box }) => { follow.current = box.scrollHeight - box.scrollTop - box.clientHeight < 12; }}>
        {!questions.length && <p>What would you like to know about your {cabin.name}?</p>}
        {questions.map((item, i) => {
          const { text, change } = replies[i];
          return (
            <div key={item.id}>
              <p className="tn-question">{item.question}</p>
              {item === incoming ? (
                <div className="tn-typing" data-reply={text} aria-hidden="true">
                  {partial
                    ? <p className="tn-partial">{partial}</p>
                    : <p className="tn-dots"><i /><i /><i /></p>}
                </div>
              ) : <p>{text}</p>}
              {change && item === latest && (
                <button type="button" className="tn-inline" disabled={!!incoming} onClick={() => revise(change)}>
                  {changeLabel(design, change)}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="tn-prompts" role="group" aria-label="Suggested questions">
        {prompts.map(q => <button key={q} type="button" disabled={!ready} onClick={() => ask(q)}>{q}</button>)}
      </div>
      <form onSubmit={event => { event.preventDefault(); ask(input); }}>
        <input type="text" maxLength={220} autoComplete="off" value={input} onChange={e => setInput(e.target.value)}
          aria-label="Ask a cabin question" placeholder="Ask about your cabin…" disabled={!ready} />
        <button type="submit" aria-label="Send question" disabled={!input.trim()}><ArrowUp /></button>
      </form>
      {example && <a className="tn-inline" href="#build" onClick={restore}><RotateCcw /> Return to Friday and restore my design</a>}
    </section>
  );
}
