import { inject, track as vercelTrack, type BeforeSend } from "@vercel/analytics";
import { sources } from "@/data/referrals";
import { isPreview } from "./preview";

// No contact text, names, email addresses or raw query strings in events.
type AnalyticsEvent =
  | "brief_started"
  | "form_submitted"
  | "brief_failed"
  | "email_copied"
  | "case_opened"
  | "decision_opened"
  | "demo_used"
  | "reel_played"
  | "film_played"
  | "film_finished"
  | "film_link_copied"
  | "overview_requested"
  | "retainer_viewed";
type SafeFields = { item?: string; source?: string; service?: string; budget?: string };

const tags: Record<string, readonly string[]> = {
  utm_source: sources,
  utm_medium: ["social", "profile", "email", "referral", "pdf", "document", "video"],
  utm_campaign: [
    "remote_practice",
    "checkout_test",
    "warm_intro",
    "country_comparison",
    "deal_workflow",
    "undo",
    "maker_credit",
    "featured_work",
    "review_evidence",
    "design_decisions",
    "project_overview",
    "studio_reel",
    "pay_test",
    "first_week",
  ],
};

// Exclude unknown paths (including error pages), fragments, and arbitrary query
// text. The canonical link comes from the server's metadata for this page.
const beforeSend: BeforeSend = (event) => {
  try {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const url = new URL(event.url, location.origin);
    if (!canonical || url.origin !== location.origin || url.pathname !== new URL(canonical.href).pathname)
      return null;
    const clean = new URL(location.origin + url.pathname);
    for (const [key, choices] of Object.entries(tags)) {
      const value = url.searchParams.get(key)?.toLowerCase();
      if (value && choices.includes(value)) clean.searchParams.set(key, value);
    }
    return { ...event, url: clean.href };
  } catch {
    return null;
  }
};

let started = false;
// A child can mount before the root layout's effect, especially on a direct
// visit. Install Vercel's queue synchronously before the first event.
export function startAnalytics() {
  if (isPreview || typeof window === "undefined" || started) return;
  try {
    inject({ framework: "react", beforeSend });
    started = true;
  } catch {
    // Analytics is optional. Browsing the site must work without it.
  }
}

export function track(event: AnalyticsEvent, properties: SafeFields = {}) {
  if (typeof window === "undefined" || isPreview) return;
  try {
    startAnalytics();
    if (started) vercelTrack(event, properties);
  } catch {
    /* A blocked analytics script must never block contact. */
  }
}
