"use client";

import { useRef, useState, useEffect, type FormEvent } from "react";
import { Send } from "lucide-react";
import { isPreview } from "@/lib/preview";
import { useHydrated } from "@/hooks/use-hydrated";
import { briefQuestion, inquirySchema, rateConfirmation, serviceLabel, type Brief } from "@/lib/inquiry";
import { isServiceKey, serviceKeys } from "@/data/services";
import { EMAIL } from "@/data/socials";
import { attribution } from "./track";
import { useAssistantInputs } from "./assistant-session";
import { ContactLimitNotice, ContactTrap } from "./contact-guard";
import { track } from "@/lib/analytics";

type Receipt = { name: string; email: string; confirmationSent: boolean };

export function ProjectBrief({ selected, onSelect }: {
  selected: Brief["service"];
  onSelect: (service: Brief["service"]) => void;
}) {
  const budgetType = selected === "automation" ? "build" : "retainer";
  const ready = useHydrated();
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState<"validation" | "delivery" | "limited" | null>(null);
  const { estimates } = useAssistantInputs();
  const [project, setProject] = useState("");
  const description = useRef<HTMLTextAreaElement>(null);
  const estimate = selected === "automation" ? estimates.summary : undefined;
  const started = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (receipt) title.current?.focus();
  }, [receipt]);

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ready || inFlight.current || receipt) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const result = inquirySchema.safeParse({ ...values, source: attribution() });
    if (!result.success) {
      setError("validation");
      return;
    }
    const { name, email, source, service, budget } = result.data;
    setError(null);
    if (isPreview) {
      setReceipt({ name, email, confirmationSent: false });
      return;
    }

    inFlight.current = true;
    setSending(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
        signal: controller.signal,
      });
      if (res.status === 429) return setError("limited");
      const response = await res.json();
      if (!res.ok || response.success !== true) throw Error("Delivery not confirmed");
      if (!result.data.website) track("form_submitted", { source, service, budget });
      setReceipt({ name, email, confirmationSent: response.confirmationSent === true });
    } catch {
      track("brief_failed");
      setError("delivery");
    } finally {
      clearTimeout(timer);
      inFlight.current = false;
      setSending(false);
    }
  };

  if (receipt) {
    return (
      <div className="dk-brief dk-receipt">
        <h2 ref={title} tabIndex={-1}>
          Thanks, {receipt.name.split(/\s/)[0]}.
        </h2>
        {isPreview ? (
          <p>Private preview. No emails were sent. On the live site, a copy will go to {receipt.email}.</p>
        ) : receipt.confirmationSent ? (
          <p>I’ve sent a copy of your message to {receipt.email}. I’ll reply there too.</p>
        ) : (
          <p>I’ve received your message, but couldn’t send a copy. I’ll reply to {receipt.email}.</p>
        )}
      </div>
    );
  }

  return (
    <div className="dk-brief">
      <noscript>
        <style>{".dk-brief form{display:none}"}</style>
        <p>
          This form needs JavaScript. You can also <a href={"mailto:" + EMAIL}>email me directly</a> with a
          few sentences about what you’re building.
        </p>
      </noscript>
      <form
        onSubmit={send}
        method="post"
        action="/api/contact"
        aria-busy={sending}
        onChange={() => {
          if (!started.current) {
            started.current = true;
            track("brief_started", { source: attribution() });
          }
        }}
      >
        <fieldset disabled={sending}>
          <div className="dk-field-pair">
            <label>
              Your name
              <input name="name" autoComplete="name" required maxLength={100} placeholder="Full name" />
            </label>
            <label>
              Work email
              <input
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                maxLength={254}
                placeholder="you@company.com"
              />
            </label>
          </div>
          <label>
            What do you need?
            <select
              name="service"
              value={selected}
              onChange={({ target: { value } }) => onSelect(isServiceKey(value) ? value : "unsure")}
            >
              <option value="unsure">{serviceLabel("unsure")}</option>
              {serviceKeys.map((k) => (
                <option key={k} value={k}>
                  {serviceLabel(k)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {briefQuestion(selected)}
            <textarea
              ref={description}
              name="project"
              value={project}
              onChange={event => setProject(event.target.value)}
              maxLength={2600}
              rows={5}
              required
              placeholder={selected === "automation"
                ? "Which step takes the most time? How often does it come up, and which tools do you use?"
                : selected === "mvp"
                  ? "Who will use the first version? What should they be able to do? A rough idea is fine."
                  : selected === "ai"
                    ? "What task would you like AI to help with? Please leave out private customer details."
                    : "Who’s it for? What should change first?"}
            />
          </label>
          {estimate && !project.includes(estimate) && project.length + estimate.length + 2 <= 2600 && (
            <button type="button" className="dk-text-link dk-add-estimate" onClick={() => {
              setProject(project ? project.trimEnd() + "\n\n" + estimate : estimate);
              description.current?.focus();
            }}>
              Add my estimate to the message
            </button>
          )}
          <label className="dk-rate-confirmation">
            <input type="checkbox" key={budgetType} name="budget" value={budgetType} required />
            {rateConfirmation(selected)}
          </label>
          <ContactTrap />
          <button className="dk-button" type="submit" disabled={!ready || sending}>
            {sending ? "Sending…" : "Send message"} <Send aria-hidden="true" />
          </button>
          <p className="dk-form-note">
            {isPreview
              ? "Private preview. Nothing is sent."
              : "You’ll get a copy by email. Please leave out anything confidential."}
          </p>
        </fieldset>
      </form>
      {error === "limited" ? <ContactLimitNotice /> : error && (
        <p role="alert" className="dk-form-error">
          {error === "validation" ? (
            "Check your name and email, and describe your project in a few words."
          ) : (
            <>I couldn’t confirm delivery. Please try again or <a href={"mailto:" + EMAIL}>email me directly</a>.</>
          )}
        </p>
      )}
    </div>
  );
}
