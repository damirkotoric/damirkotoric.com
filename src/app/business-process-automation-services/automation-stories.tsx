import { Traffic } from "./traffic";
import { Heading } from "@/components/practice/heading";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import Link from "@/components/route-link";
import { Artwork } from "@/components/practice/artwork";
import { ReviewEvidence } from "@/components/practice/evidence";
import { filmSource, films, filmTime } from "@/data/films";
import { products } from "@/data/products";
import { RecyclingChart } from "./recycling-chart";

function RankdatStory() {
  return (
    <section className="dk-automation-story" id="rankdat" aria-labelledby="rankdat-title">
      <div>
        <p className="dk-eyebrow"><Link nearby href="/products/rankdat">Rankdat <ArrowRight size={16} /></Link></p>
        <Heading as="h2" id="rankdat-title">From spreadsheet to ranking.</Heading>
        <p>Rankdat used to need a list of countries already in order. Now I upload a spreadsheet. Rankdat checks the figures, flags any countries it can’t match and builds an interactive ranking.</p>
        <a className="dk-text-link" target="_blank" rel="noopener noreferrer" href={products.rankdat.url + "recycling-rate"}>
          See the full report on Rankdat <ArrowUpRight />
        </a>
      </div>
      <RecyclingChart />
    </section>
  );
}

function WeeklyReport() {
  return (
    <section className="dk-automation-story" id="weekly-report" aria-labelledby="report-title">
      <div>
        <p className="dk-eyebrow">My weekly traffic report</p>
        <h2 id="report-title">Three sites.<br />Three dashboards.<br /><span className="dk-brush">One report.</span></h2>
        <p>I built a script that pulls figures from Vercel, Google and Bing into one weekly report. When Beamy went from 27 visitors to 49, I knew which site to investigate first.</p>
        <p>Choose a site to compare two weeks from my December 2026 report.</p>
      </div>
      <Traffic />
    </section>
  );
}

const film = "evidence-in-ai-reviews";

function HotelStory() {
  return (
    <section className="dk-automation-story" id="hotel-reviews" aria-labelledby="hotel-title">
      <div>
        <p className="dk-eyebrow">Hotel reviews</p>
        <Heading as="h2" id="hotel-title">Would you stay here?</Heading>
        <p>I built <Link nearby href="/products/donotstay">DoNotStay</Link> to read hotel reviews for me. One click gives me a verdict. If it flags a problem like late-night music, I can check what the guest actually said.</p>
        <div className="dk-review-time">
          <p>Time to check reviews for one hotel</p>
          <span>Before</span><strong>10–20 minutes</strong>
          <span>Now</span><strong className="dk-brush">10 seconds</strong>
        </div>
        <div className="dk-actions">
          <a href={filmSource(film)} data-film-play={film} className="dk-button" aria-haspopup="dialog">
            <Play size={15} fill="currentColor" aria-hidden="true" />
            Watch video {filmTime(films[film].duration)}
          </a>
          <Link href={"/decisions/" + film} className="dk-text-link">How it works <ArrowRight /></Link>
        </div>
      </div>
      <div className="dk-report-demo dk-review-sample">
        <Artwork src="/media/donotstay-terrace.webp" alt="A hotel terrace overlooking the water" width={780} height={652} />
        <ReviewEvidence showBrand={false} />
      </div>
    </section>
  );
}

export function AutomationStories() {
  return (
    <div className="dk-wrap" id="case-studies">
      <RankdatStory />
      <WeeklyReport />
      <HotelStory />
    </div>
  );
}
