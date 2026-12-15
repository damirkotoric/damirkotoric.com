/**
 * Whether I can take on a client right now. Edited by hand whenever a slot
 * opens or fills. Wherever it's shown it carries the current month, so the
 * line reads as the state of things now.
 */
export const AVAILABILITY = {
  label: "Open for one new client",
} as const;

/** A date as "December 2026", the stamp shown beside the status. */
export const monthLabel = (date: Date) =>
  date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
