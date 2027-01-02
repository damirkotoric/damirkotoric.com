"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, MessageCircle, RotateCcw } from "lucide-react";
import { answer } from "./answers";
import { useProject } from "./deliverables";
import { cabins, estimate, extras, money, type Change, type Design } from "./quoting";

function changeLabel(design: Design, change: Change) {
  if (change.model !== design.model) return "Try " + cabins[change.model].name;
  const added = change.upgrades.filter(o => !design.upgrades.includes(o));
  const dropped = design.upgrades.filter(o => !change.upgrades.includes(o));
  if (added.length === 1) return "Add " + extras[added[0]].toLowerCase();
  if (dropped.length === 1) return dropped[0] === "deck" ? "Use the standard deck" : "Remove " + extras[dropped[0]].toLowerCase();
  return "Try this design";
}

export function CabinChat() {
  const { design, rate, ready, revise, example, restore } = useProject();
  const { cabin, total, subtotal, over } = estimate(design, rate);
  const [input, setInput] = useState("");
  const [questions, setQuestions] = useState<string[]>(example ? [example.question] : []);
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
  ].filter(q => !questions.includes(q)).slice(0, 3);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [questions, design, rate]);

  function ask(question: string) {
    if (!question.trim()) return;
    setQuestions(old => [...old.slice(-5), question.trim()]);
    setInput("");
  }

  return (
    <section id="chat" className="tn-chat" aria-label="Ask Tarn">
      <div className="tn-chat-heading">
        <h3><MessageCircle /> Ask Tarn</h3>
        <span>{cabin.name} · {money(total ?? subtotal)}{total === null && " before delivery"}</span>
      </div>
      <div ref={log} className="tn-chat-log" role="log" aria-label="Cabin questions" aria-relevant="additions text">
        {!questions.length && <p>What would you like to know about your {cabin.name}?</p>}
        {questions.map((q, i) => {
          const { text, change } = answer(q, design, rate);
          return (
            <div key={i + q}>
              <p className="tn-question">{q}</p>
              <p>{text}</p>
              {change && i === questions.length - 1 && (
                <button type="button" className="tn-inline" onClick={() => revise(change)}>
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
