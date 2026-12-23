"use client";

import { Plus, X } from "lucide-react";
import { useRef, type ReactNode } from "react";

export function ProjectScreens({ label, children }: { label: string; children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="dk-more-screens" type="button" aria-haspopup="dialog" onClick={() => {
        modal.current?.showModal();
        modal.current?.scrollTo(0, 0);
      }}>
        {label}
        <Plus aria-hidden="true" strokeWidth={2.5} />
      </button>
      <dialog
        className="dk-detail dk-project-screens"
        ref={modal}
        aria-label={label}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.querySelectorAll("video").forEach((video) => video.pause());
          }
        }}
      >
        <div className="dk-sheet">
          <div className="dk-sheet-tools">
            <button type="button" aria-label="Close" onClick={() => modal.current?.close()}>
              <X size={21} aria-hidden="true" />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
