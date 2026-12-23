import Image from "next/image";
import { getImageDimensions } from "@/lib/image-dimensions";
import "./compare.css";

// Source-pixel bounds keep the type and controls exactly as they were designed.
function Detail({ file, bounds, alt, className = "" }: {
  file: string;
  bounds: [number, number, number, number];
  alt: string;
  className?: string;
}) {
  const src = "/images/portfolio/brokerengine/" + file + ".avif";
  const { width, height } = getImageDimensions(src)!;
  const [x, y, w, h] = bounds;
  return (
    <div className={"dk-detail-crop " + className} style={{ aspectRatio: w / h }}>
      <Image src={src} width={width} height={height} alt={alt} unoptimized style={{
        width: (100 * width / w) + "%",
        transform: `translate(${-100 * x / width}%, ${-100 * y / height}%)`,
      }} />
    </div>
  );
}

export function DealCards() {
  return (
    <figure className="dk-deal-cards" aria-label="How I made deadlines easier to spot on a deal card">
      <div>
        <strong>Before</strong>
        <p>The deadline had to compete with a red border, coloured tags and two other date fields.</p>
        <div className="dk-card-study">
          <Detail file="deals-before" bounds={[200, 502, 468, 240]} alt="Three date fields, with Stage Due on the far right." />
          <svg viewBox="0 0 468 355" aria-hidden="true">
            <path d="M417 140C364 127 299 143 301 184S344 235 400 230C486 223 482 137 401 137Q367 133 334 145" />
            <path d="M272 317C338 312 385 278 376 243M363 263L376 241 394 259" />
          </svg>
          <span>Easy to miss</span>
        </div>
      </div>
      <div>
        <strong>After</strong>
        <p>I gave the deadline a fixed spot at the bottom of each card. A red clock flags deals that need attention.</p>
        <div className="dk-card-study">
          <Detail file="deals-after" bounds={[626, 412, 464, 228]} alt="The red clock sits at the start of a single timeline." />
          <svg viewBox="0 0 464 352" aria-hidden="true">
            <path d="M48 161C28 151 9 167 10 186S31 216 48 206C72 193 60 156 34 159" />
            <path d="M159 314C99 313 36 273 37 217M22 238L37 216 55 236" />
          </svg>
          <span>Look here first</span>
        </div>
      </div>
    </figure>
  );
}

export function ComponentDetails() {
  return (
    <div className="dk-components">
      <figure className="dk-limit">
        <figcaption>
          <h3>Set the limit once.</h3>
          <p>A broker comparing credit cards can edit one limit or apply it to every option. I put both actions right beside the amount.</p>
        </figcaption>
        <div className="dk-limit-cell">
          <Detail file="card-payment-system" bounds={[1048, 543, 579, 328]} alt="ANZ Rewards Black in a credit card comparison." />
          <Detail file="card-payment-system" bounds={[1673, 1368, 578, 96]} alt="Credit limit with the options menu open." />
          <Detail file="card-payment-system" className="dk-limit-menu" bounds={[1916, 1450, 316, 70]} alt="Apply to all options" />
        </div>
      </figure>
      <figure className="dk-contact-record">
        <figcaption>
          <h3>Keep recent changes in view.</h3>
          <p>On a phone, I tucked the sidebar into a dropdown. That left room to see who last updated the contact and what changed.</p>
        </figcaption>
        <div className="dk-contact-record-screens">
          <Detail file="responsive-contact" bounds={[1069, 471, 1601, 1534]} alt="Tablet contact record with a sidebar beside the activity feed." />
          <Detail file="responsive-contact" bounds={[377, 471, 612, 1534]} alt="Phone contact record with the Overview dropdown above the same feed." />
        </div>
      </figure>
    </div>
  );
}
