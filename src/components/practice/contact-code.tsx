"use client";

import Image from "next/image";
import { useRef } from "react";
import { QrCode, X } from "lucide-react";
import { FULL_NAME, SITE_URL, ROLE } from "@/data/socials";
import { isPreview } from "@/lib/preview";

export function ContactCode() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="dk-scan">
      <button
        className="dk-text-link"
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <QrCode size={18} aria-hidden="true" /> Show QR code
      </button>
      <dialog
        ref={dialog}
        aria-label="Scan to open Damir’s contact card"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="dk-scan-inner">
          <button
            type="button"
            className="dk-scan-x"
            aria-label="Close QR code"
            onClick={() => dialog.current?.close()}
          >
            <X size={19} />
          </button>
          <h2>{FULL_NAME}</h2>
          <p>{ROLE}</p>
          <Image
            unoptimized
            width={888}
            height={888}
            src="/images/studio/contact-code.svg"
            alt="QR code for damirkotoric.com/links"
          />
          <a href={SITE_URL + "/links"} target="_blank" rel="noopener noreferrer">
            damirkotoric.com/links
          </a>
          {isPreview && <small>This opens the current public page.</small>}
        </div>
      </dialog>
    </div>
  );
}
