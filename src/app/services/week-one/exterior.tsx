import { Artwork } from "@/components/practice/artwork";
import { cabins, modelPhoto, type Design } from "./quoting";
import { exteriorAlt, layers, withOptions } from "./regions";

export function Exterior({ design, priority = false }: { design: Design; priority?: boolean }) {
  const { model, upgrades } = design;
  const loading = priority ? "eager" : "lazy";
  return (
    <span className="tn-exterior" key={model} role="img" aria-label={cabins[model].alt + exteriorAlt(upgrades)}>
      <Artwork src={modelPhoto(model)} width={1350} height={900} loading={loading}
        fetchPriority={priority ? "high" : "auto"} alt="" />
      {layers(model).map(({ option, points }) => (
        <Artwork key={option} src={withOptions(model)} loading={loading} width={1350} height={900} alt=""
          style={{
            clipPath: "polygon(" + points.map(([x, y]) => x + "% " + y + "%").join(",") + ")",
            opacity: upgrades.includes(option) ? 1 : 0,
          }} />
      ))}
    </span>
  );
}
