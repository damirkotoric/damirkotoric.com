"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { sources } from "@/data/referrals";
import { isPreview } from "@/lib/preview";
import { startAnalytics, track } from "@/lib/analytics";

export function SiteAnalytics() {
  useEffect(startAnalytics, []);
  return null;
}

const store = "dk-source";
function recognise(value: string | null) {
  return sources.find((s) => s === value?.toLowerCase());
}
/** Keep only a named source, never raw referral URLs or form fields. */
export function attribution() {
  try {
    const tag = recognise(new URLSearchParams(location.search).get("utm_source"));
    if (tag) return tag;
    const first = recognise(sessionStorage.getItem(store));
    if (first) return first;
    const host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
    if (!host || host === location.hostname) return "direct";
    const known: Record<string, (typeof sources)[number]> = {
      "linkedin.com": "linkedin",
      "lnkd.in": "linkedin",
      "google.com": "google",
      "bing.com": "bing",
      "chatgpt.com": "chatgpt",
      "toptal.com": "toptal",
      "indiehackers.com": "indiehackers",
      "github.com": "github",
      "t.co": "x",
      "x.com": "x",
      "dribbble.com": "dribbble",
      "producthunt.com": "producthunt",
      "getbeamy.app": "beamy",
      "donotstay.app": "donotstay",
      "rankdat-io.vercel.app": "rankdat",
      "rankdat.org": "rankdat",
      "stylespin.vercel.app": "stylespin",
    };
    return known[host] || "other";
  } catch {
    return "direct";
  }
}

// Only send IDs from the project's data. A missing URL may contain private text.
export type EntryEvent = { type: "case_opened" | "decision_opened"; item: string };
export function Visit({ entry }: { entry?: EntryEvent }) {
  const event = entry?.type;
  const item = entry?.item;
  const path = usePathname();
  useEffect(() => {
    if (isPreview) return;
    const source = attribution();
    try {
      sessionStorage.setItem(store, source);
    } catch {}
    if (event && item) track(event, { source, item });
    const price = document.getElementById("pricing");
    if (!price || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          track("retainer_viewed", { source });
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(price);
    return () => observer.disconnect();
  }, [path, event, item]);
  return null;
}
