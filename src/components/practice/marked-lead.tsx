// Keep the original text available for metadata, search and link previews.
export function MarkedLead({ text, phrase }: { text: string; phrase?: string }) {
  if (!phrase) return text;
  const start = text.indexOf(phrase);
  if (start < 0) return text;
  return (
    <>
      {text.slice(0, start)}
      <strong className="dk-brush" data-wrap={phrase.length > 36 || undefined}>{phrase}</strong>
      {text.slice(start + phrase.length)}
    </>
  );
}
