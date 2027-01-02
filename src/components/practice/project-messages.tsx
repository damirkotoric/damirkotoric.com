import type { ReactNode } from "react";
import { ProjectStages } from "./project-stages";
import { ArrowUpRight, Hash, Check } from "lucide-react";
import { FULL_NAME } from "@/data/socials";
import Link from "@/components/route-link";
import { Artwork } from "./artwork";
import { TarnMark } from "./tarn-mark";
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

export function Channel({ name = "tarn-cabins", children }: { name?: string; children: ReactNode }) {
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

export function Message({ client = false, at, children }: { client?: boolean | string; at: string; children: ReactNode }) {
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
          {client && <span>{typeof client === "string" ? client : "Product lead"}</span>}
          <span>{at}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PricingMessage() {
  return (
    <Message at="11:18 AM">
      <p>I checked your last six quotes. Two came in <b>$8,800 short</b> between them. A third listed double the delivery fee.</p>
      <p>I’ve rebuilt the calculator. Open any quote to see where the figures differ.</p>
    </Message>
  );
}

export function WebsiteMessage() {
  return (
    <Message at="12:40 PM">
      <p>I’ve built the planner. Try adding solar to the two-bedroom cabin, then switch to the studio. It’ll keep your options and show how much you’d save, including delivery.</p>
    </Message>
  );
}

export function SalesMessage() {
  return (
    <Message at="11:35 AM">
      <p>I’ve connected the planner to the sales inbox. You can now turn a whole batch of enquiries into proposals and draft replies in one go. Any tricky deliveries go to logistics.</p>
    </Message>
  );
}

export const projectDays = [
  { id: "audit", name: "Pricing audit", date: "Monday, 3 May", action: "Check the quotes", note: PricingMessage },
  { id: "prototype", name: "Cabin builder", date: "Wednesday, 5 May", action: "Design a cabin", note: WebsiteMessage },
  { id: "build", name: "Sales automation", date: "Friday, 7 May", action: "Run the batch", note: SalesMessage },
];

function AttachmentPreview({ stage }: { stage: string }) {
  if (stage === "build") return (
    <div className="dk-mini-inbox">
      <div><TarnMark /><strong>Sales inbox</strong>
        <span><i />Proposals</span><span><i />Site checks</span><span><i />Follow-ups</span>
      </div>
      <div className="dk-mini-pdf">
        <Artwork src="/media/week/bay-small.webp" alt="" width={498} height={332} />
        <span>TC-105 / ESTIMATE</span><strong>Bay</strong><b>$288,200 <Check /></b>
      </div>
    </div>
  );
  const shop = stage === "prototype";
  return (
    <div className="dk-mini-tarn">
      <Artwork src="/media/week/ridge-small.webp" alt="" width={498} height={332} />
      <TarnMark />
      <strong>Ridge</strong>
      {shop ? (
        <div className="dk-mini-plans">
          <Artwork src="/media/week/glen-small.webp" alt="" width={498} height={332} />
          <Artwork src="/media/week/ridge-small.webp" alt="" width={498} height={332} />
          <Artwork src="/media/week/bay-small.webp" alt="" width={498} height={332} />
        </div>
      ) : (
        <div className="dk-mini-quote">
          <span>MIENA / ESTIMATE</span>
          <div>Ridge <b>$169,000</b></div>
          <div>Deck <b>$12,000</b></div>
          <div>Delivery <b>$4,800</b></div>
          <div>Total <b>$185,800</b></div>
        </div>
      )}
    </div>
  );
}

/** Every preview links to the same message and attachment in the sample channel. */
export function ProjectPreview({ prototype = false }: { prototype?: boolean }) {
  return (
    <ProjectStages initial={prototype ? 1 : 0}>
      {projectDays.map(({ id, date, note: Note, action }) => (
        <Link
          key={id}
          href={"/services/week-one#" + id}
          className="dk-thread-preview"
          nearby
          aria-label={action + " in the sample project"}
        >
          <Channel>
            <Day>{date}</Day>
            <Note />
            <span className="dk-attachment-action">{action} <ArrowUpRight size={16} aria-hidden="true" /></span>
          </Channel>
          <div className="dk-message-preview" aria-hidden="true">
            <AttachmentPreview stage={id} />
          </div>
        </Link>
      ))}
    </ProjectStages>
  );
}
