"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleCheck, CircleMinus, Plus, RotateCcw, X } from "lucide-react";
import { AskInContext, EstimateContact } from "@/components/practice/assistant";
import { useAssistantInputs } from "@/components/practice/assistant-session";
import { reviewFigures } from "@/lib/assistant-visit";
import { BUILD_PRICE, MAINTENANCE_PRICE } from "@/data/offer";
import { automationReturn, MONTHS_IN_USE } from "@/lib/automation";
import { useHydrated } from "@/hooks/use-hydrated";
import { track } from "@/lib/analytics";
import {
  billing, freight, invoice, changes, dailyReports, dailyStaffing, dollars, formatHours,
  formatPeople, industryExamples, monthlySaving, number, workdays, type Workflow,
} from "@/data/workflows";

// Older links selected a slide. Preserve them as links straight to the story.
export function LegacyIndustryLink() {
  const ready = useHydrated();
  useEffect(() => {
    // The calculator above the cards takes its final height after hydration.
    if (!ready) return;
    const url = new URL(location.href);
    if (url.hash && url.hash !== "#example") return;
    const id = url.searchParams.get("industry");
    if (!id || !industryExamples.some((item) => item.id === id)) return;
    url.hash = id;
    url.searchParams.delete("industry");
    history.replaceState(history.state, "", url);
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, [ready]);
  return null;
}

const fields = [
  ["volume", "Monthly volume", 1_000_000],
  ["before", "Minutes now", 1_440],
  ["after", "Minutes after", 1_440],
  ["rate", "Hourly cost (USD)", 10_000],
] as const;

function money(amount: number) {
  if (amount === 0) return "$0";
  if (Math.abs(amount) < 1) return amount < 0 ? "−<$1" : "<$1";
  return dollars.format(amount);
}

type Inputs = Record<(typeof fields)[number][0], string> & { reviewPercent?: number };

function averageMinutes(input: Inputs) {
  const minutes = Number(input.after);
  return input.reviewPercent === undefined ? minutes : minutes * input.reviewPercent / 100;
}

function ReviewLoad({ values, hoursPerPerson, onChange }: {
  values: Inputs;
  hoursPerPerson: number;
  onChange: (values: Inputs) => void;
}) {
  const percent = values.reviewPercent;
  const volume = Number(values.volume);
  const staffing = dailyStaffing(volume, Number(values.before), averageMinutes(values), hoursPerPerson);
  const checks = volume / workdays * (percent ?? 100) / 100;
  const daily = (n: number) => n > 0 && n < .01 ? "<0.01" : number.format(n);
  return (
    <div className="dk-check-load">
      <label>
        <span>Deliveries to check <strong>{percent}%</strong></span>
        <input
          type="range" min={0} max={100} step={1} value={percent}
          aria-label="Percentage of deliveries to check" aria-valuetext={percent + "%"}
          onChange={event => onChange({ ...values, reviewPercent: event.target.valueAsNumber })}
        />
      </label>
      {!invalidField(values) && (
        <p aria-live="polite" aria-atomic="true">
          <strong>{formatPeople(staffing.peopleBefore)} before, {number.format(staffing.peopleAfter)} after</strong>
          {daily(checks)} {checks === 1 ? "check" : "checks"} a day, {daily(staffing.hoursAfter)} {staffing.hoursAfter === 1 ? "hour" : "hours"} of work
        </p>
      )}
    </div>
  );
}

const billingHint = "Dispatch sends delivery notes straight to billing. How many still need a person to check them? Allow six hours per person a day, 20 days a month.";

function fieldLabel([key, label]: (typeof fields)[number], item: Workflow) {
  if (key === "volume") return item.unit[0].toUpperCase() + item.unit.slice(1) + " per month";
  if (key === "after" && item.review) return "Minutes per check";
  return label;
}

function invalidField(values: Inputs) {
  return fields.find(([key, , max]) => {
    const value = Number(values[key]);
    return !values[key] || !Number.isFinite(value) || value < 0 || value > max ||
      (key === "volume" && !Number.isInteger(value));
  });
}

function Calculator({ item }: { item: Workflow }) {
  const ready = useHydrated();
  const { remember } = useAssistantInputs();
  const errorId = useId();
  const example: Inputs = {
    volume: String(item.volume),
    before: String(item.before),
    after: String(item.review?.minutes ?? item.after),
    reviewPercent: item.review?.percent,
    rate: String(item.rate),
  };
  const [values, setValues] = useState(example);
  const [maintenance, setMaintenance] = useState(false);
  const used = useRef(false);
  const volume = Number(values.volume);
  const rate = Number(values.rate);
  const minutes = Number(values.before) - averageMinutes(values);
  const invalid = invalidField(values);
  function figures(input: Inputs, plan: boolean) {
    return {
      volume: Number(input.volume), rate: Number(input.rate), maintenance: plan,
      minutes: Number(input.before) - averageMinutes(input),
      sample: input.reviewPercent === example.reviewPercent && fields.every(([key]) => input[key] === example[key]),
      workflow: item.id,
    };
  }
  const { hours, value } = monthlySaving(volume, Math.abs(minutes), rate);
  const before = formatHours(volume * Number(values.before) / 60);
  const after = formatHours(volume * averageMinutes(values) / 60);
  const loss = hours > 0 && minutes < 0;
  const cost = money(value);
  const time = formatHours(hours);
  const length = Math.max(cost.length, time.length);
  const result = automationReturn(loss ? -value : value, maintenance);
  const plan = maintenance ? "the build with maintenance" : "the build on its own";
  const frequency = volume === 1 ? "once" : number.format(volume) + " times";
  const sample = figures(values, maintenance).sample;
  const context = sample
    ? "I’m looking at the " + item.task.toLowerCase() + " example. It assumes " + number.format(volume) + " " + item.unit + " a month."
    : "I’m looking into " + item.task.toLowerCase() + ". We handle this " + frequency + " a month.";
  const question = "Hi Damir, " + context + " " +
    (loss || !hours
      ? "It looks like automation wouldn’t save us any time. Is there a better place to start?"
      : (sample ? "The example saves " : "We could save ") + time.replace("<", "under ") + " a month (" + cost.replace("<", "under ") +
        " in staff time). Could you check whether " + plan + " makes sense for us?");

  function recordUse(input: Inputs, plan: boolean) {
    remember(invalidField(input) ? undefined : figures(input, plan));
    if (used.current) return;
    track("demo_used", { item: "workflow_" + item.id });
    used.current = true;
  }

  function edit(next: Inputs) {
    setValues(next);
    recordUse(next, maintenance);
  }

  return (
    <div className="dk-calc" data-fit={invalid ? undefined : result.balance > 0 ? "above" : "below"}>
      <fieldset disabled={!ready}>
        <legend className="sr-only">Estimate the value of staff time</legend>
        {fields.map((field) => {
          const [key, , max] = field;
          return (
            <label key={key}>
              {fieldLabel(field, item)}
              <input
                type="number"
                inputMode={key === "volume" ? "numeric" : "decimal"}
                min={0}
                max={max}
                step={key === "volume" ? 1 : "any"}
                value={values[key]}
                aria-invalid={invalid?.[0] === key}
                aria-describedby={invalid?.[0] === key ? errorId : undefined}
                onChange={(event) => edit({ ...values, [key]: event.target.value })}
              />
            </label>
          );
        })}
      </fieldset>
      {item.review && <ReviewLoad values={values} hoursPerPerson={item.review.hoursPerPerson} onChange={edit} />}
      <output aria-live="polite" aria-atomic="true" className={length > 14 ? "dk-huge-sum" : length > 11 ? "dk-big-sum" : ""}>
        {invalid ? (
          <span id={errorId} className="dk-calc-warning">
            {fieldLabel(invalid, item)} needs {invalid[0] === "volume" ? "a whole number" : "a number"} between 0 and {number.format(invalid[2])}.
          </span>
        ) : (
          <>
            <span><strong>{time}</strong>{loss ? "extra work each month" : "saved each month"}</span>
            <span><strong>{cost}</strong>{loss ? "in extra staff time" : "in staff time each month"}</span>
          </>
        )}
      </output>
      <div className="dk-payback">
        <div className="dk-calc-plan">
          <p>One-time build <strong>{BUILD_PRICE}</strong></p>
          <label>
            <span>Include maintenance <strong>{MAINTENANCE_PRICE}/month</strong></span>
            <input
              type="checkbox"
              role="switch"
              checked={maintenance}
              disabled={!ready}
              onChange={(event) => {
                setMaintenance(event.target.checked);
                recordUse(values, event.target.checked);
              }}
            />
          </label>
        </div>
        {!invalid && (
          <div className="dk-calc-verdict">
            <div role="status" aria-atomic="true">
              <p>
                {result.balance > 0 ? <CircleCheck aria-hidden="true" /> : <CircleMinus aria-hidden="true" />}
                {result.payback}
              </p>
              <p>{result.summary}</p>
            </div>
            <EstimateContact key={question} message={question} />
          </div>
        )}
      </div>
      {!invalid && (
        <div className="dk-calc-questions">
          <AskInContext prompt={reviewFigures} figures={figures(values, maintenance)} />
          <details className="dk-breakdown">
            <summary>How the first year adds up <Plus size={17} aria-hidden="true" /></summary>
            <p>Across your team, this work takes {before} a month now. {averageMinutes(values) === 0
              ? "This assumes the entire manual step goes away. If a few cases still need attention, include that time in the average."
              : "After automation, you’d spend " + after + " a month on it, including any checks."}</p>
            {item.review && <p>Staffing assumes {item.review.hoursPerPerson} hours per person on an average day, rounded up to whole people. I’d check peak volumes and cover for absences before changing shifts. The dollar estimate counts only the hours saved.</p>}
            <p>Allow one month to build and {MONTHS_IN_USE} months of use. My fees total {dollars.format(result.yearCost)} for that year. Payback counts full months from launch, using your unrounded figures.</p>
            <dl>
              <div><dt>{loss ? "Extra work" : "Time saved"} over {MONTHS_IN_USE} months</dt><dd>{money(result.yearValue)}</dd></div>
              <div><dt>One-time build</dt><dd>−{BUILD_PRICE}</dd></div>
              <div><dt>Maintenance{maintenance && " for " + MONTHS_IN_USE + " months"}</dt><dd>{maintenance && "−"}{dollars.format(result.monthlyFee * MONTHS_IN_USE)}</dd></div>
              <div><dt>Year one after fees</dt><dd>{money(result.balance)}</dd></div>
            </dl>
            <p>To cover my fees in cash, you’d need {money(result.cashTarget)} a month in extra profit or avoided costs for {MONTHS_IN_USE} months. That could mean taking on more orders or paying less overtime.</p>
          </details>
        </div>
      )}
      <div className="dk-calc-footer">
        <p>Estimates are in USD before software costs. Hours saved don’t always reduce payroll.</p>
        {ready ? (
          <button type="button" onClick={() => { setValues(example); setMaintenance(false); remember(); }}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        ) : <noscript>Enable JavaScript to use your numbers.</noscript>}
      </div>
    </div>
  );
}

export function TimeEstimate() {
  const ready = useHydrated();
  const { remember } = useAssistantInputs();
  const [item, setItem] = useState(freight);
  return (
    <section id="estimate" className="dk-wrap dk-section dk-estimate" aria-labelledby="estimate-title">
      <h2 id="estimate-title">When will it pay off?</h2>
      <p>{item.review ? billingHint : item === dailyReports
        ? "Four team leads each spend 30 minutes on a daily report. A live view of the tickets replaces all four reports."
        : "Try your own numbers. Count everyone’s time per case, including exceptions. Enter 0 under “Minutes after” if the task disappears."}</p>
      {ready && (
        <div className="dk-estimate-choices" role="group" aria-label="Example workflows">
          {[freight, invoice, changes, dailyReports, billing].map((example) => (
            <button type="button" key={example.id} aria-pressed={item.id === example.id} onClick={() => {
              if (example.id === item.id) return;
              setItem(example);
              remember({ workflow: example.id, sample: true, volume: example.volume,
                minutes: example.before - example.after, rate: example.rate, maintenance: false });
            }}>{example.review ? "Freight billing (10 to 1)" : example.task}</button>
          ))}
        </div>
      )}
      <Calculator key={item.id} item={item} />
    </section>
  );
}

export function EstimateButton({ item }: { item: Workflow }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const ready = useHydrated();
  const titleId = useId();

  if (!ready) return null;
  return (
    <>
      <button
        type="button"
        aria-label={"Adjust estimate for " + item.task.toLowerCase()}
        aria-haspopup="dialog"
        className="dk-scenario-adjust"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
      >
        <Plus aria-hidden="true" size={22} />
      </button>
      <dialog
        className="dk-calc-dialog"
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <button className="dk-calc-close" aria-label="Close calculator" onClick={() => dialog.current?.close()}><X size={20} /></button>
          <h3 id={titleId}>{item.task}</h3>
          <p>{item.review ? billingHint : item.after === 0
            ? "This example removes the whole manual step. If any cases need checking, enter the average time per case."
            : "Count everyone’s time on one case, including any checks after automation."}</p>
          {opened && <Calculator item={item} />}
        </div>
      </dialog>
    </>
  );
}
