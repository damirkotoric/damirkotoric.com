import type { EssayKey } from "@/data/decisions";
import { Listening } from "./listening";
import { Evidence } from "./evidence";
import { Ranking } from "./ranking";
import { DecisionExhibit } from "./decision-exhibits";

export function Exhibit({ slug }: { slug: Exclude<EssayKey, "ar-inside-a-tomb"> }) {
  switch (slug) {
    case "undo-audiobook-skips":
      return <Listening detail essay />;
    case "evidence-in-ai-reviews":
      return (
        <section className="dk-example-stage example-donotstay">
          <h2 className="sr-only">Read the evidence behind the hotel summary</h2>
          <Evidence />
        </section>
      );
    case "percentage-points":
      return (
        <section className="dk-example-stage example-rankdat">
          <h2 className="sr-only">Compare country data</h2>
          <Ranking />
        </section>
      );
    case "camera-permission":
      return <DecisionExhibit type="permission" />;
    case "three-platforms-two-variants":
      return <DecisionExhibit type="platforms" />;
    case "testing-the-pay-button":
      return <DecisionExhibit type="checkout" />;
    case "filters-in-a-busy-workflow":
      return <DecisionExhibit type="filters" />;
    case "one-sign-in-flow":
      return <DecisionExhibit type="authentication" />;
    case "semantic-colours":
      return <DecisionExhibit type="colour" />;
    case "after-the-last-entry":
      return <DecisionExhibit type="draw" />;
    case "tree-test-or-first-click":
      return <DecisionExhibit type="testing" />;
    case "right-to-left-layouts":
      return <DecisionExhibit type="direction" />;
  }
}
