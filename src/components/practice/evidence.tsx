import { ArrowUpRightIcon, CaretDownIcon, FlagPennantIcon, HandPalmIcon } from "@phosphor-icons/react/dist/ssr";
import { Verdict } from "./verdict";
import { Artwork } from "./artwork";
import "./evidence.css";

/** Reproduce the sample and disclosure in the product tour. A native
 * summary keeps the underlying quote available on a static page. */
export function Evidence({ anchor }: { anchor?: string }) {
  return (
    <section className="dk-review-demo" aria-label="DoNotStay sample listing and review">
      <div className="dk-stay-example">
        <div className="dk-stay-heading">
          <div><h3>Seaside retreat</h3><span>Guest rating<span className="sr-only"> 9.2 out of 10</span> · Fictional hotel</span></div>
          <strong aria-hidden="true">9.2</strong>
        </div>
        <div className="dk-stay-view">
          <Artwork src="/media/donotstay-terrace.webp" alt="A terrace overlooking the water" width={780} height={652} />
        </div>
        <div className="dk-stay-room">
          <strong>Suite with balcony</strong>
          <span>23–25 May · 2 guests</span>
        </div>
      </div>
      <ReviewEvidence anchor={anchor} />
    </section>
  );
}

const score = 68;

export function ReviewEvidence({ showBrand = true, anchor }: { showBrand?: boolean; anchor?: string }) {
  return (
    <div className="dk-inspector" id={anchor}>
      {showBrand && <div className="dk-inspector-brand">
        <Artwork src="/media/donotstay-mark.svg" alt="" width={24} height={24} />
        DoNotStay’s verdict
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
          <span>AI analysis of 126 guest reviews.</span>
        </div>
      </Verdict>
      <p>Guests praised the sea views. A jazz trio plays on the terrace in the evenings.</p>
      <h4 className="dk-stay-flags"><FlagPennantIcon weight="fill" size={20} aria-hidden="true" /> Red Flags</h4>
      <details>
        <summary>
          <span className="dk-stay-issue">
            <b>Evening music <CaretDownIcon weight="bold" size={15} aria-hidden="true" /></b>
            <span className="dk-stay-severity">Moderate</span>
          </span>
          <span className="dk-stay-count">Mentioned in 12 of 126 reviews</span>
          <em>“The trio played until eleven.”</em>
          <span className="dk-read-review">Read the review</span>
          <span className="dk-close-review">Hide the review</span>
        </summary>
        <blockquote>“The trio played until eleven. <mark>Our garden room was quiet.</mark>”</blockquote>
      </details>
      <small>
        This example uses fictional reviews. The score of {score}/100 reflects the concerns DoNotStay found in the comments. A higher score means fewer serious concerns.{" "}
        <a href="https://donotstay.app/methodology" target="_blank" rel="noopener noreferrer">
          How DoNotStay weighs reviews <ArrowUpRightIcon aria-hidden="true" size={14} weight="bold" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </small>
    </div>
  );
}
