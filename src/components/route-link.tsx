"use client";

import NextLink, { useLinkStatus } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, type ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof NextLink>, "prefetch"> & {
  /** Prepare this destination as it comes into view. Other links wait for intent. */
  nearby?: boolean;
};

export function canPrepare() {
  if (typeof navigator === "undefined") return false;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  return navigator.onLine !== false && !connection?.saveData && !connection?.effectiveType?.includes("2g");
}

function NavigationState() {
  const { pending } = useLinkStatus();
  return pending ? <span hidden data-route-pending="" /> : null;
}

// Restore an internal visit before paint. Native restoration can stop at the
// old page's height or jump to a fragment the visitor has scrolled past.
export function RestorePosition() {
  const path = usePathname();
  useLayoutEffect(() => {
    if (history.scrollRestoration !== "manual") return;
    const top = history.state?.dkScrollY;
    if (typeof top === "number") {
      window.scrollTo({ top, behavior: "instant" });
      // Keep native fragment scrolling off until this traversal finishes.
      const frame = requestAnimationFrame(() => { history.scrollRestoration = "auto"; });
      return () => cancelAnimationFrame(frame);
    }
    // A new history entry inherits the previous entry's restoration mode.
    history.scrollRestoration = "auto";
  }, [path]);
  return null;
}

/**
 * The page and each real href are in the initial HTML. Next can reuse the
 * prerendered route on navigation. Never prefetch a film or external link.
 */
export default function Link({
  nearby = false,
  href,
  children,
  onPointerEnter,
  onPointerDown,
  onFocus,
  onNavigate,
  ...props
}: Props) {
  const router = useRouter();
  const current = usePathname();
  const path = typeof href === "string" ? href.split("#", 1)[0] : "";
  const eligible =
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.split("?", 1)[0].includes(".") &&
    !props.download &&
    !props.target &&
    path !== current;
  const visible = nearby && eligible && canPrepare();

  function prepare() {
    if (!visible && eligible && canPrepare()) router.prefetch(path);
  }

  return (
    <NextLink
      {...props}
      href={href}
      prefetch={visible ? null : false}
      onNavigate={(event) => {
        onNavigate?.(event);
        if (eligible && !props.replace) {
          history.replaceState({ ...history.state, dkScrollY: window.scrollY }, "");
          history.scrollRestoration = "manual";
        }
      }}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (e.pointerType !== "touch") prepare();
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (e.pointerType === "touch") prepare();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        prepare();
      }}
    >
      {children}
      <NavigationState />
    </NextLink>
  );
}
