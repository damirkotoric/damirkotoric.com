// The KABOOM!! wordmark as pixel art: a 5x7 bitmap face, one <rect> per pixel,
// with a half-pixel drop shadow. crispEdges keeps every pixel sharp at any size.

const GLYPHS: Record<string, string[]> = {
  K: ["X...X", "X..X.", "X.X..", "XX...", "X.X..", "X..X.", "X...X"],
  A: [".XXX.", "X...X", "X...X", "XXXXX", "X...X", "X...X", "X...X"],
  B: ["XXXX.", "X...X", "X...X", "XXXX.", "X...X", "X...X", "XXXX."],
  O: [".XXX.", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
  M: ["X...X", "XX.XX", "X.X.X", "X.X.X", "X...X", "X...X", "X...X"],
  "!": ["X", "X", "X", "X", "X", ".", "X"],
};

const WORD = "KABOOM!!";
const GLYPH_HEIGHT = 7;
// Each bitmap pixel is drawn as 2x2 units so the shadow can sit half a pixel off.
const UNIT = 2;
const SHADOW = 1;
// Top rows yellow, lower rows orange: a hot, sunlit face.
const FACE_TOP = "#ffd23f";
const FACE_BOTTOM = "#ff9f1c";
const SHADOW_COLOR = "#8a1c12";

function layout() {
  const pixels: { x: number; y: number }[] = [];
  let cursor = 0;
  for (const char of WORD) {
    const rows = GLYPHS[char];
    rows.forEach((row, y) => {
      [...row].forEach((cell, x) => {
        if (cell === "X") pixels.push({ x: (cursor + x) * UNIT, y: y * UNIT });
      });
    });
    cursor += rows[0].length + 1;
  }
  return { pixels, width: (cursor - 1) * UNIT };
}

const { pixels, width } = layout();
const viewWidth = width + SHADOW;
const viewHeight = GLYPH_HEIGHT * UNIT + SHADOW;

export function KaboomLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Kaboom!!"
      className={className}
    >
      <g fill={SHADOW_COLOR}>
        {pixels.map(({ x, y }) => (
          <rect key={`s${x}-${y}`} x={x + SHADOW} y={y + SHADOW} width={UNIT} height={UNIT} />
        ))}
      </g>
      {pixels.map(({ x, y }) => (
        <rect
          key={`f${x}-${y}`}
          x={x}
          y={y}
          width={UNIT}
          height={UNIT}
          fill={y < 4 * UNIT ? FACE_TOP : FACE_BOTTOM}
        />
      ))}
    </svg>
  );
}
