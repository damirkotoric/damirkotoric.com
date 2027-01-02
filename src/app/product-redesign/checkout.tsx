"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Check, RotateCcw, ArrowLeft, ArrowRight, TicketCheck } from "lucide-react";
import { useCheckoutAction } from "./use-checkout-action";
import { useHydrated } from "@/hooks/use-hydrated";
import { track } from "@/lib/analytics";

type Version = "A" | "B";
type Screen = "booking" | "confirm" | "done";

export function Checkout() {
  const [version, setVersion] = useState<Version>("A");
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
    setVersion(v);
    setScreen("booking");
    announce((v === "A" ? "Before" : "After") + ". A two-night stay for two adults. Total €225.50.");
    if (focus) go.current?.focus({ preventScroll: true });
  }

  function step() {
    if (done) return begin(both ? version : other);
    track("demo_used", { item: "redesign_checkout" });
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
            {v === "A" ? "Before" : "After"}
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
                  {other === "B" ? "Try the redesign" : "Try the original"}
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
