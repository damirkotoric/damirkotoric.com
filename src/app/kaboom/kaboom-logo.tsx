// Each glyph has an individual baseline. The step up towards the centre gives
// the silhouette a slight arch without rotating the pixels off their grid.
const letters: Record<string, string[]> = {
  K: [
    "11100111",
    "11100111",
    "11101110",
    "11111100",
    "11111000",
    "11111100",
    "11101110",
    "11100111",
    "11100111",
  ],
  A: [
    "01111110",
    "11111111",
    "11100111",
    "11100111",
    "11111111",
    "11111111",
    "11100111",
    "11100111",
    "11100111",
  ],
  B: [
    "11111110",
    "11111111",
    "11100111",
    "11100111",
    "11111110",
    "11100111",
    "11100111",
    "11111111",
    "11111110",
  ],
  O: [
    "01111110",
    "11111111",
    "11100111",
    "11100111",
    "11100111",
    "11100111",
    "11100111",
    "11111111",
    "01111110",
  ],
  M: [
    "111000111",
    "111101111",
    "111111111",
    "111111111",
    "111010111",
    "111000111",
    "111000111",
    "111000111",
    "111000111",
  ],
  "!": ["1111", "1111", "1111", "1111", "1111", "0110", "0000", "1111", "1111"],
};

let width = 0;
const bars = new Map<string, number[]>();
let glints = "";
for (const [index, letter] of [..."KABOOM!!"].entries()) {
  const rows = letters[letter];
  const rise = [6, 3, 1, 0, 0, 2, 4, 6][index];
  for (let y = 0; y < 36; y++) {
    const row = rows[Math.floor(y / 4)];
    const above = rows[Math.floor(y / 4) - 1];
    for (const run of row.matchAll(/1+/g)) {
      const start = run.index * 4,
        length = run[0].length * 4;
      const shift = Math.floor((35 - y) / 8) + (index >= 6 ? Math.floor((35 - y) / 10) : 0);
      const x = width + start + shift;
      const key = x + "," + length;
      if (!bars.has(key)) bars.set(key, []);
      bars.get(key)!.push(y + rise);
      if (y % 4 === 0 && (!above || !above.includes("1"))) {
        glints += `M${x} ${y + rise}h${length}v1h-${length}Z`;
      }
    }
  }
  width += (rows[0].length + 1) * 4;
}
width -= 4;

// Merge equal adjacent scanlines before emitting the SVG.
function compact() {
  let result = "";
  for (const [key, ys] of bars) {
    const [x, w] = key.split(",");
    for (let i = 0; i < ys.length; i++) {
      const top = ys[i];
      while (ys[i + 1] === ys[i] + 1) i++;
      result += `M${x} ${top}h${w}v${ys[i] - top + 1}h-${w}Z`;
    }
  }
  return result;
}
const art = compact();
export function KaboomLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`-5 -3 ${width + 17} 57`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Kaboom!!"
      className={className}
    >
      <defs>
        <path id="kaboom-face" d={art} />
        <linearGradient id="kaboom-light" x2="0" y2="1">
          {["#fffbe1", "#ffefa6", "#ffdf69", "#ffbf40", "#ff9733", "#fa6535"].map((color, i) => {
            const edges = [0, 13, 36, 49, 68, 85, 100];
            return [i, i + 1].map((j) => <stop key={j} offset={edges[j] + "%"} stopColor={color} />);
          })}
        </linearGradient>
        <path
          id="kaboom-rays"
          d="M-25 22h9v2h7v2h-12v-2h-4zM-20 10h5v3h4v3h3v2h-6v-3h-4v-2h-2zM-18 36h4v-3h5v2h-2v2h-4v2h-3z"
        />
      </defs>
      <g fill="#ffb542">
        <use href="#kaboom-rays" />
        <use href="#kaboom-rays" transform={`translate(${width + 5} 0) scale(-1 1)`} />
      </g>
      <g stroke="#1a0d2e" strokeWidth="6" fill="#1a0d2e">
        <use href="#kaboom-face" y="8" x="-2" />
        <use href="#kaboom-face" y="4" x="-1" />
        <use href="#kaboom-face" />
      </g>
      <use href="#kaboom-face" y="6" x="-1" fill="#812043" stroke="#812043" strokeWidth="1" />
      <use href="#kaboom-face" y="3" fill="#d73830" stroke="#d73830" strokeWidth="1" />
      <use href="#kaboom-face" fill="url(#kaboom-light)" />
      <path d={glints} fill="#fffde2" />
    </svg>
  );
}
