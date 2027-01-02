"use client";

import { useRef } from "react";
import { Download, FileText, Maximize2, X } from "lucide-react";

export function Handover({ text, file }: { text: string; file: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [heading, meta, decision, rule, ...body] = text.trim().split(/\n\s*\n/);
  const [project, title] = heading.split("\n");
  const [author, date, disclosure] = meta.split("\n");

  return (
    <>
      <a className="dk-delivery-file" href={file} aria-haspopup="dialog" aria-label={"Preview " + title}
        onClick={(event) => {
          if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || !dialog.current?.showModal) return;
          event.preventDefault();
          dialog.current.showModal();
          dialog.current.scrollTop = 0;
        }}>
        <span className="dk-document-label">
          <FileText aria-hidden="true" />
          <span><strong>{title}</strong><small>Text document</small></span>
          <Maximize2 size={18} aria-hidden="true" />
        </span>
        <span className="dk-document-excerpt" aria-hidden="true">
          <strong>{project}</strong>
          {rule}
        </span>
      </a>
      <dialog ref={dialog} aria-labelledby="checklist-title" className="dk-detail dk-checklist"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="dk-document-bar">
          <FileText size={21} aria-hidden="true" />{project}
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close document">
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        <article>
          <h2 id="checklist-title">{title}</h2>
          <p className="dk-doc-meta">{author}<br />{date}<br />{disclosure}</p>
          {[decision, rule, ...body].map((block) => {
            if (block.startsWith("[ ] ")) {
              const [name, ...description] = block.slice(4).split("\n");
              return (
                <label key={name}>
                  <input type="checkbox" />
                  <span><strong>{name}</strong>{description.join(" ")}</span>
                </label>
              );
            }
            if (block === block.toUpperCase()) {
              return <h3 key={block}>{block[0] + block.slice(1).toLowerCase()}</h3>;
            }
            if (block.startsWith("Next decision")) {
              const [heading, question] = block.split("\n");
              return <div key={heading}><h3>{heading}</h3><p>{question}</p></div>;
            }
            return <p key={block}>{block}</p>;
          })}
          <a href={file} download="Low-Tide-release-checklist.txt" className="dk-text-link">
            <Download size={18} aria-hidden="true" /> Download a blank copy (.txt)
          </a>
        </article>
      </dialog>
    </>
  );
}
