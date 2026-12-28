"use client";

import { useState } from "react";
import { ArrowRight, Check, FileText, RotateCcw } from "lucide-react";

export function BriefCheck() {
  const [stage, setStage] = useState<"draft" | "source" | "fixed">("draft");
  const fixed = stage === "fixed";
  return (
    <section className="dk-wrap dk-call" aria-labelledby="call-question" id="brief">
      <div>
        <span className="dk-kicker">Example · Project management</span>
        <h2 id="call-question">Did the client promise Friday?</h2>
        <p>Imagine your app turns client calls into project briefs. If the AI mistakes a target date for a firm booking, your team could send out invitations too soon. Check the draft against the call before it goes to the team.</p>
      </div>
      <div className="dk-call-paper">
        <div className="dk-call-head"><FileText size={20} aria-hidden="true" /> Launch event <small>Sample brief</small></div>
        <div aria-live="polite" aria-atomic="true">
          <span className="dk-call-label">{fixed ? <><Check size={16} aria-hidden="true" /> Corrected draft</> : "AI draft"}</span>
          <p>{fixed ? <>We’re aiming for Friday. <mark>The venue still needs to confirm.</mark></> : <>The venue is <mark>booked for Friday.</mark></>}</p>
          {stage !== "draft" && (
            <blockquote>
              <span>Client call · 09:42</span>
              “Friday would be ideal. I’ve asked the venue but I haven’t heard back yet.”
            </blockquote>
          )}
        </div>
        <button
          type="button"
          onClick={() => setStage(stage === "draft" ? "source" : fixed ? "draft" : "fixed")}
        >
          {stage === "draft" ? "Check the transcript" : fixed ? "Start again" : "Correct the brief"}
          {fixed ? <RotateCcw size={16} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
