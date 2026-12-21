import { CaretDownIcon, FlagPennantIcon, HandPalmIcon } from "@phosphor-icons/react/dist/ssr";
import { Verdict } from "./verdict";
import { Artwork } from "./artwork";
import "./evidence.css";

/** Reproduce the sample and disclosure in the product tour. A native
 * summary keeps the underlying quote available on a static page. */
export function Evidence() {
  return (
    <section className="dk-review-demo" aria-label="DoNotStay sample listing and review">
      <div className="dk-stay-example">
        <div className="dk-stay-heading">
          <div><h3>Seaside retreat</h3><span>Mediterranean coast · Beachfront</span></div>
          <strong aria-label="Hotel score 9.2 out of 10">9.2</strong>
        </div>
        <div className="dk-stay-view">
          <Artwork src="/media/donotstay-terrace.webp" alt="A terrace overlooking the water" width={780} height={652} />
          <Artwork src="/media/week/stay.webp" alt="A quieter room away from the terrace" width={640} height={542} />
        </div>
        <div className="dk-stay-room">
          <strong>Suite with balcony</strong>
          <strong>Garden room</strong>
          <span>23–25 May · 2 guests</span>
        </div>
      </div>
      <ReviewEvidence />
    </section>
  );
}

const score = 68;

export function ReviewEvidence({ showBrand = true }: { showBrand?: boolean }) {
  return (
    <div className="dk-inspector">
      {showBrand && <div className="dk-inspector-brand">
        <Artwork src="/media/donotstay-mark.png" alt="" width={24} height={24} />
        DoNotStay
      </div>}
      <Verdict score={score}>
        <div className="dk-stay-gauge" aria-hidden="true">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="10">
            <circle cx="50" cy="50" r="45" opacity=".15" />
            <circle cx="50" cy="50" r="45" pathLength="100" strokeLinecap="round" transform="rotate(-90 50 50)" />
          </svg>
          <HandPalmIcon weight="fill" />
        </div>
        <div>
          <b>Questionable · <span className="sr-only">{score}</span><span className="dk-stay-score" aria-hidden="true" />/100</b>
          <h4>Live music until 11 pm</h4>
          <span>Based on 126 detailed reviews.</span>
        </div>
      </Verdict>
      <p>Guests loved the view and the evening jazz. If you’re an early sleeper, ask for a garden room away from the terrace.</p>
      <h4 className="dk-stay-flags"><FlagPennantIcon weight="fill" size={20} aria-hidden="true" /> Red Flags</h4>
      <details>
        <summary>
          <span className="dk-stay-issue">
            <b>Evening music <CaretDownIcon weight="bold" size={15} aria-hidden="true" /></b>
            <span className="dk-stay-severity">Medium</span>
          </span>
          <span className="dk-stay-count">Mentioned 12 times, last 5 days ago</span>
          <em>“The trio played until eleven.”</em>
          <span className="dk-read-review">Read the review</span>
          <span className="dk-close-review">Hide the review</span>
        </summary>
        <blockquote>“<mark>The trio played until eleven.</mark> Our garden room was quiet.”</blockquote>
      </details>
      <small>Sample listing with fictional guest reviews.</small>
    </div>
  );
}
