"use client";
import { Heading } from "@/components/practice/heading";
import { useState } from "react";
import { isPreview } from "@/lib/preview";
import { ArrowRight } from "lucide-react";

export function NewsletterSection() {
  const [state, set] = useState<"editing" | "loading" | "sent" | "error" | "pending">("editing");
  return (
    <section className="dk-mist">
      <div className="dk-wrap dk-section-tight dk-subscribe">
        <div>
          <Heading as="h2">New posts by email.</Heading>
          <p>I’ll write when I have something new to share.</p>
        </div>
        {isPreview ? (
          <p>Subscriptions are off in this private preview.</p>
        ) : state === "sent" ? (
          <p role="status">Thanks for subscribing.</p>
        ) : state === "pending" ? (
          <p role="status">Your signup needs a manual check. I’ll review it before adding you.</p>
        ) : (
          <form
            method="post"
            action="/api/newsletter"
            onSubmit={async (e) => {
              e.preventDefault();
              if (state === "loading") return;
              const email = new FormData(e.currentTarget).get("email");
              set("loading");
              try {
                const result = await fetch("/api/newsletter", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email }),
                });
                const body = await result.json();
                set(
                  result.ok && body.success
                    ? "sent"
                    : result.status === 202 && body.pending
                      ? "pending"
                      : "error",
                );
              } catch {
                set("error");
              }
            }}
          >
            <div>
              <input
                aria-label="Email to subscribe"
                name="email"
                type="email"
                required
                maxLength={254}
                placeholder="you@company.com"
                autoComplete="email"
              />
              <button className="dk-button" type="submit" disabled={state === "loading"}>
                {state === "loading" ? "Subscribing…" : "Subscribe"} <ArrowRight />
              </button>
            </div>
            {state === "error" && <p role="alert">I couldn’t confirm your subscription. Please try again.</p>}
          </form>
        )}
      </div>
    </section>
  );
}
