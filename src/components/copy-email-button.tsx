"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EMAIL } from "@/data/socials";
import { cn } from "@/lib/utils";

/** Copies the email address, and says so on the button for a couple of seconds. */
export function CopyEmailButton({
  className,
  variant = "outline",
}: {
  className?: string;
  variant?: "outline" | "ghost";
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      // No clipboard (an older browser, or permission denied): open the mail app instead.
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <Button size="lg" variant={variant} className={className} onClick={copy}>
      {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
      {/* Both labels share one cell, so the button keeps its width when it switches. */}
      <span className="grid" aria-live="polite">
        <span className={cn("col-start-1 row-start-1", copied && "invisible")}>Copy email</span>
        <span className={cn("col-start-1 row-start-1", !copied && "invisible")}>Email copied</span>
      </span>
    </Button>
  );
}
