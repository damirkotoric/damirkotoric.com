import { Heading } from "@/components/practice/heading";
import { DetailProvider } from "./detail-dialog";
import { Cinema } from "./cinema";
import { Visit, type EntryEvent } from "./track";
import { type ReactNode } from "react";
import { sections } from "@/data/navigation";
import { HIRE_LABEL } from "@/data/offer";
import Link, { RestorePosition } from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { GitHubMark, LinkedInMark, XMark } from "./profile-marks";
import { SiteNav, CopyEmail, CopyrightYear, ThemeChoices } from "./navigation";
import { Availability } from "./identity";
import { Signature } from "./signature";
import { FULL_NAME, socials } from "@/data/socials";
import { productKeys, products } from "@/data/products";
import { services, serviceKeys, type ServiceKey } from "@/data/services";

export function Frame({
  children,
  invite = true,
  inviteService,
  entry,
  className = "",
}: {
  children: ReactNode;
  invite?: boolean;
  inviteService?: ServiceKey;
  entry?: EntryEvent;
  className?: string;
}) {
  const contact = inviteService ? "/contact?service=" + inviteService : "/contact";
  return (
    <div className={"dk " + className}>
      <RestorePosition />
      <DetailProvider>
        <Visit entry={entry} />
        <SiteNav contact={contact} />
        <main tabIndex={-1} id="main">
          {children}
        </main>
        {invite && <Invitation service={inviteService} />}
        <SiteFooter contact={contact} />
        <Cinema />
      </DetailProvider>
    </div>
  );
}

export function Breadcrumb({
  section,
  via,
  children,
}: {
  section: keyof typeof sections;
  via?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <div className="dk-eyebrow dk-breadcrumb">
      <nav aria-label="Breadcrumb">
        <Link nearby href={sections[section]}>{section}</Link>
        <span aria-hidden="true">/</span>
        {via && (
          <>
            <Link nearby href={via.href}>{via.label}</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
      </nav>
      {children}
    </div>
  );
}

export function Invitation({ service }: { service?: ServiceKey }) {
  return (
    <section className="dk-invite" aria-labelledby="invite">
      <div className="dk-wrap">
        <Availability />
        <h2 id="invite">{service === "automation" ? "What would you automate?" : "What are you building?"}</h2>
        <Link nearby className="dk-button" href={service ? "/contact?service=" + service : "/contact"}>
          {HIRE_LABEL} <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}

const profiles = [
  { name: "LinkedIn", url: socials.linkedIn, Icon: LinkedInMark },
  { name: "GitHub", url: socials.gitHub, Icon: GitHubMark },
  { name: "X", url: socials.x, Icon: XMark },
];

export function SiteFooter({ contact }: { contact: string }) {
  return (
    <footer className="dk-footer" id="footer">
      <div className="dk-wrap">
        <div className="dk-footer-grid">
          <div className="dk-footer-id">
            <Signature />
            <div>
              <p>
                Product designer who builds.
                <br />
                Designing since 2009.
              </p>
              <CopyEmail small />
              <div className="dk-profiles">
                {profiles.map(({ name, url, Icon }) => (
                  <a key={name} href={url} target="_blank" rel="noopener noreferrer"
                    title={name} aria-label={name + " (opens in a new tab)"}>
                    <Icon />
                  </a>
                ))}
              </div>
            </div>
          </div>
          <nav aria-label="Explore">
            <strong>Explore</strong>
            <Link href="/craft">Craft</Link>
            <Link href="/decisions">
              Design decisions
            </Link>
            <Link href="/about">
              About
            </Link>
            <Link href="/testimonials">
              Testimonials
            </Link>
            <Link href="/blog">
              Writing
            </Link>
            <Link href={contact}>Contact</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
          <nav aria-label="Services">
            <strong>Services</strong>
            <Link href="/services">
              Overview &amp; pricing
            </Link>
            {serviceKeys.map((key) => (
              <Link key={key} href={services[key].path}>{services[key].name}</Link>
            ))}
          </nav>
          <nav aria-label="Work">
            <strong>Work</strong>
            <Link href="/portfolio/booking-com">Booking.com</Link>
            <Link href="/portfolio/beyondwords">BeyondWords</Link>
            <Link href="/portfolio/brokerengine">BrokerEngine</Link>
            <Link href="/portfolio/envato">Envato</Link>
            <Link href="/portfolio">All work</Link>
          </nav>
          <nav aria-label="Products">
            <strong>Products</strong>
            {productKeys.map((key) => {
              const { url, name } = products[key];
              return (
                <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                  {name} <ArrowUpRight aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              );
            })}
          </nav>
        </div>
        <div className="dk-footnote">
          <span>
            © <CopyrightYear initial={new Date().getFullYear()} /> {FULL_NAME}
          </span>
          <ThemeChoices />
        </div>
      </div>
    </footer>
  );
}

export function SectionHead({ title, more, href }: { title: string; more?: string; href?: string }) {
  return (
    <div className="dk-section-head">
      <Heading as="h2">{title}</Heading>
      {more && href && (
        <Link nearby className="dk-text-link" href={href}>
          {more} <ArrowRight />
        </Link>
      )}
    </div>
  );
}
