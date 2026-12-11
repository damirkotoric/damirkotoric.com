import Link from "next/link";
import { ThemeSwitcher } from "./theme-switcher";
import { socials } from "@/data/socials";

export function Footer() {
  return (
    <footer className="py-12 text-sm text-muted-foreground px-6 lg:px-16 2xl:px-40 3xl:px-80">
      <div>
        <div className="mb-4 flex flex-wrap gap-6">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <Link href="/portfolio" className="hover:text-foreground">
            Portfolio
          </Link>
          <Link href="/mvp-development" className="hover:text-foreground">
            MVP development
          </Link>
          <Link href="/ai-integration-services" className="hover:text-foreground">
            AI integration
          </Link>
          <Link href="/testimonials" className="hover:text-foreground">
            Testimonials
          </Link>
          <Link href="/blog" className="hover:text-foreground">
            Blog
          </Link>
        </div>
        <div className="flex items-center justify-between gap-6">
          {/* The socials sit with the copyright line, where the two of them
              stay together: on a narrow screen they drop below it as a pair. */}
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <div>&copy; {new Date().getFullYear()} Damir Kotorić</div>
            <div className="flex gap-6">
              {[
                { href: socials.linkedIn, label: "LinkedIn" },
                { href: socials.x, label: "X" },
              ].map(({ href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whitespace-nowrap hover:text-foreground"
                >
                  {label} ↗
                </a>
              ))}
            </div>
          </div>
          <ThemeSwitcher />
        </div>
      </div>
    </footer>
  );
}
