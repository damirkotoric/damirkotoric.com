import { HIRE_LABEL } from "@/data/offer";
import Link from "@/components/route-link";
import { ArrowRight } from "lucide-react";
import { Stage } from "./stage";
import { Showreel } from "./watch";

const clients = [
  ["booking", "Booking.com", "booking-com"],
  ["harvard", "Harvard University", "harvard"],
  ["nsw", "NSW Government", "nsw-climate-data-portal"],
  ["envato", "Envato", "envato"],
  ["beyondwords", "BeyondWords", "beyondwords"],
  ["general-assembly", "General Assembly", "teaching-at-general-assembly"],
  ["zhejiang", "Zhejiang University", "zhejiang-museum-ar"],
  ["queensland-government", "Queensland Government", "gsq-open-data-portal"],
] as const;

export function ClientStrip() {
  return (
    <nav className="dk-clients" aria-label="Selected organisations I’ve worked with">
      <div className="dk-wrap">
        {clients.map(([logo, label, slug]) => (
          <Link key={logo} href={"/portfolio/" + slug} aria-label={label + " project"}>
            <span
              aria-hidden="true"
              className={"dk-logo logo-" + logo}
              style={{ maskImage: "url(/images/logos/logo-" + logo + ".svg)" }}
            />
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function Hero() {
  return (
    <>
      <section className="dk-intro" aria-labelledby="hero-name">
        <div className="dk-wrap dk-split">
          <div className="dk-intro-copy">
            <h1 id="hero-name">
              Damir
              <br /> Kotorić
            </h1>
            <p>
              I’m a <strong className="dk-brush">product designer</strong> who builds apps for the web, iOS and Android.
            </p>
            <div className="dk-actions">
              <Link nearby href="/contact" className="dk-button">
                {HIRE_LABEL} <ArrowRight />
              </Link>
              <Showreel anchor />
            </div>
          </div>
          <Stage />
        </div>
      </section>
      <ClientStrip />
    </>
  );
}
