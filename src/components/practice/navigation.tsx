"use client";
import { useHydrated } from "@/hooks/use-hydrated";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { MonitorIcon } from "@phosphor-icons/react/dist/csr/Monitor";
import { MoonIcon } from "@phosphor-icons/react/dist/csr/Moon";
import { SunIcon } from "@phosphor-icons/react/dist/csr/Sun";
import { HIRE_LABEL } from "@/data/offer";
import Link, { canPrepare } from "@/components/route-link";
import { ArrowUpRight, ArrowRight, Check, Copy, Globe2, Moon, Sun } from "lucide-react";
import { EMAIL, socials } from "@/data/socials";
import { Monogram } from "./identity";
import { track } from "@/lib/analytics";
import { AssistantButton } from "./assistant";

const currentYear = () => new Date().getFullYear();

function subscribeToYear(notify: () => void) {
  let timer: number;
  function schedule() {
    window.clearTimeout(timer);
    const newYear = new Date(currentYear() + 1, 0, 1).getTime();
    // Browsers cap timeouts at a signed 32-bit integer, about 25 days.
    timer = window.setTimeout(refresh, Math.min(newYear - Date.now(), 2_147_483_647));
  }
  function refresh() {
    notify();
    schedule();
  }
  schedule();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("pageshow", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}

export function CopyrightYear({ initial }: { initial: number }) {
  return useSyncExternalStore(subscribeToYear, currentYear, () => initial);
}

const links = [
  ["/portfolio", "Work"],
  ["/services", "Services"],
  ["/craft", "Craft"],
  ["/about", "About"],
  ["/blog", "Writing"],
] as const;

function isActive(href: string, path: string) {
  if (path === href || path.startsWith(href + "/")) return true;
  if (href === "/craft") return path === "/decisions" || path.startsWith("/decisions/");
  if (href === "/portfolio") return path.startsWith("/products/");
  if (href === "/services")
    return [
      "/product-redesign",
      "/mvp-development",
      "/ai-integration-services",
      "/data-visualization-services",
      "/business-process-automation-services",
    ].includes(path);
  if (href === "/about") return path === "/testimonials";
  return false;
}

export function CopyEmail({ small = false, linked = false }: { small?: boolean; linked?: boolean }) {
  const [state, setState] = useState<"copy" | "copied" | "fallback">("copy");
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (state === "copy") return;
    const timer = setTimeout(() => setState("copy"), state === "copied" ? 2250 : 6500);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setState("copied");
      track("email_copied");
    } catch {
      setState("fallback");
      requestAnimationFrame(() => {
        if (!ref.current) return;
        const range = document.createRange();
        range.selectNodeContents(ref.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      });
    }
  };
  const address = <span className="dk-copy-label" ref={ref}>{EMAIL}</span>;
  return (
    <>
      {linked && <a href={socials.email}>Email me: {address}</a>}
      <button
        type="button"
        onClick={copy}
        className={"dk-copy" + (small ? " small" : "")}
        aria-label={"Copy email address " + EMAIL}
      >
        {!linked && address}
        <span className="dk-copy-action" aria-live="polite" aria-atomic="true">
          {state === "copied" ? (
            <><Check size={17} aria-hidden="true" /> Copied</>
          ) : (
            <>{linked && "Copy"}<Copy size={16} aria-hidden="true" /></>
          )}
        </span>
      </button>
      {state === "fallback" && <span role="status" className="dk-copy-help">Address selected. Use Copy on your device.</span>}
    </>
  );
}

export function ThemeButton() {
  const ready = useHydrated();
  const { setTheme } = useTheme();
  return (
    <button
      type="button"
      className="dk-theme"
      disabled={!ready}
      aria-label="Switch between light and dark mode"
      title="Switch colour scheme"
      onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
    >
      <Moon size={19} strokeWidth={1.7} className="dk-moon" aria-hidden="true" />
      <Sun size={20} strokeWidth={1.7} className="dk-sun" aria-hidden="true" />
    </button>
  );
}

