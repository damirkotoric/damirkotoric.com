"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

type Status = "idle" | "loading" | "success" | "error";

const SUCCESS_MESSAGE = "You're on the list. We'll email you once, at launch.";
const FALLBACK_ERROR = "Something went wrong. Please try again.";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setError("");

    try {
      const response = await fetch("/api/kaboom-waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      if (response.ok) {
        setStatus("success");
        return;
      }
      const data: unknown = await response.json().catch(() => null);
      const message =
        data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : FALLBACK_ERROR;
      setError(message);
      setStatus("error");
    } catch {
      setError(FALLBACK_ERROR);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p role="status" className="text-lg font-semibold text-foreground">
        {SUCCESS_MESSAGE}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="kaboom-email" className="sr-only">
          Email address
        </label>
        <input
          id="kaboom-email"
          type="email"
          name="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? "kaboom-email-error" : undefined}
          className="h-12 w-full min-w-0 rounded-md sm:flex-1 border border-input bg-background/60 px-4 text-base outline-none transition-colors placeholder:text-muted-foreground/60 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
        />
        {/* Honeypot: off screen and out of the tab order, so only bots fill it. */}
        <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
          <label htmlFor="kaboom-website">Website</label>
          <input
            id="kaboom-website"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>
        <Button type="submit" size="lg" disabled={status === "loading"}>
          {status === "loading" ? "Adding you…" : "Notify me"}
        </Button>
      </div>
      {status === "error" && (
        <p id="kaboom-email-error" role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
