import type { ArticleKey } from "@/data/studies";
import { Listening } from "./listening";
import { Evidence } from "./evidence";
import { Ranking } from "./ranking";
import { DecisionExhibit } from "./decision-exhibits";

export function Exhibit({ slug }: { slug: Exclude<ArticleKey, "ar-inside-a-tomb"> }) {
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
          <Ranking story />
        </section>
      );
    case "camera-permission":
      return <DecisionExhibit type="permission" />;
    case "three-platforms-two-variants":
      return <DecisionExhibit type="platforms" />;
    case "testing-the-pay-button":
      return <DecisionExhibit type="checkout" />;
    case "one-sign-in-flow":
      return <DecisionExhibit type="collector" />;
    case "tree-test-or-first-click":
      return <DecisionExhibit type="testing" />;
  }
}