const schemes = [
  { value: "system", label: "System", Icon: MonitorIcon },
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
];

export function ThemeChoices() {
  const ready = useHydrated();
  const { theme, setTheme } = useTheme();
  const current = (ready && theme) || "system";
  return (
    <div className="dk-theme-choice">
      <div role="group" aria-label="Colour scheme">
        {schemes.map(({ value, label, Icon }) => (
          <button key={value} type="button" disabled={!ready}
            title={label + " theme"} aria-label={label + " theme"} aria-pressed={value === current}
            onClick={() => setTheme(value)}>
            <Icon size={18} weight={value === current ? "fill" : "regular"} aria-hidden="true" />
          </button>
        ))}
      </div>
      <select aria-label="Colour scheme" disabled={!ready} value={current} onChange={(e) => setTheme(e.target.value)}>
        {schemes.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </div>
  );
}

function MenuIcon() {
  return (
    <svg className="dk-menu-icon" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M2 12h20" />
      <path d="M2 12h20" />
    </svg>
  );
}

export function SiteNav({ contact }: { contact: string }) {
  const ready = useHydrated();
  const path = usePathname();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // On phones the first Work link is inside a closed dialog. Give it the same
  // head start as the visible desktop link, without fetching the entire menu.
  useEffect(() => {
    if (path !== "/" || !window.matchMedia("(max-width: 859px)").matches || !canPrepare()) return;
    const prepareWork = () => {
      if (document.visibilityState === "visible" && canPrepare()) router.prefetch("/portfolio");
    };
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(prepareWork, { timeout: 1000 });
      return () => window.cancelIdleCallback(handle);
    }
    const timer = window.setTimeout(prepareWork, 350);
    return () => window.clearTimeout(timer);
  }, [path, router]);

  useEffect(() => {
    if (!open) return;
    const query = window.matchMedia("(min-width: 860px)");
    const close = () => {
      if (query.matches) dialog.current?.close();
    };
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, [open]);
  return (
    <header data-ready={ready} className="dk-header" id="top">
      <Link className="dk-skip" href="#main">
        Skip to content
      </Link>
      <div className="dk-wrap dk-header-inner">
        <Monogram />
        <nav className="dk-nav" aria-label="Main">
          {links.map(([href, label]) => (
            <Link
              nearby
              key={href}
              href={href}
              aria-current={isActive(href, path) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
          <Link
            nearby
            href={contact}
            className="dk-talk"
            aria-current={isActive("/contact", path) ? "page" : undefined}
          >
            Contact <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </nav>
        <AssistantButton />
        <button
          type="button"
          className="dk-menu-btn dk-open-menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => {
            dialog.current?.showModal();
            setOpen(true);
          }}
        >
          <span>Menu</span>
          <MenuIcon />
        </button>
      </div>
      <dialog ref={dialog} aria-label="Menu" className="dk-menu" onClose={() => setOpen(false)}>
        <div className="dk-wrap dk-header-inner">
          <div onClickCapture={() => dialog.current?.close()}>
            <Monogram />
          </div>
          <div className="dk-nav-actions">
            <ThemeButton />
            <button
              type="button"
              className="dk-menu-btn"
              aria-label="Close navigation"
              onClick={() => dialog.current?.close()}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
        <nav aria-label="Mobile" className="dk-wrap dk-menu-list">
          {[...links, [contact, HIRE_LABEL]].map(([href, label]) => (
            <Link
              nearby
              key={href}
              onClick={() => dialog.current?.close()}
              href={href}
              aria-current={isActive(href, path) ? "page" : undefined}
            >
              {label}
              <ArrowRight size={26} />
            </Link>
          ))}
        </nav>
        <div className="dk-wrap dk-menu-meta">
          <CopyEmail />
          <span>
            <Globe2 size={16} /> Remote since 2018
          </span>
        </div>
      </dialog>
    </header>
  );
}
