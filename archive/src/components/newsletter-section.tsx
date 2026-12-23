import { Button } from "@/components/ui/button";

export function NewsletterSection() {
  return (
    <section className="relative bg-muted px-6 py-24 lg:py-32 lg:px-16 2xl:px-40 3xl:px-80">
      <div className="mx-auto max-w-xl text-center">
        <h2 className="mb-3 text-3xl font-bold leading-[1.1] sm:text-4xl tracking-tight">
          Get the next post
        </h2>
        <p className="mb-8 text-lg text-muted-foreground">
          New posts by email. Nothing else.
        </p>

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center" title="This archived form is closed">
          <input
            type="email"
            aria-label="Email"
            placeholder="you@company.com"
            disabled
            className="h-12 w-full flex-1 rounded-md border border-muted-foreground/50 bg-background px-4 text-base"
          />
          <Button size="lg" disabled>Subscribe</Button>
        </div>
      </div>
    </section>
  );
}
