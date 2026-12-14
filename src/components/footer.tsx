import Link from "next/link";
import { ThemeSwitcher } from "./theme-switcher";
import { socials } from "@/data/socials";
import { cn } from "@/lib/utils";

// LinkedIn and X sit at the end of the links on phones and desktops. On a
// tablet (700px up to lg) the links fill the row and X would wrap on its own,
// so there the pair moves to the copyright line. Below 700px the six links no
// longer fit on one row themselves.
function SocialLinks({ className }: { className?: string }) {
  return (
    <div className={cn("gap-6", className)}>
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
  );
}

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
          <Link href="/fractional-product-engineer" className="hover:text-foreground">
            Fractional product engineer
          </Link>
          <Link href="/testimonials" className="hover:text-foreground">
            Testimonials
          </Link>
          <Link href="/blog" className="hover:text-foreground">
            Blog
          </Link>
          <SocialLinks className="flex min-[700px]:max-lg:hidden" />
        </div>
        <div className="flex items-center justify-between gap-6">
          <div className="flex gap-6">
            <div>&copy; {new Date().getFullYear()} Damir Kotorić</div>
            <SocialLinks className="hidden min-[700px]:max-lg:flex" />
          </div>
          <ThemeSwitcher />
        </div>
      </div>
    </footer>
  );
}
