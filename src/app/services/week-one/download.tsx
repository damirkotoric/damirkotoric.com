"use client";

import { useRef, useState } from "react";
import { Download } from "lucide-react";
import type { Result } from "./quoting";
import { useHydrated } from "@/hooks/use-hydrated";
import { track } from "@/lib/analytics";

type Props = { kind: "estimate" | "proposal" | "pack"; rows: Result[]; rate: number };

export function DownloadFile(props: Props) {
  // Unmount the pending link if any input changes while a document is being generated.
  return <DownloadAction key={JSON.stringify([props.rate, props.rows.map(r => [r.lead, r.quote, r.followedUp, r.note])])} {...props} />;
}

function DownloadAction({ kind, rows, rate }: Props) {
  const ready = useHydrated();
  const link = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState<"idle" | "busy" | "error">("idle");
  const batch = kind === "pack";
  const label = { estimate: "Estimate PDF", proposal: rows[0].quote ? "Final quote PDF" : "Estimate PDF", pack: "Download sales pack" }[kind];
  async function save() {
    if (status === "busy") return;
    setStatus("busy");
    try {
      const { proposal, salesPack } = await import("./paperwork");
      const file = batch ? await salesPack(rows, rate) : await proposal(rows[0], rate);
      if (!link.current) return;
      const url = URL.createObjectURL(file);
      link.current.href = url;
      link.current.download = batch ? "Tarn-sales-pack.zip" : (rows[0].quote ? "Tarn-Quote-" : "Tarn-") + rows[0].price.cabin.name + "-" + rows[0].lead.id + ".pdf";
      link.current.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setStatus("idle");
      track("demo_used", { item: "tarn_" + kind });
    } catch {
      setStatus("error");
    }
  }
  return (
    <div className="tn-download">
      <button type="button" disabled={!ready || status === "busy"} className={batch ? "tn-button" : "tn-inline"} onClick={save}>
        <Download />{status === "busy" ? "Preparing…" : label}
      </button>
      <a hidden ref={link} aria-hidden="true" />
      {status === "error" && <span role="alert">Couldn’t prepare the file. Please try again.</span>}
    </div>
  );
}
