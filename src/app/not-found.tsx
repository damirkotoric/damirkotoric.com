import Link from "@/components/route-link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Frame } from "@/components/practice/frame";
export default function NotFound() {
  return (
    <Frame invite={false}>
      <section className="dk-wrap dk-pagehead">
        <p className="dk-eyebrow">404</p>
        <h1>That page is missing.</h1>
        <p className="dk-body-lead">You can find all my projects in the work index.</p>
        <div className="dk-actions">
          <Link nearby className="dk-button" href="/portfolio#index">
            Browse work <ArrowRight />
          </Link>
          <Link nearby className="dk-button dk-secondary" href="/">
            <ArrowLeft />
            Home
          </Link>
        </div>
      </section>
    </Frame>
  );
}
