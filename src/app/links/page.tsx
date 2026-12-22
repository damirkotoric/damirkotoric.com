import Image from "next/image";
import { HIRE_LABEL } from "@/data/offer";
import Link from "@/components/route-link";
import { ArrowUpRight, ArrowRight, UserPlus } from "lucide-react";
import { CONTACT_CARD_PATH, FULL_NAME, ROLE, socials } from "@/data/socials";
import { ThemeButton } from "@/components/practice/navigation";
import { AssistantButton } from "@/components/practice/assistant";
import { Monogram } from "@/components/practice/identity";
import { ContactCode } from "@/components/practice/contact-code";
import { Visit } from "@/components/practice/track";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = {
  ...pageMetadata({
    title: "Links — " + FULL_NAME,
    description: ROLE + " · Work, contact and public profiles",
    path: "/links",
  }),
  robots: { index: false, follow: false },
};
const links = [
  ["Website", "/"],
  ["Selected work", "/portfolio"],
  ["Watch the reel · 44 seconds", "/#reel"],
  ["Design decisions", "/decisions"],
  ["Services & pricing", "/services"],
  ["Writing", "/blog"],
  ["Email", socials.email],
  ["LinkedIn", socials.linkedIn],
  ["GitHub", socials.gitHub],
  ["X", socials.x],
  ["Dribbble", socials.dribbble],
  ["Product Hunt", socials.productHunt],
] as const;
export default function Links() {
  return (
    <div className="dk">
      <Visit />
      <header className="dk-wrap dk-header-inner">
        <Monogram />
        <AssistantButton />
        <ThemeButton />
      </header>
      <main className="dk-links dk-wrap">
        <Image src="/images/damir-contact.jpg" unoptimized alt="" width={128} height={128} loading="eager" />
        <h1>{FULL_NAME}</h1>
        <p>{ROLE}</p>
        <div className="dk-actions">
          <Link href="/contact" className="dk-button">
            {HIRE_LABEL} <ArrowUpRight />
          </Link>
          <a className="dk-button dk-secondary" href={CONTACT_CARD_PATH}>
            Save contact <UserPlus />
          </a>
        </div>
        <ContactCode />
        <ul>
          {links.map(([name, url]) => (
            <li key={url}>
              {url.startsWith("/") ? (
                <Link href={url}>
                  {name}
                  <ArrowRight size={19} />
                </Link>
              ) : (
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {name}
                  <ArrowUpRight size={19} />
                </a>
              )}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
