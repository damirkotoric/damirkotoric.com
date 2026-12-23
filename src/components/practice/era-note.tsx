import { eraNotes, type EraKey } from "@/data/era-notes";

export function EraNote({ id }: { id: EraKey }) {
  const { when, text } = eraNotes[id];
  return (
    <aside className="dk-era" aria-label={when}>
      <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" stroke="#141415" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path fill="var(--gold)" stroke="none" d="M4 44C2 23 17 10 38 8c22-2 38 14 38 32 0 22-15 34-36 35C20 76 6 64 4 44Z" />
        <g transform="rotate(-12 40 40)">
          <path d="m24 58-6 9 10-6m25-3 6 9-10-6M37 21v-6m-4 0h9" />
          <path fill="white" d="M14 41C13 29 24 19 37 19c15-1 26 9 26 22 0 14-10 24-25 24-13 0-24-10-24-24Z" />
          <path strokeWidth="1.4" d="M19 41c0-11 8-18 19-18 12 0 20 7 20 18S50 61 39 61c-11 0-20-9-20-20Z" />
          <path d="M38 26v2m0 27v3M22 41h2m28 0h3M38 32v10l10 4" />
          <path fill="white" d="M11 28C6 17 18 8 27 15L11 28Zm40-13c8-8 22 2 16 13L51 15Z" />
          <path strokeWidth="1.5" d="m13 20 3-3m-3 6 8-7m40 1-3 2m6 0-3 2m4 1-2 1M30 61l-4-4m9 6-4-4" />
        </g>
        <path stroke="var(--ink)" d="m58 8 3-6m3 10 8-6m-4 12 7-2" />
      </svg>
      <div>
        <strong>{when}</strong>
        <p>{text}</p>
      </div>
    </aside>
  );
}
