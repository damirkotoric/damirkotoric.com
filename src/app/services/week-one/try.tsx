"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Check, Copy, RotateCcw, ArrowLeft, ArrowRight, TicketCheck } from "lucide-react";
import { useCheckoutAction } from "./use-checkout-action";
import { usePageQuery } from "@/hooks/use-page-query";
import { useHydrated } from "@/hooks/use-hydrated";
import { track } from "@/lib/analytics";

type Version = "A" | "B";
type Screen = "booking" | "confirm" | "done";

export function Checkout({ comparison = false }: { comparison?: boolean } = {}) {
  const requested = usePageQuery().get("version");
  const [choice, setVersion] = useState<Version>();
  const version = choice ?? (!comparison && requested === "B" ? "B" : "A");
  const [screen, setScreen] = useState<Screen>("booking");
  const [seen, setSeen] = useState<Partial<Record<Version, boolean>>>({});
  const [announced, announce] = useState("");
  const ready = useHydrated();
  const go = useRef<HTMLButtonElement>(null);
  const review = screen === "confirm";
  const done = screen === "done";
  const both = !!seen.A && !!seen.B;
  const other = version === "A" ? "B" : "A";
  const buttonText = review ? "Pay €225.50 now" : version === "A" ? "Pay now" : "Review booking";

  function begin(v: Version, focus = false) {
    if (!comparison && v !== version) {
      const url = new URL(location.href);
      url.searchParams.set("version", v);
      url.hash = "prototype";
      history.replaceState(history.state, "", url);
    }
    setVersion(v);
    setScreen("booking");
    announce((comparison ? (v === "A" ? "Before" : "After") : "Version " + v) + ". A two-night stay for two adults. Total €225.50.");
    if (focus) go.current?.focus({ preventScroll: true });
  }

  function step() {
    if (done) return begin(both ? version : other);
    track("demo_used", { item: "week_one_checkout" });
    if (version === "B" && !review) {
      setScreen("confirm");
      announce("Review your booking. A two-night stay for two adults. €225.50 due today. No payment yet.");
    } else {
      setScreen("done");
      setSeen((prev) => ({ ...prev, [version]: true }));
      announce("Booking confirmed in the prototype. This would charge €225.50 now. No money has moved.");
    }
  }
  const checkoutAction = useCheckoutAction(step);
  return (
    <section className="dk-week-checkout" aria-label="Try two checkout prototypes">
      <p className="dk-week-trial-safety">Prototype only. No booking or charge.</p>
      <div
        className="dk-week-switch"
        role="group"
        aria-label="Checkout version"
        data-second={version === "B" || undefined}
      >
        {(["A", "B"] as const).map((v) => (
          <button
            key={v}
            type="button"
            disabled={!ready}
            aria-pressed={version === v}
            onClick={() => begin(v)}
          >
            {comparison ? (v === "A" ? "Before" : "After") : v === "A" ? "A · Original" : "B · Review first"}
            {seen[v] && <Check aria-label="Tried" size={15} />}
          </button>
        ))}
      </div>
      <div className="dk-week-booking">
        <div className="dk-week-booking-body" key={version + screen}>
          {done ? (
            <div className="dk-week-booked">
              <span>
                <TicketCheck size={32} strokeWidth={1.8} />
              </span>
              <h2>Booking confirmed</h2>
              <p>
                That tap would charge <b>€225.50</b> to your card straight away.
              </p>
            </div>
          ) : version === "B" ? (
            <div className="dk-room-review">
              <div className="dk-week-booking-head">
                <h2>{review ? "Review & pay" : "The Courtyard"}</h2>
                {review && <button type="button" aria-label="Back to booking" onClick={() => begin(version, true)}><ArrowLeft size={19} /></button>}
              </div>
              {review ? (
                <>
                  <p>The Courtyard · 2 adults</p>
                  <dl>
                    <div><dt>Check-in</dt><dd>22 May</dd></div>
                    <div><dt>Check-out</dt><dd>24 May</dd></div>
                    <div><dt>2 nights</dt><dd>2 × €112.75</dd></div>
                  </dl>
                  <p>We’ll charge your Visa ending in 4444 when you confirm below.</p>
                </>
              ) : (
                <>
                  <Image src="/media/week/stay.webp" width={640} height={542} alt="Courtyard hotel room" unoptimized />
                  <strong>22 May → 24 May</strong>
                  <p>Split, Croatia · 2 nights · 2 adults</p>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="dk-week-booking-head">
                <h2>Your booking</h2>
              </div>
              <div className="dk-week-stay">
                <Image src="/media/week/stay.webp" width={79} height={79} alt="" unoptimized />
                <p>
                  <strong>The Courtyard</strong>Split, Croatia
                </p>
              </div>
              <dl>
                <div>
                  <dt>Stay</dt>
                  <dd>22–24 May</dd>
                </div>
                <div>
                  <dt>Guests</dt>
                  <dd>2 adults</dd>
                </div>
                <div>
                  <dt>Card</dt>
                  <dd>•••• 4444</dd>
                </div>
              </dl>
            </>
          )}
        </div>
        <div className="dk-week-booking-end">
          {!done ? (
            <div>
              <span>{review ? "Due today" : "Total"}</span>
              <strong>€225.50</strong>
            </div>
          ) : (
            <div className="dk-week-booked-msg">
              {both ? "You’ve tried both endings." : "Was that what you expected?"}
            </div>
          )}
          <button type="button" ref={go} {...checkoutAction} disabled={!ready}>
            {done ? (
              both ? (
                <>
                  <RotateCcw size={17} />
                  Try again
                </>
              ) : (
                <>
                  {comparison ? (other === "B" ? "Try the redesign" : "Try the original") : "Try version " + other}
                  <ArrowRight size={18} />
                </>
              )
            ) : (
              buttonText
            )}
          </button>
        </div>
      </div>
      <span role="status" className="sr-only">
        {announced}
      </span>
      <noscript>
        <p>
          In the original, tapping Pay now would charge the card immediately. The redesign adds a review screen and
          shows the amount on the final button.
        </p>
      </noscript>
    </section>
  );
}

const studies = [
  {
    label: "Pay in full",
    task: "Book two nights for two people. You have €250 for the hotel.",
    question: "“At what point do you expect money to leave your account?”",
    signal: "Can travellers identify the last step and the full charge before they commit?",
    watch: "Completed bookings and questions about unexpected charges per 1,000 bookings.",
  },
  {
    label: "Deposit",
    task: "Book two nights. You have €60 today and can pay the rest next month.",
    question: "“What would you see on your bank statement today? And next month?”",
    signal: "Can travellers explain the €45 deposit and when the remaining €180.50 is due?",
    watch: "Completed bookings and questions about the timing of the balance per 1,000 bookings.",
  },
] as const;

function lines(index: number) {
  const spec = studies[index];
  return [
    ["Set up the test", index === 0
      ? "Use a test card. Alternate which checkout people see first, A or B. Let them book without coaching."
      : "In the test build, choose Deposit and use a test card. Let each traveller book without coaching."],
    ["Give them a task", spec.task],
    ["Pause before the final tap", "“What do you expect to happen next?”"],
    ["Then ask", spec.question],
    ["Listen for", spec.signal],
    ["If we test at scale", spec.watch],
    ["When to pause", "If the rate of questions about charges rises, pause the rollout and investigate, even if more people book."],
  ];
}

export function Study() {
  const ready = useHydrated();
  const [index, choose] = useState(0);
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");
  const fallback = useRef<HTMLTextAreaElement>(null);
  const experiment = [
    "Checkout study · " + studies[index].label,
    ...lines(index).map(([key, body]) => key + "\n" + body),
    "Test checkout · https://damirkotoric.com/services/week-one#" + (index === 0 ? "prototype" : "build"),
    "Damir Kotorić’s sample study · https://damirkotoric.com/services/week-one#research",
  ].join("\n\n");
  async function copy() {
    try {
      await navigator.clipboard.writeText(experiment);
      setStatus("copied");
    } catch {
      setStatus("manual");
      requestAnimationFrame(() => {
        fallback.current?.focus();
        fallback.current?.select();
      });
    }
  }
  return (
    <section className="dk-week-experiment" aria-label="Sample research plan">
      <div
        className="dk-week-switch"
        role="group"
        aria-label="Type of booking"
        data-second={index === 1 || undefined}
      >
        {studies.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === index}
            disabled={!ready}
            onClick={() => {
              choose(i);
              setStatus("ready");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <dl aria-live="polite" aria-atomic="true">
        {lines(index).map(([label, body]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{body}</dd>
          </div>
        ))}
      </dl>
      <a href={index === 0 ? "#prototype" : "#build"} className="dk-text-link">
        {index === 0 ? "Compare checkouts A and B" : "Open the test build and choose Deposit"} <ArrowRight />
      </a>
      {ready && (
        <button type="button" onClick={copy} className="dk-text-link" aria-live="polite">
          {status === "copied" ? <Check /> : <Copy />}
          {status === "copied" ? "Test plan copied" : "Copy test plan"}
        </button>
      )}
      {status === "manual" && (
        <label>
          Copy the selected text
          <textarea readOnly value={experiment} rows={6} ref={fallback} />
        </label>
      )}
    </section>
  );
}
