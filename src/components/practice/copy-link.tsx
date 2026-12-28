"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyLink({
  path,
  className = "dk-text-link",
  label = "Link to this example",
  onCopy,
}: {
  path: string;
  className?: string;
  label?: string;
  onCopy?: () => void;
}) {
  const [result, setResult] = useState<"done" | "manual" | "">("");
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(""), result === "done" ? 2500 : 21000);
    return () => clearTimeout(timer);
  }, [result]);
  if (result === "manual") {
    return (
      <input
        className="dk-copy-url"
        aria-label={label}
        value={new URL(path, location.origin).href}
        readOnly
        onFocus={(e) => e.currentTarget.select()}
      />
    );
  }
  return (
    <button
      className={className}
      type="button"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(new URL(path, location.origin).href);
        } catch {
          setResult("manual");
          return;
        }
        setResult("done");
        onCopy?.();
      }}
    >
      {result === "done" ? <Check size={17} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      {result === "done" ? "Copied" : "Copy link"}
    </button>
  );
}
