"use client";

import Link from "@/components/route-link";
import { ArrowUpRight } from "lucide-react";
import { useId, type FocusEvent, type PointerEvent } from "react";

const outcomes = [
  {
    slug: "booking-com",
    name: "Booking.com",
    figure: "€35M",
    detail: "Booking.com’s estimate of the annual impact of our tests across payments, accessibility and performance.",
  },
  {
    slug: "brokerengine",
    name: "BrokerEngine",
    figure: "70%",
    detail: "A co-founder used my designs to pitch Australian Finance Group, which bought 70% of BrokerEngine.",
  },
  {
    slug: "nametag",
    name: "Nametag",
    figure: "$2M",
    detail: "Nametag raised $2M in seed funding. I led design from alpha to launch. The product went on to reach 60,000 users.",
  },
];

// The colours stay on the type. The pointer reveals a small part of the stroke.
function positionLight(event: PointerEvent<HTMLAnchorElement> | FocusEvent<HTMLAnchorElement>) {
  const svg = event.currentTarget.querySelector(".dk-outcome-figure");
  const gradient = svg?.querySelector("radialGradient");
  const text = svg?.querySelector("text");
  if (!svg || !gradient || !text) return;

  const width = text.getComputedTextLength();
  const box = svg.getBoundingClientRect();
  let x = width / 2;
  let y = box.height / 2;
  if ("clientX" in event && event.pointerType !== "touch" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    x = Math.max(0, Math.min(event.clientX - box.left, width));
    y = Math.max(0, Math.min(event.clientY - box.top, box.height));
  }
  gradient.setAttribute("cx", String(x));
  gradient.setAttribute("cy", String(y));
}

function Figure({ value }: { value: string }) {
  const id = useId();
  return (
    <strong>
      <svg className="dk-outcome-figure" role="img" aria-label={value} width="100%" height=".96em">
        <defs>
          <linearGradient id={id} y2="12%">
            <stop stopColor="var(--chart-4)" />
            <stop offset="25%" stopColor="var(--chart-1)" />
            <stop offset="52%" stopColor="var(--chart-3)" />
            <stop offset="75%" stopColor="var(--chart-2)" />
            <stop offset="100%" stopColor="var(--chart-5)" />
          </linearGradient>
          <radialGradient id={id + "-light"} gradientUnits="userSpaceOnUse" cx="1.1em" cy="50%" r=".9em">
            <stop offset="5%" stopColor="white" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={id + "-mask"} maskUnits="userSpaceOnUse">
            <rect width="100%" height="100%" fill={`url(#${id}-light)`} stroke="none" />
          </mask>
        </defs>
        <text id={id + "-type"} y=".84em">{value}</text>
        <use href={`#${id}-type`} stroke={`url(#${id})`} mask={`url(#${id}-mask)`} aria-hidden="true" />
      </svg>
    </strong>
  );
}

export function Outcomes() {
  return (
    <section className="dk-wrap dk-outcomes" aria-labelledby="outcomes">
      <h2 id="outcomes">Outcomes</h2>
      <ul>
        {outcomes.map(({ slug, name, figure, detail }) => (
          <li key={slug}>
            <Link href={"/work/" + slug} onPointerEnter={positionLight} onPointerMove={positionLight} onFocus={positionLight}>
              <Figure value={figure} />
              <span>
                <b>{name} <ArrowUpRight size={18} aria-hidden="true" /></b>
                {detail}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
