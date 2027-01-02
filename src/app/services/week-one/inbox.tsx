"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, ChevronRight, MailCheck, Phone, Play, Send,
} from "lucide-react";
import { useProject } from "./deliverables";
import { PriceLines } from "./builder";
import { DownloadFile } from "./download";
import { Exterior } from "./exterior";
import { emailBody, emailSubject, lastKm, money, recipient, status, type Action, type Result } from "./quoting";

const filters = ["All", "Proposals", "Follow-ups", "Duplicates", "Final quotes"];
const category = (row: Result) => row.quote === "sent" ? 4 : row.state === "ready" ? 1 : row.state === "duplicate" ? 3 : 2;
const count = (n: number, item: string) => n + " " + item + (n === 1 ? "" : "s");

function Letter({ row }: { row: Result }) {
  return (
    <div className="tn-letter">
      <small>To {recipient(row)}</small>
      <b>{emailSubject(row)}</b>
      <p>{emailBody(row)}</p>
      {row.alternative && (
        <a className="tn-inline tn-alternative" href={row.alternative.path} target="_blank" rel="noopener">
          See the revised design <ArrowUpRight />
        </a>
      )}
    </div>
  );
}

type CaseProps = { row: Result; onTask: (action: Action) => void };

function Proposal({ row, onTask, next }: CaseProps & { next?: () => void }) {
  const { act, rate } = useProject();
  const { lead, price, quote } = row;
  const sent = quote === "sent";
  return (
    <>
      <div className="tn-reason" tabIndex={-1} data-route="ready">
        <strong><Check /> {sent ? "Final quote sent" : quote ? "Buyer call complete" : "Rough estimate sent"}</strong>
        <p>{sent ? "The " + money(price.total!) + " quote and floor plan went to " + recipient(row) + " in this simulation."
          : quote ? "The buyer confirmed the design and truck access. Review the email and attached quote."
            : "The buyer has the floor plan and an itemised estimate. Call to confirm the design and truck access."}</p>
      </div>
      {!quote && (
        <button type="button" className="tn-button tn-primary" onClick={() => onTask("call")}>
          <Phone /> Simulate buyer call
        </button>
      )}
      {sent && next && <button type="button" className="tn-button tn-primary" onClick={next}>Next proposal <ArrowRight /></button>}
      {quote === "review" ? (
        <>
          <Letter row={row} />
          <label className="tn-note">
            Personal note (optional)
            <textarea rows={2} maxLength={280} placeholder="Add a note from the call…" value={row.note ?? ""}
              onChange={e => act(lead.id, "edit", e.target.value)} />
          </label>
        </>
      ) : (
        <details className="tn-inclusions">
          <summary>{sent ? "View sent quote" : "View automatic email"} <ArrowDown /></summary>
          <Letter row={row} />
        </details>
      )}
      <DownloadFile rows={[row]} kind="proposal" rate={rate} />
      {quote === "review" && (
        <div className="tn-approval">
          <button type="button" className="tn-inline" onClick={() => onTask("back")}>Back</button>
          <button type="button" className="tn-button" onClick={() => onTask("send")}>
            <Send /> Send final quote
          </button>
          <small>Simulation only. No email will leave this page.</small>
        </div>
      )}
    </>
  );
}

function FollowUp({ row, onTask }: CaseProps) {
  const { lead, state, task, reason, followedUp, alternative } = row;
  return (
    <>
      <div className="tn-reason" tabIndex={-1} data-route={state}>
        <strong>{task}</strong>
        <p>{reason}</p>
      </div>
      {row.reply && (
        <>
          <div className="tn-mail-heading" tabIndex={-1}>{followedUp ? <><MailCheck /> Follow-up sent</> : "Draft follow-up"}</div>
          <Letter row={row} />
          {!followedUp && (
            <button type="button" className="tn-button tn-primary" onClick={() => onTask("followUp")}>
              <Send /> Send follow-up
            </button>
          )}
        </>
      )}
      {state === "access" && lead.km <= lastKm && (
        <button type="button" className="tn-inline tn-verify" onClick={() => onTask("access")}>
          <Check /> Confirm clear access
        </button>
      )}
      {alternative && (
        <button type="button" className="tn-inline tn-verify" onClick={() => onTask("agree")}>
          <Check /> Buyer agreed to revised design
        </button>
      )}
    </>
  );
}

