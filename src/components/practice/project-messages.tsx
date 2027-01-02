import type { ReactNode } from "react";
import { ProjectStages } from "./project-stages";
import { ArrowUpRight, Hash, Mail, Globe, Camera } from "lucide-react";
import { FULL_NAME } from "@/data/socials";
import Link from "@/components/route-link";
import { Artwork } from "./artwork";
import { LabelMark, Record, Sleeve } from "./record";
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

export function Channel({ name = "undertow", children }: { name?: string; children: ReactNode }) {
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

export function BriefMessage() {
  return (
    <Message at="10:42 AM">
      <p>I’d use the album page to draft the newsletter and Instagram post. If the record gets delayed, you only have to change the date once.</p>
      <p><span className="dk-mention">@Maya</span>, who signs off before anything goes out?</p>
    </Message>
  );
}

export function DesignMessage() {
  return (
    <Message at="2:16 PM">
      <p>I’ve put both pressings on one page so you can see each colour against the sleeve. How does it look on your phone?</p>
    </Message>
  );
}

export function LaunchMessage() {
  return (
    <Message at="11:20 AM">
      <p>Try pushing the release back to <b>21 May</b>. The shop and newsletter will pick up the new date. So will the Instagram artwork.</p>
    </Message>
  );
}

export const projectDays = [
  { id: "audit", name: "The brief", date: "Monday, 3 May", action: "See the brief", note: BriefMessage },
  { id: "prototype", name: "Album page", date: "Wednesday, 5 May", action: "Try the album page", note: DesignMessage },
  { id: "build", name: "Automation", date: "Friday, 7 May", action: "Try the automation", note: LaunchMessage },
];

function AttachmentPreview({ stage }: { stage: string }) {
  if (stage === "prototype") return (
    <div className="dk-mini-shop">
      <Record ember />
      <div><LabelMark /><strong>Undertow</strong>Mira Vale<span>Red vinyl · £28</span></div>
    </div>
  );
  if (stage === "build") return (
    <div className="dk-mini-release">
      <div><LabelMark /><b>Mira Vale</b><strong>Undertow</strong><span>Out 21 May</span></div>
    </div>
  );
  return (
    <div className="dk-mini-brief">
      <Sleeve />
      <div><strong>14 May</strong>
        <span><Globe /> Shop</span><span><Mail /> Newsletter</span><span><Camera /> Instagram</span>
      </div>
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
