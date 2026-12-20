import type { CSSProperties, ReactNode } from "react";
import { Plus } from "lucide-react";
import { Artwork } from "@/components/practice/artwork";
import { WorkflowFilm } from "./workflow-film";
import { EstimateButton, LegacyIndustryLink } from "./time-estimate";
import { BUILD_PRICE } from "@/data/offer";
import { dailyStaffing, dollars, formatPeople, industryExamples, monthlySaving, number, workdays, type Workflow } from "@/data/workflows";
import { automationReturn } from "@/lib/automation";

function CaseStudy({ item }: { item: Workflow }) {
  const { id, industry, task, unit, volume, before, after, rate } = item;
  const { hours, value } = monthlySaving(volume, before - after, rate);
  const { roundedMonths } = automationReturn(value);
  const staff = item.review && dailyStaffing(volume, before, after, item.review.hoursPerPerson);
  const ratio = staff ? staff.peopleAfter / staff.peopleBefore : after / before;

  return (
    <article
      data-industry={id}
      id={id}
      aria-labelledby={id + "-title"}
      className={item.film ? "dk-scenario dk-scenario-wide" : "dk-scenario"}
      style={{ "--after": (ratio * 100) + "%" } as CSSProperties}
    >
      {item.film && <WorkflowFilm id={id} industry={industry} />}
      <div className="dk-scenario-copy">
        {!item.film && <Artwork src={"/images/automation/ink-" + id + ".webp"} alt="" className="dk-scenario-sketch" />}
        <p className="dk-scenario-name">{industry} — {task}{staff && " example"}</p>
        <h3 id={id + "-title"}>{item.title}</h3>
        <p>{item.action}</p>
      </div>
      <div className="dk-scenario-math">
        <div className="dk-scenario-compare" data-staffing={staff ? "" : undefined}>
          <p><span>By hand</span><strong>{staff ? formatPeople(staff.peopleBefore) : before + " min"}</strong></p>
          <p><span>Automated</span><strong>{staff ? formatPeople(staff.peopleAfter) : after + " min"}</strong></p>
        </div>
        <div className="dk-scenario-total">
          <p><strong>{number.format(Math.round(hours))} hr</strong>back per month</p>
          <p><strong>{dollars.format(value)}</strong>in staff time</p>
          <p><strong>{roundedMonths} mo</strong>to break even</p>
        </div>
        <EstimateButton item={item} />
        <p className="dk-scenario-note">
          {item.review
            ? item.review.hoursPerPerson + " hours per person a day, " + workdays + " days a month"
            : number.format(volume) + " " + unit + " a month"} at {dollars.format(rate)}/hr.
        </p>
      </div>
    </article>
  );
}

export function WorkflowExamples({ children }: { children?: ReactNode }) {
  return (
    <section className="dk-workflows dk-wrap" id="example" aria-labelledby="workflow-heading">
      <LegacyIndustryLink />
      {/* Reverse the ink on dark paper while keeping the highlighter yellow. */}
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="dk-ink-on-dark" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="
               .10 0 -1.10 0 1
              -.05 0  -.95 0 1
              -.80 0  -.20 0 1
                 0 0     0 1 0" />
          </filter>
        </defs>
      </svg>
      <div className="dk-industry-heading">
        <h2 id="workflow-heading">Where does work pile up?</h2>
        <p>Try these 12 examples with your own numbers. See how much work disappears, who you still need and when the time saved could cover the {BUILD_PRICE} build.</p>
      </div>
      <div className="dk-scenarios">
        {industryExamples.slice(0, 6).map((item) => <CaseStudy key={item.id} item={item} />)}
      </div>
      {children}
      <div className="dk-scenarios">
        {industryExamples.slice(6).map((item) => <CaseStudy key={item.id} item={item} />)}
      </div>
      <details className="dk-breakdown dk-scenario-basis">
        <summary>How I estimated the savings <Plus size={17} aria-hidden="true" /></summary>
        <p>These are sample workloads. I used 20 working days a month, or 30 days for the shop and hotel. The times are averages across all cases. Zero means nobody has to do that particular step. For returns, that’s sending the confirmation. Staff still inspect the goods.</p>
        <p>In the freight billing example, 360 deliveries at 10 minutes each take 60 staff hours a day. If 5% need a 20-minute check, that drops to 6 hours. I’d test your busiest days, check for missed or duplicate invoices and agree on backup cover before changing the team.</p>
        <p>For comparison, <a href="https://www.uipath.com/resources/automation-case-studies/polaris-transforms-cross-border-logistics-with-ai-automation">Polaris</a> reports cutting order entry from 15–20 minutes to about two. <a href="https://www.uipath.com/resources/automation-case-studies/document-understanding-reduces-thermo-fisher-scientific-invoice-process">Thermo Fisher</a> reports a 70% reduction in invoice processing time. Both examples come from case studies published by their software vendor, UiPath.</p>
        <p>I based hourly costs on <a href="https://www.bls.gov/oes/tables.htm">US median wages by occupation</a> and <a href="https://www.bls.gov/news.release/ecec.t06.htm">benefit costs for small employers</a>. For permits, I used <a href="https://www.bls.gov/news.release/ecec.t03.htm">state and local government staff costs</a>.</p>
        <p>Break-even is the number of months of use it takes for the value of that time to cover the build. It excludes software and optional maintenance. Your payroll may stay the same.</p>
      </details>
    </section>
  );
}
