import Link from "@/components/route-link";
import { ArrowRight } from "lucide-react";
import "./craft-link.css";

export function LighthouseScores() {
  return (
    <dl className="dk-scores" aria-label="Homepage scores out of 100 in Google Lighthouse">
      {["Performance", "Accessibility", "Best Practices", "SEO"].map((label) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>100</dd>
        </div>
      ))}
    </dl>
  );
}

export function CraftLink() {
  return (
    <Link href="/craft" className="dk-craft-link">
      <div>
        <h3>Four perfect scores in Google Lighthouse.</h3>
        <span className="dk-text-link">
          See what I check before launch <ArrowRight />
        </span>
      </div>
      <LighthouseScores />
    </Link>
  );
}
