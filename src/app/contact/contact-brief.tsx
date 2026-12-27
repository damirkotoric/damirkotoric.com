"use client";

import { Heading } from "@/components/practice/heading";
import { useEffect, useState } from "react";
import { usePageQuery } from "@/hooks/use-page-query";
import Link from "@/components/route-link";
import { isServiceKey, services } from "@/data/services";
import type { Brief } from "@/lib/inquiry";
import { DetailLink } from "@/components/practice/detail-link";
import { Availability } from "@/components/practice/identity";
import { ProjectBrief } from "@/components/practice/brief";
import { useAssistantInputs } from "@/components/practice/assistant-session";
import { CopyEmail } from "@/components/practice/navigation";
import { BUILD_PRICE, MAINTENANCE_PRICE, PRICE, DAYS, NOTICE } from "@/data/offer";

export function ContactBrief() {
  const [choice, setChoice] = useState<Brief["service"]>();
  const requested = usePageQuery().get("service");
  const selected = choice ?? (isServiceKey(requested) ? requested : "unsure");
  const automation = selected === "automation";
  const { select } = useAssistantInputs();
  useEffect(() => { select(isServiceKey(selected) ? selected : undefined); }, [select, selected]);

  return (
    <div className="dk-wrap dk-contact">
      <div className="dk-contact-copy">
        <Availability />
        <Heading as="h1">Let’s work together.</Heading>
        <p className="dk-body-lead">
          {automation ? (
            <>Tell me which task takes up your team’s time. I’ll tell you <strong className="dk-brush">where I’d start</strong> and how long I think it’ll take.</>
          ) : (
            <>I join your team on a <strong className="dk-brush">monthly retainer</strong>. Send me a few lines about your product and I’ll tell you where I’d start.</>
          )}
        </p>
        <div className="dk-contact-terms">
          {automation ? (
            <p>
              <strong>{BUILD_PRICE}</strong> USD per month
              <span>Optional maintenance is {MAINTENANCE_PRICE} USD a month after launch.</span>
            </p>
          ) : (
            <p>
              <strong>{PRICE}</strong> USD per month
              <span>{DAYS}. After week one, {NOTICE}.</span>
            </p>
          )}
          <div className="dk-contact-resources">
            {automation
              ? <Link href={services.automation.path + "#pricing"}>What’s included</Link>
              : <DetailLink detail="trial">Trial terms</DetailLink>}
          </div>
        </div>
      </div>
      <div className="dk-contact-form">
        <ProjectBrief selected={selected} onSelect={setChoice} />
        <span className="dk-contact-or">or</span>
        <div className="dk-direct">
          <CopyEmail small linked />
        </div>
      </div>
    </div>
  );
}
