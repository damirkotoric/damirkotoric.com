import { getTestimonialByName, testimonials, type TestimonialData } from "@/data/testimonials";
import Image from "next/image";
import Link from "@/components/route-link";
import { ArrowRight } from "lucide-react";

export const visibleQuotes = testimonials.filter((t) => !t.hidden);

export function Byline({ person: t }: { person: TestimonialData }) {
  const body = (
    <>
      {t.image && <Image src={t.image} width={52} height={52} unoptimized alt="" />}
      <span>
        <strong>{t.name}</strong>
        <span>{t.title}</span>
      </span>
    </>
  );
  return t.linkedIn ? (
    <a className="dk-byline" href={t.linkedIn} target="_blank" rel="noopener noreferrer">
      {body}
      <span className="sr-only"> on LinkedIn</span>
    </a>
  ) : (
    <span className="dk-byline">{body}</span>
  );
}

export function Endorsement({ name }: { name: string }) {
  const person = getTestimonialByName(name);
  if (!person || person.hidden) return null;
  return (
    <figure className="dk-quote dk-wrap">
      <span className="dk-quote-mark" aria-hidden="true">
        “
      </span>
      <blockquote>{person.quote.replaceAll("*", "")}</blockquote>
      <figcaption>
        <Byline person={person} />
      </figcaption>
      <Link nearby className="dk-text-link" href="/testimonials">
        All {visibleQuotes.length} testimonials <ArrowRight />
      </Link>
    </figure>
  );
}
