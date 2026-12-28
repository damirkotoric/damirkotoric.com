"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Download, Maximize2, RotateCcw, X } from "lucide-react";
import { useCheckoutAction } from "./use-checkout-action";
import { useHydrated } from "@/hooks/use-hydrated";
import { Artwork } from "@/components/practice/artwork";

export function Timeline({ stages }: { stages: {id:string; name:string; date:string}[] }) {
  const [current, setCurrent] = useState(stages[0].id);
  useEffect(() => {
    const nodes = stages.map(({id}) => document.getElementById(id));
    let frame = 0;
    const read = () => {
      frame = 0;
      const threshold = window.innerHeight * .29;
      const visited = nodes.filter(el => el && el.getBoundingClientRect().top <= threshold);
      setCurrent(visited.at(-1)?.id ?? stages[0].id);
    };
    const update = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    return () => {
      window.removeEventListener("scroll",update);
      window.removeEventListener("resize",update);
      cancelAnimationFrame(frame);
    };
  }, [stages]);
  return (
    <nav className="dk-timeline-index" aria-label="Project timeline">
      {["Week one", "Week two"].map((week,i) => (
        <div key={week}>
          <h2>{week}</h2>
          {stages.slice(i*3,i*3+3).map(({id,name}) => (
            <a key={id} href={"#" + id} aria-current={current===id ? "location" : undefined}>{name}</a>
          ))}
        </div>
      ))}
    </nav>
  );
}

const audit = [
  {
    title: "Choosing a room",
    finding: "The room costs €225.50 for two nights. The guest knows the total, but can’t tell whether we’ll take it today or at the hotel.",
    question: "Should we show the payment schedule beside the rate, before the guest chooses a room?",
  },
  {
    title: "Entering the details",
    finding: "The button says “Pay now”. Some guests still expect a chance to review their booking after this tap. A click alone can’t tell us what they expect.",
    question: "Would an explicit review step help? I’d test that before we change every checkout.",
  },
  {
    title: "After payment",
    finding: "The confirmation tells us exactly how much was charged and to which card. A guest who wanted to check those details first has to ask support for help.",
    question: "Can we show that same information just before payment, including any balance we’ll collect later?",
  },
];

export function AuditBoard() {
  const ready = useHydrated();
  const [step, setStep] = useState(0);
  const [notes, setNotes] = useState(() => audit.map(() => ""));
  const modal = useRef<HTMLDialogElement>(null);
  const entry = audit[step];
  const file = "/media/week/checkout-audit.svg";
  const save = () => {
    const content = ["The Courtyard · Checkout audit", "Sample project by Damir Kotorić", ...audit.flatMap((item,i) => [
      "", (i+1) + ". " + item.title, item.finding, item.question, ...(notes[i].trim() ? ["", "My note",notes[i].trim()] : []),
    ])].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Checkout-audit-notes.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  return (
    <div className="dk-canvases">
      <a className="dk-audit-preview" href={file} onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !modal.current?.showModal) return;
        e.preventDefault();
        setStep(0);
        modal.current.showModal();
        modal.current.scrollTop = 0;
      }}>
        <Artwork src={file} width={1380} height={765} alt="Annotated checkout flow. The guest chooses a room, fills out booking details and pays before they see a confirmation." />
        <span><Maximize2 size={17} />{ready ? "Open audit board" : "View audit board"}</span>
      </a>
      <a className="dk-save-board" href={file} download="Checkout-audit.svg"><Download size={16} /> Download board</a>
      <dialog className="dk-canvas" ref={modal} aria-labelledby="dk-audit-title"
        onKeyDown={(e) => {
          if (e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey || e.altKey) return;
          if (e.key === "ArrowRight") setStep((s) => Math.min(audit.length-1,s+1));
          if (e.key === "ArrowLeft") setStep((s) => Math.max(0,s-1));
        }}>
        <div className="dk-canvas-top">
          <h3 id="dk-audit-title">Checkout audit</h3>
          <button aria-label="Close audit board" onClick={() => modal.current?.close()} type="button"><X size={22} /></button>
        </div>
        <div className="dk-canvas-display">
          <div className="dk-canvas-art">
            <div>
              <Artwork src={file} alt="" width={1380} height={765} loading="lazy"
              style={{ transform: "translateX(" + (-step * 100 / 3) + "%)" }} />
            </div>
          </div>
          <div className="dk-canvas-panel">
            <div className="dk-frame-nav">
              <button type="button" disabled={step===0} aria-label="Previous screen" onClick={() => setStep(step-1)}><ArrowLeft size={20} /></button>
              <span>Screen {step+1} of {audit.length}</span>
              <button type="button" disabled={step===audit.length-1} aria-label="Next screen" onClick={() => setStep(step+1)}><ArrowRight size={20} /></button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <h4>{entry.title}</h4>
              <p>{entry.finding}</p>
              <p>{entry.question}</p>
            </div>
            <label htmlFor="dk-audit-comment">Your note on this screen</label>
            <textarea id="dk-audit-comment" rows={3} maxLength={2000} aria-describedby="dk-private-comment" value={notes[step]}
              onChange={(e) => setNotes(notes.map((v,i) => i===step ? e.target.value : v))} />
            <small id="dk-private-comment">Notes stay on this page until you leave. Download a copy to keep them.</small>
            <button className="dk-text-link" type="button" onClick={save}><Download size={17} /> Download notes</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

