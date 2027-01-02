import { extras, options, type Extra, type Model } from "./quoting";

// Each cabin uses two registered photographs. Clip the upgraded exposure at
// architectural edges so options stay independent, even in the printed estimate.
// Coordinates are measured on a 768 × 512 reference, then shared as percentages.
type Point = [number, number];
const regions: Record<Model, Record<Extra, Point[]>> = {
  glen: {
    deck: [[82,337],[160,343],[269,336],[286,290],[536,285],[544,326],[605,326],[677,327],[702,318],[768,326],[768,512],[82,512]],
    solar: [[270,104],[308,67],[598,113],[636,186],[289,132]],
    tank: [[591,178],[685,182],[696,320],[677,329],[602,329],[591,267]],
  },
  ridge: {
    deck: [[0,304],[67,323],[174,326],[205,287],[314,284],[369,298],[383,348],[407,355],[490,365],[489,430],[361,467],[354,512],[0,512]],
    solar: [[90,245],[152,195],[476,116],[399,205]],
    tank: [[552,218],[578,221],[580,259],[656,282],[656,363],[614,374],[553,365]],
  },
  bay: {
    deck: [[40,318],[125,334],[260,325],[287,286],[468,285],[490,315],[525,315],[532,278],[599,279],[610,312],[647,312],[686,315],[768,320],[768,512],[39,512]],
    solar: [[67,150],[154,147],[555,189],[650,218],[122,186]],
    tank: [[627,225],[661,224],[665,248],[695,259],[691,316],[650,314],[626,312]],
  },
};

export const withOptions = (model: Model) => "/media/week/" + model + "-options.avif";
export const layers = (model: Model) => options.map(option => ({
  option,
  points: regions[model][option].map(([x, y]) => [x / 7.68, y / 5.12] as Point),
}));
export function exteriorAlt(upgrades: Extra[]) {
  return upgrades.length ? " Options include " + upgrades.map(o => extras[o].toLowerCase()).join(", ") + "." : "";
}
