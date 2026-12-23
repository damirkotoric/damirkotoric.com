import { Fragment } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { FULL_NAME } from "@/data/socials";

type Crumb = { label: string; href: string };

/**
 * The trail above a page title. My photo and name link home, then any parent
 * pages follow. Every page uses this one, so the root looks the same everywhere.
 */
export function Breadcrumb({
  trail = [],
  className,
}: {
  trail?: Crumb[];
  className?: string;
}) {
  return (
    <nav
      className={cn(
        "mb-4 flex items-center gap-1.5 text-sm text-muted-foreground",
        className
      )}
    >
      <Link
        href="/"
        className="flex items-center gap-2 font-medium transition hover:text-foreground"
      >
        <Avatar
          size="sm"
          className="border border-border dark:border-muted-foreground/60"
        >
          <AvatarImage
            src="/old/images/damir-contact.jpg"
            alt=""
            className="object-cover"
          />
          {/* A plain surface until the photo loads, rather than initials. */}
          <AvatarFallback />
        </Avatar>
        {FULL_NAME}
      </Link>
      <span className="opacity-50">/</span>
      {trail.map((crumb) => (
        <Fragment key={crumb.href}>
          <Link href={crumb.href} className="transition hover:text-foreground">
            {crumb.label}
          </Link>
          <span className="opacity-50">/</span>
        </Fragment>
      ))}
    </nav>
  );
}
