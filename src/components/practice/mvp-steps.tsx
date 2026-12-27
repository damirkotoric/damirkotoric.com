import { services } from "@/data/services";
import { Channel, Day, Message } from "./project-messages";

const conversations = [
  <>
    <Message client at="9:14 AM">
      <p>When someone cancels a class, I text everyone on the waitlist. Sometimes two people turn up for the same spot.</p>
    </Message>
    <Message at="9:21 AM">
      <p>Let’s start with one studio. We’ll offer the spot to the first person in line and give them ten minutes to claim it.</p>
    </Message>
  </>,
  <>
    <Message at="2:16 PM">
      <p><span className="dk-mention">@Maya</span> I’ve sent you the test build. Cancel a spot in Friday’s class and check your phone.</p>
    </Message>
    <div className="dk-waitlist-preview">
      <span>Friday pilates · 7 am</span>
      <strong>A spot just opened up.</strong>
      <span>It’s yours until 2:26 pm.</span>
    </div>
    <Message client at="2:28 PM">
      <p>I let the offer expire. Sam got the text and my link stopped working. Perfect.</p>
    </Message>
  </>,
  <>
    <Message at="8:03 AM">
      <p>We’re live at the first studio. You can see who claimed each spot and how many went unfilled.</p>
    </Message>
    <Message client at="8:12 AM">
      <p>We just filled our first cancellation while I was teaching 🎉</p>
    </Message>
  </>,
];

export function MvpSteps() {
  return (
    <ol className="dk-mvp-steps">
      {services.mvp.steps.map(([heading, body], index) => (
        <li key={heading}>
          <div>
            <span aria-hidden="true">0{index + 1}</span>
            <h3>{heading}</h3>
            <p>{body}</p>
          </div>
          <Channel name="waitlist">
            <Day>{["Week 1 · Monday", "Week 1 · Thursday", "Week 4 · Pilot launch"][index]}</Day>
            {conversations[index]}
          </Channel>
        </li>
      ))}
    </ol>
  );
}
