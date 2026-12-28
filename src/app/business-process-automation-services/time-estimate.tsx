"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "@/components/route-link";
import { WorkflowScene } from "./workflow-scene";
import { ArrowDown, ChevronDown, CircleHelp, Plus, X } from "lucide-react";
import { AskInContext, EstimateContact } from "@/components/practice/assistant";
import { useAssistantInputs, type EstimateInputs as Inputs } from "@/components/practice/assistant-session";
import { reviewFigures } from "@/lib/assistant-visit";
import { BUILD_PRICE, MAINTENANCE_PRICE } from "@/data/offer";
import { automationReturn, MONTHS_IN_USE } from "@/lib/automation";
import { useHydrated } from "@/hooks/use-hydrated";
import { track } from "@/lib/analytics";
import {
  freight, dailyStaffing, dollars, formatHours,
  industryExamples, monthlySaving, number, workdays, workflows, type Workflow,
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

const fields = {
  volume: ["Monthly volume", 1_000_000],
  rate: ["Hourly cost (USD)", 10_000],
  before: ["Minutes now", 1_440],
  after: ["Minutes after", 1_440],
  reviewPercent: ["Deliveries to check (%)", 100],
} as const;

type Field = keyof typeof fields;

function defaults(item: Workflow): Inputs {
  return {
    volume: String(item.volume),
    rate: String(item.rate),
    before: String(item.before),
    after: String(item.review?.minutes ?? item.after),
    reviewPercent: String(item.review?.percent ?? 100),
  };
}

function invalidField(values: Inputs) {
  return (Object.keys(fields) as Field[]).find(key => {
    const value = Number(values[key]);
    return !values[key] || !Number.isFinite(value) || value < 0 || value > fields[key][1] ||
      (key === "volume" && !Number.isInteger(value));
  });
}

function money(amount: number) {
  if (amount === 0) return "$0";
  if (Math.abs(amount) < 1) return amount < 0 ? "−<$1" : "<$1";
  return dollars.format(amount);
}

function averageMinutes(input: Inputs) {
  const percent = Number(input.reviewPercent);
  return percent === 100 ? Number(input.after) : Number(input.after) * percent / 100;
}

function MaintenanceHelp() {
  const id = useId();
  const help = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<"preview" | "pinned" | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const tip = help.current?.querySelector<HTMLElement>('[role="tooltip"]');
    const row = help.current?.parentElement;
    if (!tip || !row) return;
    const place = () => {
      const { top, bottom } = row.getBoundingClientRect();
      tip.toggleAttribute("data-below", top < tip.offsetHeight + 16 && innerHeight - bottom > top);
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!help.current?.contains(event.target as Node)) setOpen(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        // Leave the industry calculator open when dismissing its tooltip.
        event.preventDefault();
        setOpen(null);
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div
      className="dk-maintenance-help"
      ref={help}
      onPointerEnter={event => {
        if (event.pointerType === "mouse" && !open) setOpen("preview");
      }}
      onPointerLeave={() => {
        if (open === "preview" && !help.current?.matches(":has(:focus-visible)")) setOpen(null);
      }}
    >
      <button
        type="button"
        aria-label="What does maintenance cover?"
        aria-describedby={id}
        aria-expanded={!!open}
        onFocus={event => {
          if (event.currentTarget.matches(":focus-visible")) setOpen("preview");
        }}
        onBlur={() => setOpen(null)}
        onClick={() => setOpen(open === "pinned" ? null : "pinned")}
      >
        <CircleHelp size={20} aria-hidden="true" />
      </button>
      <div role="tooltip" id={id} hidden={!open}>
        Optional after launch. I spend up to two days a month monitoring your automation, fixing problems and answering questions. New features cost extra. Cancel anytime.
      </div>
    </div>
  );
}

function Calculator({ workflow }: { workflow?: Workflow }) {
  const ready = useHydrated();
  const { remember, estimates, setEstimates } = useAssistantInputs();
  const errorId = useId();
  const planId = useId();
  const [item, setItem] = useState(() => workflow ?? workflows.find(w => w.id === estimates.current) ?? freight);
  const [values, setValues] = useState(() => estimates.drafts[item.id]?.values ?? defaults(item));
  const [maintenance, setMaintenance] = useState(() => estimates.drafts[item.id]?.maintenance ?? false);
  const used = useRef(false);
  const volume = Number(values.volume);
  const rate = Number(values.rate);
  const before = Number(values.before);
  const after = averageMinutes(values);
  const minutes = before - after;
  const invalid = invalidField(values);

  function figures(input: Inputs, plan: boolean, example = item) {
    const original = defaults(example);
    return {
      volume: Number(input.volume), rate: Number(input.rate), maintenance: plan,
      minutes: Number(input.before) - averageMinutes(input),
      sample: (Object.keys(fields) as Field[]).every(key => Number(input[key]) === Number(original[key])),
      workflow: example.id,
    };
  }

  const { hours, value } = monthlySaving(volume, minutes, rate);
  const result = automationReturn(value, maintenance);
  const time = formatHours(Math.abs(hours));
  const cost = money(Math.abs(value));
  const plan = maintenance ? "the build with maintenance" : "the build on its own";
  const frequency = volume === 1 ? "once" : number.format(volume) + " times";
  const sample = figures(values, maintenance).sample;
  const context = sample
    ? "I’m looking at the " + item.task.toLowerCase() + " example. It assumes " + number.format(volume) + " " + item.unit + " a month."
    : "I’m looking into " + item.task.toLowerCase() + ". We handle this " + frequency + " a month.";
  const unit = item.review ? "delivery" : item.unit.replace(/s$/, "");
  const assumptions = "At $" + number.format(rate) + " an hour, going from " + number.format(before) + " to " +
    number.format(after) + " minutes per " + unit + " would ";
  const question = "Hi Damir, " + context + " " +
    (hours <= 0
      ? "It looks like automation wouldn’t save us any time. Is there a better place to start?"
      : assumptions + "save " + time.replace("<", "under ") + " a month (" + cost.replace("<", "under ") +
        " in staff time). Could you check whether " + plan + " makes sense for us?");

  function save(input: Inputs, plan: boolean, example = item) {
    const calculated = invalidField(input) ? undefined : figures(input, plan, example);
    remember(calculated);
    const summary = calculated && calculated.volume > 0 && calculated.rate > 0
      ? (calculated.sample ? "Example for " : "Estimate for ") + example.task.toLowerCase() + "\n" +
        number.format(calculated.volume) + " " + example.unit + " per month at $" + number.format(calculated.rate) +
        " USD/hour. From " + number.format(Number(input.before)) + " to " + number.format(averageMinutes(input)) +
        " minutes each on average, " + (plan ? "with" : "without") + " ongoing maintenance."
      : undefined;
    setEstimates(old => ({
      current: workflow ? old.current : example.id,
      drafts: { ...old.drafts, [example.id]: { values: input, maintenance: plan } },
      summary,
    }));
  }

  function recordUse(input: Inputs, plan: boolean) {
    save(input, plan);
    if (used.current) return;
    track("demo_used", { item: "workflow_" + item.id });
    used.current = true;
  }

  function label(key: Field) {
    if (key === "volume") return item.unit[0].toUpperCase() + item.unit.slice(1) + " per month";
    if (key === "after" && item.review) return "Minutes per check";
    return fields[key][0];
  }

  function field(key: Field) {
    return (
      <label>
        {label(key)}
        <input
          type="number"
          inputMode={key === "volume" ? "numeric" : "decimal"}
          min={0}
          max={fields[key][1]}
          step={key === "volume" ? 1 : "any"}
          value={values[key]}
          aria-invalid={invalid === key}
          aria-describedby={invalid === key ? errorId : undefined}
          onChange={event => {
            const next = { ...values, [key]: event.target.value };
            setValues(next);
            recordUse(next, maintenance);
          }}
        />
      </label>
    );
  }

  const staffing = item.review && dailyStaffing(volume, before, after, item.review.hoursPerPerson);
  const duration = result.months > 120 ? "Over 10 years" :
    result.roundedMonths === 1 ? "1 month" : number.format(result.roundedMonths) + " months";
  const savings = money(result.monthlySavings);
  const noReturn = !Number.isFinite(result.months);
  const noSaving = hours <= 0;
  const checkRate = number.format(Number(values.reviewPercent)) + "%";
  const invalidTime = invalid === "before" || invalid === "after" || invalid === "reviewPercent";
  const reason = !volume ? "Enter your monthly volume to estimate your savings."
    : noSaving && item.review ? "Checking " + checkRate + " of deliveries takes an average of " + number.format(after) + " min per delivery. Today it takes " + number.format(before) + " min."
    : noSaving ? "The task takes " + number.format(before) + " min now and " + number.format(after) + " min after automation. It needs to take less time to cover the build."
    : !rate ? "Enter an hourly cost to estimate the value of the time saved."
    : "The time saved is worth " + cost + " a month. It would all go towards the " + MAINTENANCE_PRICE + " monthly maintenance fee.";

  return (
    <div className="dk-calc">
      <div className="dk-calc-layout">
        <div className="dk-calc-inputs">
          <fieldset disabled={!ready}>
            <legend className="sr-only">Estimate the value of staff time</legend>
            {!workflow && (
              <label className="dk-calc-picker">
                Example workflow
                <select value={item.id} onChange={event => {
                  const next = workflows.find(w => w.id === event.target.value)!;
                  const inputs = estimates.drafts[next.id]?.values ?? defaults(next);
                  setItem(next);
                  setValues(inputs);
                  used.current = false;
                  save(inputs, maintenance, next);
                }}>
                  {workflows.map(w => <option key={w.id} value={w.id}>{w.task}</option>)}
                </select>
                <ChevronDown size={20} aria-hidden="true" />
              </label>
            )}
            {!workflow && <WorkflowScene key={item.id} id={item.id} />}
            {field("volume")}
            {field("rate")}
            <details className="dk-calc-time">
              <summary>
                Time per {unit}
                <span>{invalidTime ? "Check times" :
                  number.format(before) + " min → " + number.format(after) + " min"} <ChevronDown size={17} aria-hidden="true" /></span>
                {item.review && !invalidTime && (
                  <small>{checkRate} of deliveries need a {number.format(Number(values.after))}-minute check.</small>
                )}
              </summary>
              <div>
                {field("before")}
                {field("after")}
                {item.review && field("reviewPercent")}
              </div>
              <p>{item.review
                ? "Only flagged deliveries need a person. The time after automation is the average across all deliveries."
                : "Count everyone’s time, including checks. Enter 0 if the whole step goes away."}</p>
            </details>
          </fieldset>
          <div className="dk-calc-plan">
            <p>Build (assumes 1 month) <strong>{BUILD_PRICE}/month</strong></p>
            <div className="dk-maintenance">
              <label htmlFor={planId}>Include maintenance <strong>{MAINTENANCE_PRICE}/month</strong></label>
              <MaintenanceHelp />
              <input
                id={planId}
                type="checkbox"
                role="switch"
                checked={maintenance}
                disabled={!ready}
                onChange={event => {
                  setMaintenance(event.target.checked);
                  recordUse(values, event.target.checked);
                }}
              />
            </div>
          </div>
        </div>
        <div className="dk-payback">
          <div role="status" aria-atomic="true">
            {invalid ? (
              <p id={errorId}>{label(invalid)} needs {invalid === "volume" ? "a whole number" : "a number"} between 0 and {number.format(fields[invalid][1])}.</p>
            ) : (
              <>
                {noReturn ? (
                  <>
                    <p className="dk-calc-warning">{!volume || !rate ? "One more detail" : noSaving ? "No time saved" : "Maintenance uses up the savings"}</p>
                    <p>{reason}</p>
                  </>
                ) : (
                  <>
                    <p>{maintenance ? "Monthly savings after maintenance" : "Estimated monthly savings"}</p>
                    <p className="dk-calc-savings" data-long={savings.length > 10}>{savings}</p>
                  </>
                )}
                {!noSaving && (
                  <dl>
                    <div><dt>Time saved per month</dt><dd>{time}</dd></div>
                    {!noReturn && <div><dt>Payback after launch</dt><dd>{duration}</dd></div>}
                    {staffing && <div><dt>People needed</dt><dd>{number.format(staffing.peopleBefore)} → {number.format(staffing.peopleAfter)}</dd></div>}
                  </dl>
                )}
              </>
            )}
          </div>
          {!invalid && (
            <div className="dk-actions">
              <EstimateContact key={question} message={question} />
              <AskInContext prompt={reviewFigures} figures={figures(values, maintenance)} />
            </div>
          )}
        </div>
      </div>
      {!invalid && (
        <details className="dk-breakdown">
          <summary>How the first year adds up <Plus size={17} aria-hidden="true" /></summary>
          <p>Across your team, this work takes {formatHours(volume * before / 60)} a month now. {after === 0
            ? "This assumes the entire manual step goes away."
            : "After automation, you’d spend " + formatHours(volume * after / 60) + " a month on it, including any checks."}</p>
          {item.review && <p>At {number.format(Number(values.reviewPercent))}%, your team checks {number.format(volume / workdays * Number(values.reviewPercent) / 100)} deliveries per day at {values.after} minutes each. Staffing assumes {item.review.hoursPerPerson} hours per person per day and {workdays} working days per month, rounded up to whole people. The estimate counts only hours worked.</p>}
          <p>This estimate assumes one month of development and {MONTHS_IN_USE} months of use. Payback counts full months from launch. {result.summary}</p>
          <dl>
            <div><dt>{hours < 0 ? "Extra work" : "Time saved"} over {MONTHS_IN_USE} months</dt><dd>{money(result.yearValue)}</dd></div>
            <div><dt>Build for 1 month</dt><dd>−{BUILD_PRICE}</dd></div>
            <div><dt>Maintenance{maintenance && " for " + MONTHS_IN_USE + " months"}</dt><dd>{maintenance && "−"}{dollars.format(result.monthlyFee * MONTHS_IN_USE)}</dd></div>
            <div><dt>Year one after fees</dt><dd>{money(result.balance)}</dd></div>
          </dl>
          <p>To cover my fees in cash, you’d need {money(result.cashTarget)} a month in extra profit or avoided costs for {MONTHS_IN_USE} months. That could mean taking on more orders or paying less overtime.</p>
          <h3>What if the build takes longer?</h3>
          <p>Each extra month costs {BUILD_PRICE}. Here’s the remaining value of staff time after fees in year one.{maintenance && " Maintenance starts at launch."}</p>
          <dl className="dk-year-comparison" aria-label="First year after fees by time to build">
            {([2, 3] as const).map(months => {
              const scenario = automationReturn(value, maintenance, months);
              return (
                <div key={months}>
                  <dt>{months} months to build, {12 - months} months of use</dt>
                  <dd>{money(scenario.balance)}</dd>
                </div>
              );
            })}
          </dl>
        </details>
      )}
      <p className="dk-calc-footer">Savings reflect the value of staff time in USD, before software costs. Hours saved don’t always reduce payroll.</p>
      <noscript>Enable JavaScript to use your numbers.</noscript>
    </div>
  );
}

export function TimeEstimate() {
  return (
    <section id="estimate" className="dk-wrap dk-section dk-estimate" aria-labelledby="estimate-title">
      <h2 id="estimate-title">How much could you save?</h2>
      <Calculator />
      <nav className="dk-calc-next" aria-label="After your estimate">
        <Link href="#process" className="dk-text-link">How I test a freight order <ArrowDown /></Link>
        <Link href="#pricing" className="dk-text-link">Rates and trial terms <ArrowDown /></Link>
      </nav>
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
          {opened && <Calculator workflow={item} />}
        </div>
      </dialog>
    </>
  );
}