export function SalesInbox() {
  const { rate, processed, rows, run, active, select, act, ready } = useProject();
  const [filter, setFilter] = useState(0);
  const selected = rows[active];
  const { lead, price, state, owner } = selected;
  const subset = (group: number) => rows.filter(row => !group || category(row) === group);
  const selectedFilter = processed && category(selected) === filter ? filter : 0;
  const requests = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // The approval form can be much taller than the receipt that replaces it.
  function reveal(selector: string) {
    requestAnimationFrame(() => {
      const target = panel.current?.querySelector<HTMLElement>(selector);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  }
  function onTask(action: Action) {
    act(lead.id, action);
    reveal(action === "followUp" ? ".tn-mail-heading" : ".tn-reason");
  }
  function nextProposal() {
    groupBy(1);
    reveal("h3");
  }
  useEffect(() => {
    const list = requests.current;
    const item = list?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!list || !item || list.scrollHeight <= list.clientHeight) return;
    const y = item.offsetTop;
    if (y < list.scrollTop) list.scrollTop = y;
    else if (y + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = y + item.offsetHeight - list.clientHeight;
  }, [active, selectedFilter, processed]);
  function groupBy(group: number) {
    setFilter(group);
    select(rows.indexOf(subset(group)[0]));
  }
  const summary = [
    count(subset(1).length + subset(4).length, "estimate") + " sent",
    count(subset(2).length, "follow-up"),
    count(subset(3).length, "duplicate"),
  ].join(" · ");
  return (
    <section className="tn tn-inbox" aria-label="Tarn sales inbox">
      <div className="tn-toolbar">
        <h2>Sales inbox</h2>
        {processed ? <DownloadFile rows={rows} rate={rate} kind="pack" /> : (
          <button type="button" className="tn-button" disabled={!ready} onClick={() => { setFilter(0); run(); }}>
            <Play fill="currentColor" /> Process {rows.length} enquiries
          </button>
        )}
      </div>
      <div className="tn-inbox-status">
        <p role="status">{processed ? <><Check /> {summary}</> : "Your cabin and eight sample enquiries."}</p>
        <small>Simulation only. No real emails.</small>
      </div>
      {processed && (
        <div className="tn-filters" role="group" aria-label="Filter the inbox">
          {filters.map((f, index) => (
            <button type="button" key={f} aria-pressed={selectedFilter === index} disabled={!subset(index).length} onClick={() => groupBy(index)}>
              {f} <span>{subset(index).length}</span>
            </button>
          ))}
        </div>
      )}
      <div className="tn-desk">
        <div ref={requests} className="tn-requests" role="group" aria-label="Enquiries">
          {subset(selectedFilter).map(row => {
            const l = row.lead;
            return (
              <button type="button" key={l.id} aria-pressed={l.id === lead.id} disabled={!ready} onClick={() => select(rows.indexOf(row))}>
                <span><b>{l.name}</b><small>{l.town} · {row.price.cabin.name}</small></span>
                {processed && <span data-route={row.quote === "sent" ? "sent" : row.state}>{status(row)}</span>}
                <ChevronRight />
              </button>
            );
          })}
        </div>
        <div ref={panel} className="tn-case">
          <div className="tn-buyer">
            <div className="tn-case-heading">
              <span>{lead.id}{processed && "   /   " + owner}</span>
              <h3 tabIndex={-1}>{lead.name}</h3>
            </div>
            <Exterior design={lead} />
          </div>
          <dl className="tn-specs">
            <div><dt>Design</dt><dd>{price.cabin.name}</dd></div>
            <div><dt>Delivery</dt><dd>{lead.km} km</dd></div>
            <div><dt>Access</dt><dd>{lead.access === "clear" ? "Clear" : lead.access === "tight" ? "Tight" : "Unknown"}</dd></div>
            <div><dt>Budget</dt><dd>{money(lead.budget)}</dd></div>
          </dl>
          {processed && state !== "duplicate" && (
            <details key={lead.id} className="tn-inclusions tn-figures">
              <summary>
                {selected.quote ? "Final quote" : price.total === null ? "Before delivery" : "Estimate"}
                <b>{money(price.total ?? price.subtotal)}</b><ArrowDown />
              </summary>
              <PriceLines design={lead} rate={rate} final={!!selected.quote} />
            </details>
          )}
          <div role="status" className="sr-only">{lead.name}{processed ? ". " + status(selected) : ""}</div>
          {processed ? state === "ready"
            ? <Proposal key={lead.id} row={selected} onTask={onTask} next={subset(1).length ? nextProposal : undefined} />
            : <FollowUp key={lead.id} row={selected} onTask={onTask} />
            : (
              <div className="tn-inputs">
                <p>{lead.upgrades.length ? "Selected options" : "Standard specification"}</p>
                <ul>{price.lines.slice(1).map(l => <li key={l.label}>{l.label}</li>)}</ul>
                <p>Process the batch to send rough estimates, flag delivery and budget issues and remove duplicates. You sign off on each final quote.</p>
              </div>
            )}
          {!active && <a href="#planner" className="tn-inline tn-return">Edit your cabin <ArrowUp /></a>}
        </div>
      </div>
      {processed && <p className="tn-fine">The sales pack includes the emails, itemised PDFs and a spreadsheet showing who still needs a call.</p>}
    </section>
  );
}