type PaymentState = "ready" | "paying" | "failed" | "paid";
type Rate = "full" | "deposit";
const total = 22550;
const deposit = 4500;
const euro = (cents: number) => "€" + (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);
const amount = (rate: Rate) => euro(rate === "deposit" ? deposit : total);
const states: PaymentState[] = ["ready","paying","failed","paid"];

function paymentText(state: PaymentState, rate: Rate) {
  if (state==="paying") return "Processing payment…";
  if (state==="paid") return "Paid " + amount(rate);
  if (state==="failed") return "Try another card";
  return "Pay " + amount(rate) + " now";
}

function PaymentLabel({ rate, state }: { rate:Rate; state:PaymentState }) {
  return <>{state==="paid" && <Check size={20} />}{paymentText(state,rate)}</>;
}

function RatePicker({rate,onChange,disabled,scope}: {rate: Rate;onChange:(value: Rate) => void;disabled:boolean;scope:string}) {
  return (
    <div className="dk-week-switch" role="group" aria-label={scope+" rate"} data-second={rate==="deposit" || undefined}>
      {(["full","deposit"] as const).map((id) =>
        <button key={id} type="button" disabled={disabled} aria-pressed={rate===id} onClick={() => onChange(id)}>
          {id==="deposit" ? "Deposit" : "Pay in full"}
        </button>)}
    </div>
  );
}

export function ComponentLibrary() {
  const ready = useHydrated();
  const [rate, setRate] = useState<Rate>("full");
  const names = ["Ready to pay", "Waiting for the bank", "Card declined", "Confirmed"];
  return (
    <div className="dk-pay-spec">
      <RatePicker rate={rate} disabled={!ready} onChange={setRate} scope="Design system" />
      <dl aria-live="polite">
        {states.map((state,i) => (
          <div key={state}>
            <dt>{names[i]}</dt>
            <dd className="dk-pay-action" data-state={state}><PaymentLabel rate={rate} state={state} /></dd>
          </div>
        ))}
      </dl>
      <p>{rate==="full" ? "The full €225.50 is due today." : "€45 today, then €180.50 on 15 May."}</p>
    </div>
  );
}

type BuildState = "booking" | "change" | PaymentState;

export function TestBuild() {
  const ready = useHydrated();
  const [rate, setRate] = useState<Rate>("full");
  const [decline, setDecline] = useState(false);
  const [card, setCard] = useState("4444");
  const [state, setState] = useState<BuildState>("booking");
  const lock = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const pending = state === "paying";
  const complete = state === "paid";
  const choosing = state === "booking";
  const reason = state === "failed";
  const payment: PaymentState = state==="booking" || state==="change" ? "ready" : state;
  function action() {
    if (lock.current) return;
    if (complete) {
      setCard("4444");
      setState("booking");
    } else if (choosing) setState("ready");
    else if (reason) {
      setCard("8822");
      setState("change");
    } else {
      lock.current = true;
      setState("paying");
      timer.current = window.setTimeout(() => {
        lock.current = false;
        setState(decline && card==="4444" ? "failed" : "paid");
      }, 1100);
    }
  }
  const checkoutAction = useCheckoutAction(action);
  const heading = complete ? "Booking confirmed" : choosing ? "Your booking" : reason ? "Card declined" : "Review & pay";
  return (
    <div className="dk-build-wrap">
      <p className="dk-week-trial-safety">Test cards only. No booking or real charge.</p>
      <RatePicker rate={rate} disabled={!choosing || !ready} onChange={setRate} scope="Test build" />
      <label className="dk-decline">
        <input type="checkbox" checked={decline} onChange={e => setDecline(e.target.checked)} disabled={!choosing || !ready} />
        Decline first attempt
      </label>
      <div className="dk-build-window">
        <div aria-live="polite" aria-atomic="true">
          <div className="dk-build-heading">
            <h3>{heading}</h3>
            {complete && <CheckCircle2 size={27} color="#0c7355" />}
          </div>
          <div className="dk-week-stay">
            <Artwork width={79} height={79} src="/media/week/stay.webp" alt="" />
            <p><strong>The Courtyard</strong>Split, Croatia</p>
          </div>
          <dl>
            <div><dt>Stay</dt><dd>22–24 May</dd></div>
            <div><dt>Guests</dt><dd>2 adults</dd></div>
            <div><dt>Card</dt><dd>•••• {card}</dd></div>
            <div><dt>Total</dt><dd>{euro(total)}</dd></div>
            {rate==="deposit" && <div><dt>On 15 May</dt><dd>{euro(total-deposit)}</dd></div>}
            <div><dt>{complete ? "Paid today" : "Due today"}</dt><dd>{amount(rate)}</dd></div>
          </dl>
          {reason && <p className="dk-build-error">Your bank declined this card. No charge was made. Try the test card ending in 8822.</p>}
          {state==="change" && <p>Card changed. Check the details before you pay.</p>}
          {pending && <span className="sr-only">Waiting for the bank. Payment in progress.</span>}
        </div>
        <button type="button" className="dk-pay-action" data-state={complete || choosing ? "ready" : payment} {...checkoutAction} disabled={!ready || pending}>
          {complete ? <><RotateCcw size={17} /> Start over</> : choosing ? "Review booking" : <PaymentLabel state={payment} rate={rate} />}
        </button>
        {!complete && !pending && !choosing && (
          <button type="button" className="dk-build-edit" onClick={() => {setState("booking"); setCard("4444");}}>Edit booking</button>
        )}
      </div>
      <noscript>Turn on JavaScript to test this checkout. The handover includes every expected outcome.</noscript>
    </div>
  );
}
