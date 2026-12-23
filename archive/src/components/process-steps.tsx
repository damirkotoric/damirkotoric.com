import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { halves } from "@/lib/layout";

type ProcessStep = {
  name: string;
  price: string;
  duration: string;
  body: string;
};

type ProcessStepsProps = {
  /** Two steps, shown side by side on large screens. */
  steps: readonly ProcessStep[];
  /** The small print. Each note sits under its step's text; a lone note under the last step's. */
  notes: readonly ReactNode[];
};

/** How a project runs: numbered steps, each with its price, and the small print under them. */
export function ProcessSteps({ steps, notes }: ProcessStepsProps) {
  const noteFor = (index: number) =>
    notes.length === 1 ? (index === steps.length - 1 ? notes[0] : null) : notes[index];
  return (
    <ol className={cn("grid grid-cols-1 gap-12", halves)}>
      {steps.map((step, index) => (
        <li key={step.name} className="border-t-2 border-foreground pt-6">
          <div className="mb-4 flex items-baseline justify-between gap-6">
            <h3 className="text-2xl font-bold tracking-tight lg:text-3xl">
              <span className="mr-3 text-muted-foreground">{index + 1}</span>
              {step.name}
            </h3>
            <span className="shrink-0 text-2xl font-bold tracking-tight lg:text-3xl">{step.price}</span>
          </div>
          <p className="mb-3 text-sm font-semibold text-muted-foreground">{step.duration}</p>
          <p className="max-w-[520px] leading-relaxed text-pretty">{step.body}</p>
          {noteFor(index) && (
            <p className="mt-4 max-w-[520px] leading-relaxed text-pretty text-muted-foreground">{noteFor(index)}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
