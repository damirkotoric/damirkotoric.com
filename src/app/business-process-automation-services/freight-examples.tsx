import { CalendarDays, Check, CircleAlert, Mail, Sheet, Truck } from "lucide-react";

export const freightExamples = [
  <figure key="audit" className="freight-note freight-audit">
    <figcaption>Order #1048 · Delivery date</figcaption>
    <div>
      <span><Sheet /> Spreadsheet <b>12 May</b></span>
      <span><Truck /> Dispatch <b>12 May</b></span>
    </div>
    <em>Typed twice</em>
  </figure>,
  <figure key="prototype" className="freight-note freight-mail">
    <figcaption><Mail /> Order #1048</figcaption>
    <div>“Please deliver by <mark>12 May</mark>.”</div>
    <div><CalendarDays /> Delivery date <b>12 May</b></div>
  </figure>,
  <figure key="exception" className="freight-note freight-hold">
    <figcaption><CircleAlert /> Order #1048 on hold</figcaption>
    <b>Delivery address missing</b>
    <div>Ask the sender before dispatch.</div>
  </figure>,
  <figure key="parallel" className="freight-note freight-check">
    <figcaption>Order #1048 <span><Check /> Match</span></figcaption>
    <div><span>Current system</span><b>12 May</b> Booked</div>
    <div><span>New system</span><b>12 May</b> Test only</div>
  </figure>,
  <figure key="launch" className="freight-note freight-live">
    <figcaption>Today’s dispatch queue</figcaption>
    <div aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} />)}</div>
    <div><b>32 sent</b><b>8 for review</b></div>
  </figure>,
];
