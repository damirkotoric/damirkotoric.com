// Solid, stepped faces with a lit top edge and a shaded extrusion.
const letters: Record<string, string[]> = {
  K: ["110011","110011","110110","111100","110110","110011","110011"],
  A: ["011110","110011","110011","111111","110011","110011","110011"],
  B: ["111110","110011","110011","111110","110011","110011","111110"],
  O: ["011110","110011","110011","110011","110011","110011","011110"],
  M: ["1100011","1110111","1111111","1101011","1100011","1100011","1100011"],
  "!": ["11","11","11","11","11","00","11"],
};

let width = 0;
let face = "";
for (const letter of "KABOOM!!") {
  const rows = letters[letter];
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/1+/g)) {
      const length = run[0].length * 4;
      face += `M${width + run.index * 4} ${y * 4}h${length}v4h-${length}Z`;
    }
  });
  width += (rows[0].length + 1) * 4;
}
width -= 4;

export function KaboomLogo({ className }: { className?: string }) {
  return (
    <svg viewBox={`-3 -2 ${width + 6} 37`} shapeRendering="crispEdges"
      role="img" aria-label="Kaboom!!" className={className}>
      <defs>
        <path id="kaboom-face" d={face} />
        <linearGradient id="kaboom-light" x2="0" y2="1">
          {["#fffde1","#fff1ad","#ffdf79","#ffbc48","#ff943d"].map((color, i) => {
            const edges = [0, 7, 39, 54, 82, 100];
            return [i, i+1].map(j => <stop key={j} offset={edges[j] + "%"} stopColor={color} />);
          })}
        </linearGradient>
      </defs>
      <g stroke="#180f29" strokeWidth="3.5" fill="#180f29">
        <use href="#kaboom-face" y="4.5" /><use href="#kaboom-face" y="2" /><use href="#kaboom-face" />
      </g>
      <use href="#kaboom-face" y="3" fill="#9a3240" />
      <use href="#kaboom-face" y="1.5" fill="#e25f38" />
      <use href="#kaboom-face" fill="url(#kaboom-light)" />
    </svg>
  );
}
