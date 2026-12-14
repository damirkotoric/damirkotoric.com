import type { ReactNode } from "react";
import Link from "next/link";
import { ThemeSwitcher } from "./theme-switcher";
import { EMAIL, FULL_NAME, ROLE, socials } from "@/data/socials";
import { AVAILABILITY } from "@/data/availability";
import { products, selectedWork } from "@/data/showcase";
import { gutter } from "@/lib/layout";

type FooterLink = { label: string; href: string };

const columns: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Services",
    links: [
      { label: "Fractional product engineer", href: "/fractional-product-engineer" },
      { label: "MVP development", href: "/mvp-development" },
      { label: "AI integration", href: "/ai-integration-services" },
    ],
  },
  {
    heading: "Work",
    links: [
      { label: "Booking.com", href: "/portfolio/booking-com" },
      ...selectedWork.map((work) => ({ label: work.title, href: work.href })),
      { label: "All work", href: "/portfolio" },
    ],
  },
  {
    heading: "Products",
    links: products.map((product) => ({ label: product.name, href: product.href })),
  },
  {
    heading: "More",
    links: [
      { label: "Testimonials", href: "/testimonials" },
      { label: "Blog", href: "/blog" },
      { label: "Home", href: "/" },
    ],
  },
];

const profiles: FooterLink[] = [
  { label: "LinkedIn", href: socials.linkedIn },
  { label: "X", href: socials.x },
  { label: "GitHub", href: socials.gitHub },
];

const linkClass = "transition-colors hover:text-foreground";

/** A link that leaves the site opens in a new tab and says so with an arrow. */
function FooterAnchor({ href, children }: { href: string; children: ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className={linkClass}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`whitespace-nowrap ${linkClass}`}>
      {children} ↗
    </a>
  );
}

export function Footer() {
  return (
    <footer className={`${gutter} border-t border-border pt-16 pb-10 text-sm text-muted-foreground`}>
      <div className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4 lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))] lg:gap-x-12">
        {/* Who this is, whether I'm free, and how to reach me */}
        <div className="col-span-2 flex flex-col gap-4 sm:col-span-4 lg:col-span-1">
          <div>
            <p className="font-semibold text-foreground">{FULL_NAME}</p>
            <p>{ROLE}</p>
          </div>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-2 font-semibold text-foreground">
              <span aria-hidden="true" className="size-2 rounded-full bg-lighthouse-pass" />
              {AVAILABILITY.label}
            </span>
            <span>Updated {AVAILABILITY.asOf}</span>
          </p>
          <a href={socials.email} className={`w-fit underline ${linkClass}`}>
            {EMAIL}
          </a>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {profiles.map((profile) => (
              <FooterAnchor key={profile.label} href={profile.href}>
                {profile.label}
              </FooterAnchor>
            ))}
          </div>
        </div>

        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <p className="mb-4 font-semibold text-foreground">{column.heading}</p>
            <ul className="flex flex-col gap-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <FooterAnchor href={link.href}>{link.label}</FooterAnchor>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-12 flex items-center justify-between gap-6 border-t border-border pt-6">
        <div>&copy; {new Date().getFullYear()} {FULL_NAME}</div>
        <ThemeSwitcher />
      </div>
    </footer>
  );
}
