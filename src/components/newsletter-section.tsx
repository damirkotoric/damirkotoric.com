"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EMAIL_REGEX } from "@/lib/email";

type Status = "idle" | "loading" | "success" | "error";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!EMAIL_REGEX.test(email.trim())) {
      setStatus("error");
      setError("That email doesn't look right.");
      return;
    }

    setStatus("loading");
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);

    if (res?.ok) {
      setStatus("success");
      return;
    }
    const data = await res?.json().catch(() => null);
    setStatus("error");
    setError(data?.error ?? "Something went wrong. Please try again.");
  }

  return (
    <section className="relative bg-muted px-6 py-24 lg:py-32 lg:px-16 2xl:px-40 3xl:px-80">
      <div className="mx-auto max-w-xl text-center">
        <h2 className="mb-3 text-3xl font-bold leading-[1.1] sm:text-4xl tracking-tight">
          Get the next post
        </h2>
        <p className="mb-8 text-lg text-muted-foreground">
          New posts by email. Nothing else.
        </p>

        {status === "success" ? (
          <p className="text-lg font-medium">
            You&apos;re in. The next one lands in your inbox.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
            noValidate
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              placeholder="you@company.com"
              autoComplete="email"
              className="h-12 w-full flex-1 rounded-md border border-muted-foreground/50 bg-background px-4 text-base outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary"
            />
            <Button size="lg" type="submit" disabled={status === "loading"}>
              {status === "loading" ? "Subscribing…" : "Subscribe"}
            </Button>
          </form>
        )}

        {status === "error" && (
          <p className="mt-3 text-sm text-destructive">{error}</p>
        )}
      </div>
    </section>
  );
}
