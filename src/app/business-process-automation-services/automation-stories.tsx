import { ArrowRight, ArrowUpRight, ChartNoAxesColumn, FileText, Play, Table2 } from "lucide-react";
import Link from "@/components/route-link";
import { Artwork } from "@/components/practice/artwork";
import { ReviewEvidence } from "@/components/practice/evidence";
import { filmSource, films, filmTime } from "@/data/films";
import { products } from "@/data/products";

// Top five of 39, from Rankdat's published OECD recycling series.
// The year of observation differs from the site's update date.
const recycling = [
  { code: "AUT", name: "Austria", rate: 59.03783 },
  { code: "DEU", name: "Germany", rate: 66.65406 },
  { code: "KOR", name: "South Korea", rate: 59.717825 },
  { code: "NLD", name: "Netherlands", rate: 56.89303 },
  { code: "SVN", name: "Slovenia", rate: 71.73706 },
];
const ranked = [...recycling].sort((a, b) => b.rate - a.rate);

function RankdatStory() {
  return (
    <section className="dk-automation-story" id="rankdat" aria-labelledby="rankdat-title">
      <div>
        <p className="dk-eyebrow"><Link nearby href="/products/rankdat">Rankdat <ArrowRight size={16} /></Link></p>
        <h2 id="rankdat-title">From spreadsheet to ranking.</h2>
        <p>My first version of Rankdat needed a list of countries already in order. Now I upload a spreadsheet. Rankdat checks the figures, ranks the countries and flags any names it can’t match before I publish.</p>
        <dl className="dk-ranking-totals">
          <div><dt>Published rankings</dt><dd>26</dd></div>
          <div><dt>Country entries</dt><dd>1,846</dd></div>
        </dl>
      </div>
      <figure className="dk-report-demo dk-recycling">
        <figcaption>Recycling rate</figcaption>
        <p>Top 5 of 39 countries · 2019</p>
        <fieldset>
          <legend className="sr-only">View recycling rates as</legend>
          <div className="dk-report-switch">
            <label><input type="radio" name="recycling" value="data" /><Table2 size={17} />Data</label>
            <label><input type="radio" name="recycling" value="ranking" defaultChecked /><ChartNoAxesColumn size={17} />Ranking</label>
          </div>
          <ol>
            {ranked.map(({ code, name, rate }) => (
              <li key={code}>
                <span>{name}</span>
                <i aria-hidden="true" style={{ width: rate + "%" }} />
                <strong>{rate.toFixed(1)}%</strong>
              </li>
            ))}
          </ol>
          <table>
            <thead><tr><th>Country code</th><th>Recycling rate (%)</th></tr></thead>
            <tbody>{recycling.map(({ code, rate }) => (
              <tr key={code}><th scope="row">{code}</th><td>{rate}</td></tr>
            ))}</tbody>
          </table>
        </fieldset>
        <a className="dk-text-link" target="_blank" rel="noopener noreferrer" href={products.rankdat.url + "recycling-rate"}>
          OECD data on Rankdat <ArrowUpRight />
        </a>
      </figure>
    </section>
  );
}

function WeeklyReport() {
  return (
    <section className="dk-automation-story" id="weekly-report" aria-labelledby="report-title">
      <div>
        <p className="dk-eyebrow">My weekly traffic report</p>
        <h2 id="report-title">Three sites.<br />Three dashboards.<br /><span className="dk-brush">One report.</span></h2>
        <p>I built a tool that pulls traffic figures from Vercel, Google and Bing into one weekly report. Google’s data arrives a few days late, so the tool compares the latest seven complete days with the seven before.</p>
      </div>
      <figure className="dk-report-demo dk-weekly">
        <ul aria-label="Websites in the report">
          <li><Artwork src="/icon.png" alt="" width={48} height={48} />My portfolio</li>
          <li><Artwork src="/images/mvp-montage/beamy-icon.webp" alt="" width={48} height={48} />Beamy</li>
          <li><Artwork src="/media/donotstay-mark.png" alt="" width={48} height={48} />DoNotStay</li>
        </ul>
        <svg viewBox="0 0 300 40" aria-hidden="true" fill="none" stroke="currentColor">
          <path d="M50 0v7q0 10 10 10h80q10 0 10 10M250 0v7q0 10-10 10h-80q-10 0-10 10M150 0v38" />
          <path d="M145 33l5 5 5-5" />
        </svg>
        <div>
          <h3><FileText /> Weekly traffic report</h3>
          <dl>
            <div><dt>Vercel</dt><dd>Visitors and page views</dd></div>
            <div><dt>Google</dt><dd>Search clicks and queries</dd></div>
            <div><dt>Bing</dt><dd>Search clicks and crawl issues</dd></div>
          </dl>
        </div>
      </figure>
    </section>
  );
}

const film = "evidence-in-ai-reviews";

function HotelStory() {
  return (
    <section className="dk-automation-story" id="hotel-reviews" aria-labelledby="hotel-title">
      <div>
        <p className="dk-eyebrow"><Link nearby href="/products/donotstay">DoNotStay <ArrowRight size={16} /></Link></p>
        <h2 id="hotel-title">Would you stay here?</h2>
        <p>I built DoNotStay to read hotel reviews for me. One click gives me a verdict. If it flags a problem like late-night music, I can check what the guest actually said.</p>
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
