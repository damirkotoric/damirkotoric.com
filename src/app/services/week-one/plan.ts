import { cabins, type Design } from "./quoting";

// Both the planner and the customer's PDF use this drawing. One metre = 100 drawing units.
export function plan({ model, upgrades }: Design) {
  const { width, length } = cabins[model];
  const w = length * 100;
  const h = width * 100;
  const deck = upgrades.includes("deck") ? 240 : 120;
  const ink = "#202e28";
  const paper = "#f7f5ee";
  const stone = "#dedbd0";
  const timber = "#dcc4a2";
  const fine = "#5c665e";
  const greens = "#a8bb9c";

  const box = (x: number, y: number, w: number, h: number, fill = paper, r = 0) =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + fill + '"/>';
  const circle = (x: number, y: number, r: number, fill = paper) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>';
  const path = (d: string, weight = 2, stroke = fine) =>
    '<path d="' + d + '" stroke="' + stroke + '" stroke-width="' + weight + '" fill="none"/>';
  const group = (x: number, y: number, content: string, angle = 0) =>
    '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ')">' + content + '</g>';
  const bed = box(-28, 0, 216, 10, timber) + box(0, 10, 160, 200, "#fafaf8", 5)
    + box(9, 17, 67, 38, paper, 6) + box(84, 17, 67, 38, paper, 6)
    + box(0, 64, 160, 146, "#ebe9dd", 5) + box(0, 160, 160, 39, greens) + circle(-24, 34, 19, timber) + circle(184, 34, 19, timber);
  const bath = box(0, 0, 195, 232, stone) + box(4, 4, 94, 96) + path("M4 4l94 96M98 4L4 100")
    + box(125, 0, 45, 62, paper, 19) + box(121, 1, 53, 16)
    + box(2, 116, 50, 114, timber) + box(10, 143, 34, 58, paper, 5)
    + path("M0 0v232h195v-19m0-82V0", 10, ink)
    + path("M195 131h-80a82 82 0 0 0 80 82");
  const kitchen = box(0, 0, 310, 59, timber) + box(15, 7, 64, 45, stone, 5) + circle(45, 29, 3)
    + box(162, 6, 64, 46, ink, 2) + circle(179, 18, 9, stone) + circle(179, 39, 9, stone)
    + circle(209, 18, 9, stone) + circle(209, 39, 9, stone) + box(246, 0, 64, 59, stone);
  const living = box(0, 0, 202, 88, stone, 12) + box(12, 12, 87, 71, paper, 9) + box(102, 12, 88, 71, paper, 9)
    + box(15, 10, 84, 18, stone, 7) + box(103, 10, 84, 18, stone, 7)
    + box(34, 126, 138, 55, timber, 21) + circle(151, 147, 13, greens);
  const dining = [-64, 64].map(x => box(x - 19, -17, 38, 34, stone, 9)).join("")
    + [-64, 64].map(y => box(-18, y - 17, 36, 34, stone, 9)).join("") + circle(0, 0, 54, timber) + circle(8, -6, 12, greens);
  const door = path("M0 0v-84a84 84 0 0 1 84 84");
  const glass = (x: number, y: number, size: number, angle = 0) =>
    group(x, y, box(0, -5, size, 10) + path("M0 0h" + size + "M" + size / 2 + " -5v10"), angle);

  const entry = (x: number, size: number) =>
    glass(x, h, size) + group(x + size / 2, h, path("M-96 9H90V-7H-96Z", 2, ink)
      + path("M-70 23H70m-11 -8 11 8-11 8", 2.5, ink));

  const layouts = {
    glen: group(65, 83, bed) + group(784, 14, '<g transform="scale(-1 1)">' + bath + '</g>') + group(267, 14, kitchen)
      + group(372, 198, dining) + glass(0, 43, 323, 90) + entry(35, 478),
    ridge: group(78, 14, bed) + group(353, 14, bath) + group(562, 14, kitchen)
      + path("M348 0V285m0 84v31", 10, ink) + group(348, 285, door, 90)
      + group(734, 210, dining) + group(919, 53, living) + circle(1094, 310, 34, ink)
      + glass(76, 0, 166) + entry(519, 411) + glass(w, 14, h - 28, 90),
    bay: group(84, 14, bed) + group(364, 14, bath) + group(655, 14, kitchen) + group(1356, 14, bed)
      + path("M359 0V310m0 84v106M1256 0V310m0 84v106", 11, ink)
      + group(359, 394, door, -90) + group(1256, 310, door, 90) + group(802, 264, dining)
      + group(1010, 54, living) + glass(65, h, 220) + entry(455, 710) + glass(1340, h, 212),
  };

  const top = upgrades.includes("solar") ? -152 : -78;
  const vw = w + (upgrades.includes("tank") ? 250 : 148);
  const vh = h + 272 - top;
  const size = w > 1200 ? 32 : 26;
  const dimensions = path("M0 -17v-36m0 18h" + w + "m0 -18v36M-17 0h-36m18 0v" + h + "m-18 0h36")
    + path("M" + (w + 13) + " " + h + "h40m-18 0v" + deck + "m-22 0h40")
    + box(w + 14, h + deck / 2 - 54, 44, 108, paper)
    + box(w / 2 - 60, -58, 120, 46, paper) + box(-56, h / 2 - 50, 44, 100, paper)
    + '<g font-size="' + size + '" fill="' + fine + '" stroke="none" text-anchor="middle" font-family="Arial, sans-serif">'
    + '<text x="' + w / 2 + '" y="-25">' + length + ' m</text>'
    + '<text transform="translate(' + (w + 45) + ' ' + (h + deck / 2) + ') rotate(-90)">' + deck / 100 + ' m</text>'
    + '<text transform="translate(-25 ' + h / 2 + ') rotate(-90)">' + width + ' m</text></g>';
  const patio = box(0, h, w, deck, "url(#deck)") + (deck > 120
    ? group(w * .63, h + 99, box(0, 0, 54, 62, paper, 6) + box(98, 0, 54, 62, paper, 6) + circle(76, 33, 17, timber)) : "");

  const tank = upgrades.includes("tank") ? group(w, h - 98,
    path("M0 -93h96v77", 6) + circle(96, 0, 72, stone) + circle(96, 0, 64)
    + circle(96, 0, 53, "#cbd9d8") + circle(96, 0, 13, fine)) : "";
  const solar = upgrades.includes("solar") ? group(w / 2 - 252, -130,
    Array.from({ length: 5 }, (_, i) => group(i * 54, 0, box(0, 0, 50, 36, "#405869", 3)
      + path("M0 18h50M17 0v36M33 0v36", 1, "#b5c6d5"))).join("")
    + '<text x="288" y="28" font-size="29" fill="' + ink + '" stroke="none" font-family="Arial">Solar &amp; battery</text>') : "";

  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-74 ' + top + ' ' + vw + ' ' + vh + '" width="' + vw + '" height="' + vh + '">'
    + '<defs><pattern id="deck" patternUnits="userSpaceOnUse" width="16" height="16"><rect width="16" height="16" fill="' + timber + '"/><path stroke="#aa9471" d="M0 0v16"/></pattern></defs>'
    + '<g stroke="' + fine + '" stroke-width="1.8" stroke-linejoin="round">' + patio
    + box(0, 0, w, h) + path("M0 0H" + w + "V" + h + "H0Z", 14, ink) + layouts[model] + dimensions + tank + solar
    + '</g></svg>';
  return { src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg), width: vw, height: vh };
}
