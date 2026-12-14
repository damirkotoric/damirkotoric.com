type SourceNoteProps = {
  sources: readonly { label: string; href: string }[];
  /** How the figures were worked out; follows the sources. */
  note: string;
};

/** The small print under a figure: where its numbers come from and how they were worked out. */
export function SourceNote({ sources, note }: SourceNoteProps) {
  return (
    <>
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
    </>
  );
}
