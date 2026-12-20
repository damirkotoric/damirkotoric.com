import Link from "@/components/route-link";
import { AVAILABILITY } from "@/data/availability";
import { FULL_NAME } from "@/data/socials";

export function Monogram() {
  return (
    <Link nearby className="dk-mark" href="/" aria-label={FULL_NAME + ", home"}>
      <svg viewBox="0 0 128.75 76" aria-hidden="true" width="58" height="34">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M0 12H25C45.4 12 58 24.8 58 44S45.4 76 25 76H0ZM17 27V61H24C34.8 61 40.5 54.5 40.5 44S34.8 27 24 27Z"
        />
        <path fill="currentColor" d="M61.5 12H78.5V39L89 25H110L95.75 44L120 76H98L84.5 57L78.5 65V76H61.5Z" />
        <path className="dk-flash" fill="currentColor" d="M92.75 20L107.75 0H128.75L113.75 20Z" />
      </svg>
    </Link>
  );
}

export function Availability() {
  return (
    <span className="dk-status">
      <span aria-hidden="true" />
      {AVAILABILITY.label}
      <small>Remote worldwide</small>
    </span>
  );
}

export function Flourish({ className = "" }: { className?: string }) {
  return (
    <svg className={"dk-flourish " + className} viewBox="0 0 104 88" fill="currentColor" aria-hidden="true">
      <path d="M43 77C30 73 16 73 6 75C-2 76 -1 86 7 86L43 82Q51 79 43 77Z" />
      <path d="M54 53L27 18C21 9 11 16 17 24L50 57Q59 62 54 53Z" />
      <path d="M83 38C81 27 82 12 85 5C89-3 99 0 97 10L88 39Q84 45 83 38Z" />
    </svg>
  );
}
