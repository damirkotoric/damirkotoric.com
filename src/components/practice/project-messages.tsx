import type { ReactNode } from "react";
import { ProjectStages } from "./project-stages";
import { ArrowUpRight, Hash } from "lucide-react";
import { FULL_NAME } from "@/data/socials";
import Link from "@/components/route-link";
import { Artwork } from "./artwork";
import "./project-messages.css";

function SlackMark() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" width={20} height={20}>
      {["#36c5f0", "#2eb67d", "#ecb22e", "#e01e5a"].map((fill, i) => (
        <g key={fill} fill={fill} transform={"rotate(" + (i * 90) + " 22 22)"}>
          <rect x="1" y="12" width="20" height="9" rx="4.5" />
          <path d="M21 10h-4.5A4.5 4.5 0 1 1 21 5.5Z" />
        </g>
      ))}
    </svg>
  );
}

export function Channel({ name = "checkout", children }: { name?: string; children: ReactNode }) {
  return (
    <div className="dk-channel" role="region" aria-label={"Sample Slack channel, " + name}>
      <div className="dk-slack-bar"><SlackMark /> Slack <span>Sample conversation</span></div>
      <div className="dk-channel-head"><Hash strokeWidth={2.5} aria-hidden="true" />{name}</div>
      {children}
    </div>
  );
}

export function Day({ children }: { children: ReactNode }) {
  return <div className="dk-channel-day"><span>{children}</span></div>;
}

export function Message({ client = false, at, children }: { client?: boolean; at: string; children: ReactNode }) {
  return (
    <div className="dk-message">
      {client ? (
        <span className="dk-client-photo" aria-hidden="true">M</span>
      ) : (
        <Artwork src="/images/damir-contact.jpg" alt="" width={44} height={44} />
      )}
      <div className="dk-message-content">
        <div className="dk-message-who">
          <strong>{client ? "Maya" : FULL_NAME}</strong>
          {client && <span>Product lead</span>}
          <span>{at}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function AuditMessage() {
  return (
    <Message at="10:42 AM">
      <p>On mobile, <b>Pay now</b> charges the card straight away. Guests can see their dates, but there’s no separate review after they tap. I marked the gap on the board.</p>
      <p><span className="dk-mention">@Maya</span>, do we always charge the full amount?</p>
    </Message>
  );
}

export function PrototypeMessage() {
  return (
    <Message at="2:16 PM">
      <p>In A, one tap charges the card. In B, <b>Review booking</b> takes you to a separate screen where you can check the dates before you pay.</p>
      <p><span className="dk-mention">@Maya</span>, can you try both on your phone? Is that extra check worth a second tap?</p>
    </Message>
  );
}

export function BuildMessage() {
  return (
    <Message at="3:52 PM">
      <p>The build is ready. Pick <b>Deposit</b>, then <b>Decline first attempt</b>. You can switch cards and keep the same dates and rate.</p>
      <p>Is that how you’d expect a retry to work?</p>
    </Message>
  );
}

function BoardCursor({ name }: { name: "Maya" | "Damir" }) {
  return (
    <span aria-hidden="true" className={"dk-board-cursor dk-cursor-" + name}>
      <svg width="21" height="24" viewBox="0 0 24 26" fill="currentColor">
        <path d="M2 2.6c-.12-1.4.83-1.78 1.82-1.01L22 15.5c.8.64.53 1.5-.6 1.5l-9.76.36-6.73 7.09c-.72.78-1.54.57-1.59-.61Z" stroke="white" strokeWidth="1.7" />
      </svg>
      <span>{name}</span>
    </span>
  );
}

function PrototypeAttachment() {
  return <div className="dk-pay-options">
    <Link nearby href="/services/week-one?version=A#prototype" aria-label="Open checkout A, one tap pays for the stay">
      <small>A · One tap</small>
      <strong>Your booking</strong>
      <span>The Courtyard</span><span>22–24 May · 2 adults</span>
      <span>Visa •••• 4444</span><strong>€225.50</strong>
      <b>Pay now</b>
    </Link>
    <Link nearby href="/services/week-one?version=B#prototype" aria-label="Open checkout B, review before payment">
      <small>B · Review first</small>
      <strong>The Courtyard</strong>
      <span>22 May → 24 May</span>
      <span>2 nights × €112.75</span>
      <span>€225.50 due today</span>
      <b>Review booking →</b>
    </Link>
  </div>;
}

function BuildAttachment() {
  return (
    <div className="dk-build-attachment" aria-hidden="true">
      <Artwork src="/media/week/stay.webp" alt="" width={640} height={542} />
      <div>
        <span>The Courtyard</span>
        <small>22–24 May · 2 adults</small>
        <dl>
          <div><dt>Total</dt><dd>€225.50</dd></div>
          <div><dt>Deposit today</dt><dd>€45</dd></div>
          <div><dt>Balance</dt><dd>€180.50</dd></div>
        </dl>
        <b>Pay €45 now</b>
      </div>
    </div>
  );
}

const updates = [
  { slug: "audit", date: "Monday, 7 April", note: <AuditMessage />, label: "Open the checkout audit" },
  { slug: "prototype", date: "Wednesday, 9 April", note: <PrototypeMessage />, label: "Try both prototypes" },
  { slug: "build", date: "Wednesday, 16 April", note: <BuildMessage />, label: "Test the checkout" },
];

/** Every preview is a direct link to a working deliverable. No Slack connection. */
export function ProjectPreview({ prototype = false }: { prototype?: boolean }) {
  return (
    <ProjectStages initial={prototype ? 1 : 0}>
      {updates.map(({ slug, date, note, label }) => slug === "prototype" ? (
        <div key={slug} className="dk-thread-preview">
          <Link className="dk-prototype-intro" href="/services/week-one#prototype" nearby aria-label={label + " in the sample project"}>
            <Channel>
              <Day>{date}</Day>
              {note}
              <span className="dk-attachment-action">{label} <ArrowUpRight size={16} aria-hidden="true" /></span>
            </Channel>
          </Link>
          <div className="dk-message-preview dk-preview-prototype">
            <PrototypeAttachment />
          </div>
        </div>
      ) : (
        <Link
          key={slug}
          href={"/services/week-one#" + slug}
          className="dk-thread-preview"
          nearby
          aria-label={label + " in the sample project"}
        >
          <Channel>
            <Day>{date}</Day>
            {note}
            <span className="dk-attachment-action">{label} <ArrowUpRight size={16} aria-hidden="true" /></span>
          </Channel>
          <div className={"dk-message-preview dk-preview-" + slug}>
            {slug === "build" ? <BuildAttachment /> : (
              <Artwork
                src="/media/week/checkout-audit.webp"
                width={1152}
                height={639}
                alt="Three checkout screens annotated on the audit board"
              />
            )}
            {slug === "audit" && <><BoardCursor name="Maya" /><BoardCursor name="Damir" /></>}
          </div>
        </Link>
      ))}
    </ProjectStages>
  );
}
