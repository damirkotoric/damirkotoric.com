import { Fragment } from "react";

type CostRow = {
  label: string;
  total: string;
  /** My own row: set apart from the others by a "versus" rule above it. */
  mine?: boolean;
  /** Widths are a share of the largest figure on the chart. */
  bars: { width: string; label: string; className: string }[];
};

type CostBarsProps = {
  rows: readonly CostRow[];
  sources: readonly { label: string; href: string }[];
  /** How the figures were worked out; closes the caption after the sources. */
  note: string;
  className?: string;
};

/** A cost comparison as horizontal bars: what the alternatives cost, then what I cost. */
export function CostBars({ rows, sources, note, className }: CostBarsProps) {
  return (
    <figure className={className}>
      <div className="flex flex-col gap-10">
        {rows.map((row) => (
          <Fragment key={row.label}>
            {row.mine && (
              <div className="flex items-center gap-4 text-sm font-semibold text-muted-foreground">
                <span className="h-px flex-1 border-t border-dashed border-muted-foreground" />
                versus
                <span className="h-px flex-1 border-t border-dashed border-muted-foreground" />
              </div>
            )}
          <div>
            <div className="mb-3 flex items-baseline justify-between gap-6">
              <span className="text-sm text-muted-foreground sm:text-base">{row.label}</span>
              <span className="shrink-0 text-xl font-bold tracking-tight sm:text-2xl">{row.total}</span>
            </div>
            <div className="flex h-14 gap-1 sm:h-16">
              {row.bars.map((bar) => (
                <div
                  key={bar.width + bar.label}
                  style={{ width: bar.width }}
                  className={`flex items-center overflow-hidden rounded-md px-3 text-xs font-semibold whitespace-nowrap sm:text-sm ${bar.className}`}
                >
                  <span className="hidden sm:inline">{bar.label}</span>
                </div>
              ))}
            </div>
            {/* On a phone the short bars are narrower than their labels, so the labels sit below as a key. */}
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground sm:hidden">
              {row.bars
                .filter((bar) => bar.label)
                .map((bar) => (
                  <li key={bar.label} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={`size-2.5 rounded-xs ${bar.className}`} />
                    {bar.label}
                  </li>
                ))}
            </ul>
          </div>
          </Fragment>
        ))}
      </div>
      <figcaption className="mt-8 max-w-[560px] text-xs leading-relaxed text-muted-foreground">
        Sources:{" "}
        {sources.map((source, index) => (
          <span key={source.href}>
            <a
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline transition-colors hover:text-foreground"
            >
              {source.label}
            </a>
            {index < sources.length - 1 ? "; " : ". "}
          </span>
        ))}
        {note}
      </figcaption>
    </figure>
  );
}
