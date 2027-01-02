import { Artwork } from "./artwork";
import "./record.css";

export function LabelMark() {
  return (
    <svg viewBox="0 0 36 26" width="36" height="26" fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
      {[0, 6, 12].map(y => <path key={y} transform={"translate(0 " + y + ")"} d="M1 11C8 11 8 3 15 3S22 11 28 11C31 11 33 9 35 7" />)}
    </svg>
  );
}

export function Sleeve({ large = false }: { large?: boolean }) {
  return (
    <span className="lt-sleeve">
      <Artwork src={large ? "/media/week/undertow.webp" : "/media/week/undertow-560.webp"}
        width={large ? 1254 : 560} height={large ? 1254 : 560} alt=""
        loading={large ? "eager" : "lazy"} fetchPriority={large ? "high" : undefined} />
      <span className="lt-cover-artist">Mira Vale</span>
      <span className="lt-cover-title">Undertow</span>
    </span>
  );
}

/** One sleeve and one pressing, shared by the shop, Slack attachments and page header. */
export function Record({ ember = false, large = false }: { ember?: boolean; large?: boolean }) {
  return (
    <span className="lt-record" data-ember={ember || undefined} aria-hidden="true">
      <span className="lt-vinyl">
        <span className="lt-label"><LabelMark /><span>Low Tide</span><small>Side A · 33⅓</small></span>
      </span>
      <Sleeve large={large} />
    </span>
  );
}
