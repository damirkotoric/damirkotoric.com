import { ChevronDown, Flag, Hand } from "lucide-react";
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

export function ReviewEvidence({ showBrand = true }: { showBrand?: boolean }) {
  return (
    <div className="dk-inspector">
      {showBrand && <div className="dk-inspector-brand">
        <Artwork src="/media/donotstay-mark.png" alt="" width={24} height={24} />
        DoNotStay
      </div>}
      <div className="dk-stay-verdict">
        <div>
          <b>Questionable · 68/100</b>
          <h4>Live music until 11 pm</h4>
          <span>Based on 126 detailed reviews.</span>
        </div>
        <Hand aria-hidden="true" size={34} strokeWidth={1.7} />
      </div>
      <p>Guests loved the view and the evening jazz. If you’re an early sleeper, ask for a garden room away from the terrace.</p>
      <h4 className="dk-stay-flags"><Flag size={18} fill="currentColor" /> Red Flags</h4>
      <details>
        <summary>
          <b>Evening music</b>
          <span>Mentioned 12 times, last 5 days ago</span>
          <span className="dk-read-review">Read the review</span>
          <span className="dk-close-review">Hide the review</span>
          <ChevronDown aria-hidden="true" size={18} />
        </summary>
        <blockquote>“<mark>The trio played until eleven.</mark> Our garden room was quiet.”</blockquote>
      </details>
      <small>Sample listing with fictional guest reviews.</small>
    </div>
  );
}
