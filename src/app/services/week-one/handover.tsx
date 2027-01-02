import { Check, ChevronDown, CircleAlert } from "lucide-react";
import { initial, enquiry, processBatch, sample, standardRate, type Design } from "./quoting";

function check(change: Partial<Design>) {
  return processBatch([enquiry({ ...initial, ...change })], standardRate)[0];
}

export function Handover() {
  const exact = check({ budget: 183800 });
  const tight = check({ access: "tight" });
  const distance = check({ km: 301 });
  const original = sample[0];
  const [first, repeat, changed] = processBatch([original, { ...original, id: "test-repeat" }, { ...original, id: "test-change", model: "ridge" }], standardRate);
  const checks: [string, boolean][] = [
    ["First 50 km included", check({ km: 50 }).price.freight === 0],
    ["Only the extra kilometre charged at 51 km", check({ km: 51 }).price.freight === 40],
    ["No delivery figure beyond 300 km", distance.price.freight === null && distance.state === "access"],
    ["Restricted access holds the proposal", tight.state === "access" && tight.price.total === null],
    ["A cabin exactly on budget qualifies", exact.state === "ready" && exact.price.over === 0],
    ["Over budget by one dollar triggers a follow-up", check({ budget: 183799 }).state === "budget"],
    ["Identical requests get one reply", first.state === "ready" && repeat.state === "duplicate" && !repeat.reply],
    ["A new model from the same buyer stays in the inbox", changed.state !== "duplicate" && !!changed.reply],
  ];
  return (
    <details className="tn tn-checks">
      <summary><span>Pricing and sales checks</span><b>{checks.filter(([, ok]) => ok).length} of {checks.length} passed</b><ChevronDown /></summary>
      <p className="tn-fine">These checks use the original $40/km rate.</p>
      <ul>
        {checks.map(([label, ok]) => (
          <li key={label}>{ok ? <Check aria-label="Passed" /> : <CircleAlert aria-label="Failed" />}{label}</li>
        ))}
      </ul>
    </details>
  );
}
