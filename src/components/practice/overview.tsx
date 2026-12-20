"use client";

import { track } from "@/lib/analytics";
import { attribution } from "./track";
import { FileText } from "lucide-react";
import type { ServiceKey } from "@/data/services";
import { overviewFiles } from "@/data/overviews";

export function TeamOverview({ compact = false, service }: { compact?: boolean; service?: ServiceKey }) {
  const filename = overviewFiles[service ?? "general"];
  return (
    <a
      className={compact ? undefined : "dk-overview"}
      href={`/working-together/${filename}`}
      download={filename}
      onClick={() => track("overview_requested", { service: service ?? "general", source: attribution() })}
      aria-label={compact ? "Overview (PDF), download one page" : "Download the one-page overview for your team, PDF"}
    >
      {compact ? "Overview (PDF)" : (
        <>
          <FileText size={18} strokeWidth={1.85} aria-hidden="true" />
          <span>Overview for your team</span>
          <small>1 page · PDF</small>
        </>
      )}
    </a>
  );
}
