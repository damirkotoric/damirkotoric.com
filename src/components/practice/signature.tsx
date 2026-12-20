"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/route-link";
import { FULL_NAME } from "@/data/socials";

/** Let the signature finish undisturbed, even if the viewport grazes its edge. */
export function Signature() {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const node = link.current;
    if (
      !node ||
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) delete node.dataset.writing;
        else if (entry.intersectionRatio >= 0.15) node.dataset.writing = "";
      },
      { threshold: [0, 0.15] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <Link href="/" ref={link} className="dk-sign" aria-label={FULL_NAME + ", home"}>
      <svg
        className="dk-hand"
        aria-hidden="true"
        viewBox="-1 -1 557 80"
        width="557"
        height="80"
        fill="currentColor"
        fillRule="evenodd"
      >
        <g className="dk-initial-d">
          <path
            d="M0 12H25C45.4 12 58 24.8 58 44S45.4 76 25 76H0ZM17 27V61H24C34.8 61 40.5 54.5 40.5 44S34.8 27 24 27Z"
            transform="translate(0)"
          />
        </g>
        <g className="dk-given">
          <path
            d="M21.4 26C35.3 26 42.7 32 42.7 43.6V76H29.3V70.9C26.7 74.6 22 77 15.5 77C5.8 77 0 71.4 0 63C0 53.4 6.4 49.6 17.3 47.4L28.9 45.1V43.7C28.9 39.4 26.3 36.9 21.2 36.9C16.3 36.9 13.5 39.3 13.1 43.4H0C.8 32.7 9.4 26 21.4 26ZM28.9 54.4L20.1 56.3C16.1 57.2 13.5 58.6 13.5 62C13.5 65.1 15.9 67 19.7 67C25.4 67 28.9 63.2 28.9 57.1Z"
            transform="translate(60.8)"
          />
          <path
            d="M0 27H13.6V33.4C16.2 28.6 21.2 26 27.5 26C34 26 39 29.1 41.2 34.2C44.7 28.5 50.3 26 57 26C67.2 26 73.6 32.8 73.6 43.5V76H59.4V47.4C59.4 41.7 56.9 38.2 52 38.2C46.8 38.2 43.9 42.2 43.9 48.2V76H29.7V47.4C29.7 41.7 27.3 38.2 22.3 38.2C17.2 38.2 14.2 42.2 14.2 48.2V76H0Z"
            transform="translate(109)"
          />
          <path
            d="M0 27H14.2V76H0ZM7.1 5.5A8 8 0 1 1 7.09 21.5A8 8 0 1 1 7.1 5.5Z"
            transform="translate(188.8)"
          />
          <path
            d="M0 27H13.7V36.5C16.4 29.9 21.2 26.6 28.7 26.6H30.1V40.7H26.9C18.9 40.7 14.2 44.5 14.2 52.3V76H0Z"
            transform="translate(208.9)"
          />
        </g>
        <g className="dk-initial-k" transform="translate(196.5 0)">
          <path d="M61.5 12H78.5V39L89 25H110L95.75 44L120 76H98L84.5 57L78.5 65V76H61.5Z" />
          <path className="dk-stem" d="M88.625 25.5L98.75 12H119.75L109.625 25.5Z" />
        </g>
        <g className="dk-family">
          <path
            d="M24.8 26C39.4 26 49.6 36.5 49.6 51.5S39.4 77 24.8 77S0 66.5 0 51.5S10.2 26 24.8 26ZM24.8 38C18.3 38 14.3 43.2 14.3 51.5S18.3 65 24.8 65S35.3 59.8 35.3 51.5S31.3 38 24.8 38Z"
            transform="translate(314.9)"
          />
          <path
            d="M8 14H22.2V27H33.5V38.4H22.2V58C22.2 62.6 24.2 64.5 29.1 64.5H33.5V76H25.5C13.7 76 8 70.6 8 59.5V38.4H0V27H8Z"
            transform="translate(365.4)"
          />
          <path
            d="M24.8 26C39.4 26 49.6 36.5 49.6 51.5S39.4 77 24.8 77S0 66.5 0 51.5S10.2 26 24.8 26ZM24.8 38C18.3 38 14.3 43.2 14.3 51.5S18.3 65 24.8 65S35.3 59.8 35.3 51.5S31.3 38 24.8 38Z"
            transform="translate(400.6)"
          />
          <path
            d="M0 27H13.7V36.5C16.4 29.9 21.2 26.6 28.7 26.6H30.1V40.7H26.9C18.9 40.7 14.2 44.5 14.2 52.3V76H0Z"
            transform="translate(454.7)"
          />
          <path
            d="M0 27H14.2V76H0ZM7.1 5.5A8 8 0 1 1 7.09 21.5A8 8 0 1 1 7.1 5.5Z"
            transform="translate(488.3)"
          />
          <path
            d="M24.6 26C37.9 26 46.6 33.5 48 45.6H34.3C33.3 40.8 30 37.9 24.9 37.9C18.1 37.9 14.2 43.3 14.2 51.5S18.1 65.1 24.9 65.1C29.8 65.1 33.4 62 34.3 57.1H48C46.8 69.2 37.3 77 24.6 77C10 77 0 66.6 0 51.5S10 26 24.6 26Z"
            transform="translate(507)"
          />
        </g>
        <g className="dk-tip" transform="translate(444.074 4.74) scale(0.821)" fill="var(--acute, currentColor)">
          <path d="M92.75 20L107.75 0H128.75L113.75 20Z" />
        </g>
      </svg>
    </Link>
  );
}
