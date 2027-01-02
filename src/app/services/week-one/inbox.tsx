"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, Check, ChevronRight, Play, RotateCcw } from "lucide-react";
import { useProject } from "./deliverables";
import { PriceLines } from "./builder";
import { DownloadFile } from "./download";
import { cabins, enquiry, money, processBatch, sample, states, type Result } from "./quoting";

const filters = ["All", "Proposals", "Follow-ups", "Duplicates"];
const category = (row: Result) => row.state === "ready" ? 1 : row.state === "duplicate" ? 3 : 2;

export function SalesInbox() {
  const { design, rate, processed, run, active, select, ready } = useProject();
  const [filter, setFilter] = useState(0);
  const [verified, setVerified] = useState(false);
  const leads = [
    enquiry(design),
    ...sample.map(row => verified && row.access === "unknown" ? { ...row, access: "clear" as const } : row),
  ];
  const rows = processBatch(leads, rate);
  const selected = rows[active];
  const { lead, state, reason, task, reply, owner, alternative } = selected;
  const subset = (group: number) => rows.filter(row => !group || category(row) === group);
  const selectedFilter = processed && category(selected) === filter ? filter : 0;
  const requests = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = requests.current;
    const item = list?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!list || !item || list.scrollHeight <= list.clientHeight) return;
    const y = item.offsetTop;
    if (y < list.scrollTop) list.scrollTop = y;
    else if (y + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = y + item.offsetHeight - list.clientHeight;
  }, [active, selectedFilter, processed]);
  const summary = subset(1).length + " proposals, " + subset(2).length + " follow-ups and " + subset(3).length + " duplicate.";
  const canVerify = active > 0 && sample[active - 1].access === "unknown";
  function groupBy(group: number) {
    setFilter(group);
    select(rows.indexOf(subset(group)[0]));
  }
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
      <p className="tn-inbox-status" role="status">
        {processed ? <><Check /> {summary}</> : "Your cabin and eight sample enquiries. Nothing is sent."}
      </p>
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
                <span><b>{l.name}</b><small>{l.town} · {cabins[l.model].name}</small></span>
                {processed && <span data-route={row.state}>{states[row.state]}</span>}
                <ChevronRight />
              </button>
            );
          })}
        </div>
        <div className="tn-case" aria-live="polite">
          <div className="tn-case-heading">
            <span>{lead.id}{processed && "   /   " + owner}</span>
            <h3>{lead.name}</h3>
          </div>
          <dl className="tn-specs">
            <div><dt>Design</dt><dd>{cabins[lead.model].name}</dd></div>
            <div><dt>Delivery</dt><dd>{lead.km} km</dd></div>
            <div><dt>Access</dt><dd>{lead.access === "clear" ? "Clear" : lead.access === "tight" ? "Tight" : "Unknown"}</dd></div>
            <div><dt>Budget</dt><dd>{money(lead.budget)}</dd></div>
          </dl>
          {processed ? (
            <>
              <div className="tn-reason" data-route={state}>
                <strong>{task}</strong>
                <p>{reason}</p>
              </div>
              {canVerify && <button type="button" className="tn-inline tn-verify" aria-pressed={verified} onClick={() => {
                setVerified(!verified);
                setFilter(0);
              }}>{verified ? <><RotateCcw /> Undo access check</> : <><Check /> Confirm clear access</>}</button>}
              {reply && <div className="tn-letter">
                <b>Draft reply</b>
                <p>{reply}</p>
                {alternative && (
                  <a className="tn-inline tn-alternative" href={alternative.path} target="_blank" rel="noopener">
                    See the revised design <ArrowUpRight />
                  </a>
                )}
              </div>}
              {state === "ready" && <DownloadFile key={lead.id} rows={[selected]} kind="proposal" rate={rate} />}
            </>
          ) : (
            <div className="tn-inputs">
              <p>{lead.upgrades.length ? "Selected options" : "Standard specification"}</p>
              <ul>{selected.price.lines.slice(1).map(l => <li key={l.label}>{l.label}</li>)}</ul>
              <p>Processing checks for repeat enquiries, prices each cabin and flags access or budget issues before creating a proposal.</p>
            </div>
          )}
          {processed && state !== "duplicate" && (
            <details className="tn-inclusions">
              <summary>Check the figures <ArrowDown /></summary>
              <PriceLines design={lead} rate={rate} />
            </details>
          )}
          {!active && <a href="#planner" className="tn-inline tn-return">Edit your cabin <ArrowUp /></a>}
        </div>
      </div>
      <p className="tn-fine">{processed ? "The ZIP contains individual PDF proposals, email drafts and a CSV for the sales team. Nothing is sent." : "These enquiries are fictional. Choose one to inspect the request."}</p>
    </section>
  );
}
