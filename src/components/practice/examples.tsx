import { Ranking } from "./ranking";
import { Evidence } from "./evidence";
import { Listening } from "./listening";
import type { ProductKey } from "@/data/products";

export function Example({
  name,
  detail = false,
}: {
  name: Exclude<ProductKey, "stylespin">;
  detail?: boolean;
}) {
  if (name === "beamy") return <Listening detail={detail} product={detail} />;
  return (
    <div className={"dk-wrap dk-example-stage example-" + name}>
      {name === "rankdat" ? <Ranking /> : <Evidence anchor={detail ? "demo" : undefined} />}
    </div>
  );
}
