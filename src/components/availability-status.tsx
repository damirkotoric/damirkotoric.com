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
    <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      <span className="inline-flex items-center gap-2 font-semibold text-foreground">
        <span aria-hidden="true" className="size-2 rounded-full bg-lighthouse-pass" />
        {AVAILABILITY.label}
      </span>
      <span>as of {hydrated ? monthLabel(new Date()) : builtIn}</span>
    </p>
  );
}
