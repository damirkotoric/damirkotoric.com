"use client";

import { useHydrated } from "@/hooks/use-hydrated";
import { AVAILABILITY, monthLabel } from "@/data/availability";
import { cn } from "@/lib/utils";

/**
 * Whether I can take on a client, stamped with the current month. The status
 * is edited by hand when it changes; the month follows the visitor's calendar,
 * so the line always reads as the state of things now.
 */
export function AvailabilityStatus({
  builtIn,
  className,
}: {
  /** The month the page was built in, shown until the browser takes over. */
  builtIn: string;
  className?: string;
}) {
  const hydrated = useHydrated();

  return (
    <p className={cn("flex items-baseline gap-2", className)}>
      <span aria-hidden="true" className="size-2 shrink-0 self-center rounded-full bg-lighthouse-pass" />
      {/* One sentence, with ordinary word spacing. */}
      <span>
        <span className="font-semibold text-foreground">{AVAILABILITY.label}</span> as of{" "}
        {hydrated ? monthLabel(new Date()) : builtIn}
      </span>
    </p>
  );
}
