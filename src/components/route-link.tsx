"use client";

import { movedFragment } from "@/lib/moved-fragments";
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

// A link inside a dialog replaces that dialog’s history entry. Save the
// page underneath it before opening, while the card is still in view.
export function rememberPosition() {
  // A browser-created entry can briefly lack router state. Replacing that
  // with just a scroll offset forces a full reload on the next Back.
  if (!history.state) return;
  history.replaceState({ ...history.state, dkScrollY: window.scrollY }, "");
  history.scrollRestoration = "manual";
}

// Restore an internal visit before paint. Native restoration can stop at the
// old page's height or jump to a fragment the visitor has scrolled past.
export function RestorePosition() {
  const path = usePathname();
  useLayoutEffect(() => {
    let frame: number;
    // Following a native fragment link can create a history entry without
    // any route state. Register that URL so Back can restore the right page.
    const registerFragment = () => {
      if (location.pathname !== path) return;
      const moved = movedFragment(location.href);
      if (!moved) {
        if (!history.state) history.replaceState(null, "", location.href);
        return;
      }
      if (moved.pathname !== path) {
        location.replace(moved);
        return;
      }
      history.replaceState(history.state, "", moved);
      const target = document.getElementById(moved.hash.slice(1));
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: "instant" });
    };
    const restore = () => {
      if (location.pathname !== path || history.scrollRestoration !== "manual") return;
      const top = history.state?.dkScrollY;
      if (typeof top === "number") {
        window.scrollTo({ top, behavior: "instant" });
        // Keep native fragment scrolling off until this traversal finishes.
        frame = requestAnimationFrame(() => { history.scrollRestoration = "auto"; });
      } else {
        // A new entry inherits the previous entry's restoration mode.
        history.scrollRestoration = "auto";
      }
    };
    if (location.hash || location.search) registerFragment();
    restore();
    // The article stays mounted when the player links to its own example.
    window.addEventListener("popstate", restore);
    window.addEventListener("popstate", registerFragment);
    window.addEventListener("hashchange", registerFragment);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("popstate", registerFragment);
      window.removeEventListener("hashchange", registerFragment);
    };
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
        if (eligible && !props.replace) rememberPosition();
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
