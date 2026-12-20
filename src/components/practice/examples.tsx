import { Ranking } from "./ranking";
import { Evidence } from "./evidence";
import { Comparison } from "./compare";
import { Listening } from "./listening";
import type { ProductKey } from "@/data/products";

export function Example({
  name,
  detail = false,
}: {
  name: Exclude<ProductKey, "stylespin"> | "brokerengine";
  detail?: boolean;
}) {
  if (name === "beamy") return <Listening detail={detail} />;
  if (name === "brokerengine")
    return (
      <div className="dk-wrap">
        <Comparison />
      </div>
    );
  return (
    <div className={"dk-wrap dk-example-stage example-" + name}>
      {name === "rankdat" ? <Ranking /> : <Evidence />}
    </div>
  );
}
