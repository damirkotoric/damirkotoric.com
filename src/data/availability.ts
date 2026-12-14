/**
 * Whether I can take on a client right now. Edited by hand whenever a slot
 * opens or fills; the month shown next to it is what tells a reader it's current.
 */
export const AVAILABILITY = {
  /** The status line, as a label. */
  label: "One slot open",
  /** The same fact as a sentence, for running text. */
  sentence: "One slot is open.",
  asOf: "December 2026",
} as const;
