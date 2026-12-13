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
  /** The small print. Each note sits under a step; a lone note sits under the last one. */
  notes: readonly ReactNode[];
};

/** How a project runs: numbered steps, each with its price, and the small print under them. */
export function ProcessSteps({ steps, notes }: ProcessStepsProps) {
  return (
    <>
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
          </li>
        ))}
      </ol>
      <div className={cn("mt-12 grid grid-cols-1 gap-4 text-muted-foreground", halves)}>
        {notes.map((note, index) => (
          <p
            key={index}
            className={cn("max-w-[520px] leading-relaxed text-pretty", notes.length === 1 && "lg:col-start-2")}
          >
            {note}
          </p>
        ))}
      </div>
    </>
  );
}
