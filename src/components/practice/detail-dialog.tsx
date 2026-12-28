"use client";

import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import Link, { rememberPosition } from "@/components/route-link";
import { HIRE_LABEL, RETAINER_TERMS, PRICE_USD, REFUND, REFUND_PERCENT } from "@/data/offer";
import { track } from "@/lib/analytics";
import { attribution } from "./track";
import { DetailContext, type Detail } from "./detail-link";

const loadDecision = () => import("./decision-detail");
const DecisionDetail = lazy(() => loadDecision().catch(() => ({
  default: function Unavailable({ detail }: { detail: Detail }) {
    return <p id="detail-title"><a className="dk-text-link" href={detail.href}>Open the decision <ArrowRight /></a></p>;
  },
})));

const dollars = (value: number) => "$" + value.toLocaleString("en-US");
const refund = PRICE_USD * REFUND_PERCENT / 100;

function Trial() {
  const onContact = usePathname() === "/contact";
  return (
    <div className="dk-trial">
      <h2 id="detail-title">How the trial works.</h2>
      <p className="dk-detail-lead">
        You pay <strong className="dk-brush">{dollars(PRICE_USD)} USD</strong> for the first month up front.
        In week one, I spend three days building a working prototype of one part of your product. You get a link to try it and a short Slack update.
      </p>
      <dl>
        <div>
          <dt>If we stop</dt>
          <dd>Tell me at the end of week one. I refund {dollars(refund)} ({REFUND}) that day.
            The week costs you {dollars(PRICE_USD - refund)}.</dd>
        </div>
        <div>
          <dt>If we continue</dt>
          <dd>Week one is part of your first month. {RETAINER_TERMS}</dd>
        </div>
      </dl>
      <p className="dk-trial-agreement">
        Before you pay, we’ll agree where the code lives, what you keep if we stop and how the final invoice works if notice runs into another month.
      </p>
      {!onContact && (
        <div className="dk-actions">
          <Link replace href="/contact" className="dk-button">{HIRE_LABEL} <ArrowRight /></Link>
        </div>
      )}
    </div>
  );
}

/** Keep the current URL (including a topic filter) and give Back a single
 * step to dismiss the sheet. Real navigation replaces only that step. */
export function DetailProvider({ children }: { children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null);
  const opener = useRef<{ link: HTMLElement; url: string; top: number } | null>(null);
  const [active, setActive] = useState<Detail | null>(null);
  const outside = useRef(false);

  function show(detail: Detail, link: HTMLAnchorElement) {
    opener.current = { link, url: location.href, top: window.scrollY };
    rememberPosition();
    history.pushState({ dkDetail: detail }, "");
    history.scrollRestoration = "auto";
    setActive(detail);
    const source = attribution();
    if (detail.id === "trial") track("retainer_viewed", { source });
    else track("decision_opened", { item: detail.id, source });
  }
  function dismiss() {
    if (history.state?.dkDetail) history.back();
    else setActive(null);
  }

  useEffect(() => {
    const sync = () => setActive(history.state?.dkDetail ?? null);
    // A reload keeps the history entry. Restore the sheet so Back still makes sense.
    if (history.state?.dkDetail) sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useLayoutEffect(() => {
    const dialog = modal.current;
    if (!dialog) return;
    if (active) {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
      const previous = opener.current;
      if (!previous?.link.isConnected || location.href !== previous.url) return;
      history.scrollRestoration = "auto";
      previous.link.focus({ preventScroll: true });
      // On Back, the router may still refocus a fragment like #library even
      // though the visitor opened a card many screens farther down the page.
      if (!location.hash) return;
      const frame = requestAnimationFrame(() => {
        if (dialog.open || !previous.link.isConnected || location.href !== previous.url) return;
        if (document.activeElement?.id !== location.hash.slice(1)) return;
        window.scrollTo({ top: previous.top, behavior: "instant" });
        previous.link.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [active]);

  return (
    <DetailContext.Provider value={{ show, prepare: () => void loadDecision().catch(() => {}) }}>
      {children}
      <dialog
        ref={modal}
        className="dk-detail"
        data-kind={active?.id === "trial" ? "trial" : "decision"}
        aria-labelledby="detail-title"
        onCancel={(e) => {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          dismiss();
        }}
        onPointerDown={(e) => { outside.current = e.currentTarget === e.target; }}
        onClick={(e) => {
          if (outside.current && e.currentTarget === e.target) dismiss();
          outside.current = false;
        }}
      >
        {active && (
          <div className="dk-sheet">
            <div className="dk-sheet-tools">
              <button type="button" aria-label="Close" onClick={dismiss}>
                <X size={21} strokeWidth={2.35} aria-hidden="true" />
              </button>
            </div>
            {active.id === "trial" ? <Trial /> : (
              <Suspense fallback={<p id="detail-title" role="status">Loading decision…</p>}>
                <DecisionDetail key={active.id} detail={active} />
              </Suspense>
            )}
          </div>
        )}
      </dialog>
    </DetailContext.Provider>
  );
}
