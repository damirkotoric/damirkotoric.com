// A miniature, silent attract mode. All measurements are in art pixels.
// Camera layers behind these buildings come from the game's CityVista renderer.
type Point = { x: number; y: number };
type Side = 0 | 1;
const ink = "#110e24",
  cream = "#fff9cd",
  amber = "#ffc54e",
  orange = "#f8682f";
const { round, floor, min, max, sin, cos, PI } = Math;
const clamp = (x: number, low: number, high: number) => max(low, min(high, x));
const seed = (n: number) => {
  const x = sin(n * 78.233 + 12.9898) * 43758.5453;
  return x - floor(x);
};
const crew = [
  "    ######     ",
  "  ##wwwwyy##   ",
  " #wyyywyyyyo#  ",
  " #yyyywyyyyo#  ",
  "#oyyyyoyyyyo## ",
  "#oooooooooyyyy#",
  " #######bbbb## ",
  " #dddp#cwb#cb# ",
  " #dddp#bbb#bb# ",
  "  #ddppppppa#  ",
  "  ##dppppaa#   ",
  "  #rrrrrrrr#   ",
  "  #oyyobb#p#   ",
  "  #oyyobb#p#   ",
  "  #dddbbb##    ",
  "   #bb#bb#     ",
  "  #bbb#bbb#    ",
];
const wheel = [
  "  #####  ",
  " #eeeee# ",
  "#ebbbbbe#",
  "#ebyybbe#",
  "#ebywybe#",
  "#ebbybbe#",
  "#ebbbbbe#",
  " #eeeee# ",
  "  #####  ",
];
const cart = [
  "              #####  ",
  "             #wccc#  ",
  "           ##wwcbb#  ",
  "         ##wwwcbbbe# ",
  "       ##wwwwcbbee#  ",
  "     ##wwwcccbbe##   ",
  "   ##wwccccbbe##     ",
  "  #wcccccbbe##       ",
  " #ccbbbbbe##         ",
  " #bbbbbe##           ",
  "  ######             ",
];
function tools(c: CanvasRenderingContext2D) {
  function box(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(round(x), round(y), w, h);
  }
  function disc(x: number, y: number, r: number, col: string) {
    r = round(r);
    for (let j = -r; j <= r; j++) {
      const a = floor(Math.sqrt((r + 0.3) ** 2 - j * j));
      box(x - a, y + j, 2 * a + 1, 1, col);
    }
  }
  function line(x: number, y: number, X: number, Y: number, col: string, size = 1) {
    const n = max(1, round(max(Math.abs(X - x), Math.abs(Y - y))));
    for (let i = 0; i <= n; i++) box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, size, size, col);
  }
  function sprite(x: number, y: number, map: string[], colors: Record<string, string>) {
    for (let j = 0; j < map.length; j++)
      for (let i = 0; i < map[j].length; i++) {
        const col = colors[map[j][i]];
        if (col) box(x + i, y + j, 1, 1, col);
      }
  }
  function star(x: number, y: number, n: number, col: string) {
    box(x - n, y, n * 2 + 1, 1, col);
    box(x, y - n, 1, n * 2 + 1, col);
    if (n >= 3) box(x - 1, y - 1, 3, 3, col);
  }
  function glow(x: number, y: number, r: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return { box, disc, line, sprite, star, glow };
}
type Brush = ReturnType<typeof tools>;

function tenement(p: Brush, width: number, height: number, night: boolean, side: Side) {
  const { box, line } = p;
  const wall = night ? "#39365a" : "#713f50",
    lit = night ? "#74689a" : "#db7960";
  const pale = night ? "#9aaad7" : "#ffc482",
    shadow = night ? "#23233e" : "#382136";
  box(0, 0, width, height, shadow);
  box(0, 0, width - 7, height, wall);
  for (let i = 0; i < (height * width) / 39; i++) {
    const x = seed(197 + i) * width,
      y = seed(411 + i) * height;
    box(x, y, 3, 1, i % 4 ? "#20172f60" : "#ffb37144");
  }
  for (let row = 0; row < height; row += 21) {
    box(0, row + 5, width, 2, shadow);
    box(0, row + 4, width, 1, lit);
    for (let i = width - 18; i > 0; i -= 14) {
      const y = row + 9;
      const on = seed(i * 11 + side * 100 + row) < (night ? 0.68 : 0.32);
      box(i - 1, y - 1, 10, 14, shadow);
      box(i - 1, y - 2, 10, 1, lit);
      box(i, y, 8, 12, ink);
      box(i + 1, y + 1, 6, 9, on ? "#ff9458" : "#38334c");
      box(i + 1, y + 1, 6, 4, on ? "#ffe08b" : "#534666");
      box(i + 1, y + 5, 6, 1, ink);
      box(i + 4, y + 1, 1, 10, ink);
      box(i - 1, y + 12, 10, 1, lit);
      box(i - 1, y + 13, 10, 1, shadow);
      if (on) box(i + 1, y + 9, 3, 1, ink);
    }
  }
  box(width - 7, 1, 7, height, shadow);
  box(width - 7, 1, 1, height, lit);
  box(0, 0, width, 4, ink);
  box(0, 1, width, 1, pale);
  box(0, 2, width, 1, lit);
  for (let i = 0; i < 18; i++) {
    const x = width - 4 - i * 1.6;
    const end = floor((1 - i / 18) * seed(i + side) * 17);
    for (let y = 0; y < end; y += 2) {
      const k = seed(y * 72 + i);
      box(x + k * 3, y, 2, 2, y < 4 ? (k < 0.5 ? "#ffe87b" : "#aebc53") : k < 0.5 ? "#235051" : "#497c50");
    }
  }
  for (let y = 16; y < height; y += 21) {
    const x = width - 53;
    line(x, y, x + 21, y + 19, ink, 2);
    for (let a = 0; a < 28; a += 4) box(x - 3 + a, y, 1, 6, ink);
    box(x - 4, y, 29, 1, ink);
    box(x - 4, y + 5, 29, 2, ink);
  }
}
function reaction(p: Brush, x: number, y: number, age: number, palette: string) {
  if (age < 0 || age > 0.82) return;
  const v = y - round(5 * min(1, age * 9)) + round(max(0, age - 0.65) * 13);
  const { box } = p;
  box(x - 6, v - 8, 12, 15, ink);
  box(x - 7, v - 7, 14, 13, ink);
  box(x - 5, v - 7, 10, 13, cream);
  box(x - 6, v - 6, 12, 11, cream);
  box(x - 3, v + 6, 4, 3, ink);
  box(x - 2, v + 6, 2, 2, cream);
  box(x - 1, v - 5, 2, 5, palette);
  box(x - 1, v + 1, 2, 2, ink);
}
function players(
  p: Brush,
  side: Side,
  t: number,
  sinceShot: number,
  sinceHit: number,
  x: number,
  missed: boolean,
) {
  const { box, line, sprite, disc } = p;
  const paint = {
    "#": ink,
    w: cream,
    y: side ? "#ff6345" : "#ffcb36",
    o: side ? "#c52c42" : "#e37e27",
    d: "#783535",
    b: "#302442",
    e: "#746386",
    r: side ? "#6dfcff" : "#ff5b36",
    p: "#ffbf85",
    a: "#df794b",
    c: "#9edfeb",
  };
  const duck = sinceHit < 0.62,
    jump = !missed && sinceShot > 1.4 && sinceShot < 1.93;
  const up = jump ? -round(sin(((sinceShot - 1.4) / 0.53) * PI) * 5) : 0;
  const y = up + (duck ? 5 : sin(t * 3.1 + side) > 0.45 ? 1 : 0);
  const back = x - 20;
  for (let i = 0; i < 10; i++) {
    const v = round(sin(i * 0.6 + t * 6) * i * 0.2);
    box(back + 5 - i, y - 7 + v, 1, 2, paint.r);
    box(back + 5 - i, y - 5 + v, 1, 1, ink);
  }
  sprite(back, y - 17, crew.slice(0, 17 - max(0, y)), paint);
  if (jump) {
    line(back + 9, y - 5, back + 14, y - 10, ink, 3);
    box(back + 14, y - 11, 2, 3, cream);
  }
  if (duck) box(back + 7, y - 9, 6, 1, ink);
  const recoil = max(0, 1 - sinceShot / 0.26);
  sprite(x - 5 - round(4 * recoil), -15 + round(recoil * 2), cart, {
    ...paint,
    c: side ? "#ff8271" : "#a2e5fa",
    w: side ? "#ffdeb5" : cream,
  });
  box(x - 10, -5, 18, 4, ink);
  box(x - 8, -5, 14, 2, paint.o);
  sprite(x - 6, -9, wheel, paint);
  reaction(p, back + 8, y - 23, sinceHit - 0.28, "#e23d33");
  if (sinceShot < 0.18) {
    const r = round(6 * (1 - sinceShot / 0.18));
    disc(x + 15, -15, r + 2, orange);
    disc(x + 15, -15, r, cream);
    p.star(x + 16, -16, r + 4, cream);
  }
}
function cistern(p: Brush, x: number, y: number, night: boolean, side: Side, t: number) {
  const { box, line } = p;
  const shade = night ? "#453854" : "#8e5051",
    edge = night ? "#8a7aa3" : "#feac62";
  line(x - 7, y - 10, x + 7, y, ink, 2);
  line(x + 7, y - 10, x - 7, y, ink, 2);
  box(x - 8, y - 10, 2, 10, ink);
  box(x + 7, y - 10, 2, 10, ink);
  box(x - 10, y - 29, 21, 20, ink);
  box(x - 9, y - 29, 18, 17, shade);
  for (let n = -8; n < 10; n += 3) box(x + n, y - 28, 1, 17, n > 0 ? edge : "#563041");
  box(x - 9, y - 26, 19, 2, ink);
  box(x - 9, y - 16, 19, 2, ink);
  for (let i = 0; i < 7; i++) {
    box(x - 2 * i, y - 36 + i, i * 4 + 1, 1, ink);
    if (i > 1) box(x, y - 36 + i, 2 * i - 2, 1, i % 2 ? edge : shade);
  }
  box(x, y - 46, 1, 11, ink);
  for (let i = 0; i < 11; i++)
    box(x - i, y - 46 + sin(t * 5 + i * 0.54) * i * 0.17, 1, i > 8 ? 3 : 5, side ? "#ff4751" : "#ffce47");
}

type Shot = {
  from: Side;
  start: Point;
  end: Point;
  born: number;
  rise: number;
  manual: boolean;
  miss: boolean;
  type: number;
};
type Hit = Point & { born: number; type: number; manual: boolean };
const duration = 1.38;
function path(s: Shot, u: number) {
  const { start: a, end: b, rise } = s;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - 4 * rise * u * (1 - u) };
}
function streak(c: CanvasRenderingContext2D, p: Brush, s: Shot, u: number) {
  const { box, disc, glow, star } = p;
  const tint = s.manual ? "#83ffff" : s.from ? "#ff7188" : amber;
  for (let j = 26; j > 0; j--) {
    const k = u - j * 0.017;
    if (k < 0 || k > 1) continue;
    const { x, y } = path(s, k);
    c.globalAlpha = 1 - j / 27;
    if (j % 2 === 0) disc(x, y, j > 15 ? 1 : 2, s.from ? "#601845" : "#85324a");
    const a = round((sin(k * 56) * j) / 11);
    if (j % 2 === 0) disc(x, y - 1 + a * 0.45, j > 15 ? 0 : 1, j % 4 ? tint : cream);
    if (j % 3 === 0) box(x, y - a - 3, 1, 1, cream);
  }
  c.globalAlpha = 1;
  if (u > 1) return;
  const { x, y } = path(s, u);
  glow(x, y, 19, s.manual ? "#5befffaf" : "#ff7325c9");
  for (let j = 10; j > 0; j--) {
    const q = path(s, max(0, u - j * 0.0055));
    disc(q.x, q.y, round(4 - j * 0.34), j > 6 ? orange : tint);
  }
  disc(x, y, 4, ink);
  disc(x, y, 3, tint);
  disc(x, y, 2, cream);
  star(x - 1, y - 1, 2, "#ffffff");
}
// Script the spacing of the big beats. The debris and smoke have their own clocks.
function burst(c: CanvasRenderingContext2D, p: Brush, b: Hit, age: number) {
  const { disc, box, line, glow, star } = p;
  if (age < 0 || age > 1.85) return;
  const { x, y } = b;
  const size = b.type === 2 ? 1.3 : b.manual ? 0.9 : 1;
  const tint = b.manual ? "#54ecff" : amber;
  if (age < 0.65) {
    glow(
      x,
      y,
      48 * size,
      "#ff872f" +
        Math.floor(185 * (1 - age / 0.65))
          .toString(16)
          .padStart(2, "0"),
    );
    if (age < 0.28)
      for (let j = 0; j < 40; j++) {
        const angle = (j * PI) / 20,
          r = (6 + age * 114) * size;
        line(
          x + cos(angle) * r,
          y + sin(angle) * r,
          x + cos(angle + 0.12) * r,
          y + sin(angle + 0.12) * r,
          age < 0.18 ? cream : tint,
        );
      }
  }
  for (let i = 0; i < 14; i++) {
    const d = age - (i % 4) * 0.035;
    if (d < 0 || d > 1.6) continue;
    const k = seed(11 + i * 4),
      a = i * 2.4;
    const u = x + cos(a) * (k * 14 + 6) * min(1, d * 5) * size + d * 6;
    const v = y - 5 + sin(a) * (k * 13 + 2) * min(1, d * 5) * size - d * (13 + k * 12);
    const r = round((1 - d / 1.65) * (6 + k * 6) * min(1, d * 12) * size);
    if (r <= 0) continue;
    c.globalAlpha = min(1, 1.65 - d);
    disc(u, v, r + 1, d < 0.32 ? "#a23541" : "#392338");
    disc(u, v - 1, r, d < 0.29 ? orange : "#654158");
    disc(u + 1, v - 3, max(0, r - 2), d < 0.27 ? tint : "#ae7077");
    c.globalAlpha = 1;
  }
  if (age < 0.37) {
    const r = round(sin(Math.pow(age / 0.37, 0.63) * PI) * size * 17);
    disc(x, y - 5, r, orange);
    disc(x, y - 7, max(0, r - 2), tint);
    disc(x, y - 8, max(0, r - 5), cream);
    star(x, y - 7, r + 6, cream);
  }
  for (let i = 0; i < 35; i++) {
    const k = seed(i + 77),
      a = i * 2.399;
    const f = age * (46 + 74 * k) * size;
    const u = x + cos(a) * f,
      v = y - 4 - (sin(a) * 0.6 + 0.67) * f + 98 * age * age;
    if (age < 0.4 + k * 0.82) {
      const col = i % 3 ? (i % 2 ? tint : cream) : ink;
      if (i % 5 === 0) star(u, v, age < 0.4 ? 3 : 1, col);
      else if (i % 3 === 0) {
        box(u, v, 3, 3, col);
        box(u, v, 2, 1, "#bf6141");
      } else line(u, v, u + cos(a) * 4, v - sin(a) * 4, col);
    }
  }
}
function drawTrain(p: Brush, t: number, w: number, h: number) {
  const { line, box } = p;
  const y = h - round(h * 0.272);
  box(0, y, w, 4, ink);
  box(0, y, w, 1, "#bb6761");
  for (let x = 0; x < w; x += 17) {
    line(x, y + 4, x + 9, y + 12, ink, 2);
    line(x + 9, y + 12, x + 17, y + 4, ink, 2);
    box(x, y + 13, 17, 2, ink);
    box(x, y + 5, 2, 1, "#ffa654");
    if (x % 68 === 0) box(x, y + 14, 4, h - y, ink);
  }
  const lead = w * 0.8 - ((t * 36) % (w + 300));
  for (let i = 0; i < 4; i++) {
    const x = round(lead) + i * 49;
    if (x > w || x < -50) continue;
    box(x, y - 13, 47, 12, ink);
    box(x + 1, y - 14, 45, 2, "#f59863");
    box(x + 1, y - 11, 45, 8, "#5d405b");
    box(x + 1, y - 5, 45, 2, "#ec6a3e");
    for (let j = 0; j < 7; j++) {
      box(x + 2 + j * 6, y - 10, 5, 4, "#241931");
      box(x + 3 + j * 6, y - 10, 4, 3, j % 3 ? "#ffba61" : cream);
    }
    if (i === 0) {
      box(x - 1, y - 5, 2, 2, cream);
      p.glow(x - 1, y - 5, 9, "#ffd45aaa");
    }
  }
}
// A player-triggered burst makes its own constellation above the city.
function fireworks(p: Brush, x: number, y: number, t: number) {
  const colors = ["#ff76ad", "#56ffed", cream, "#ffb744"];
  for (let i = 0; i < 32; i++) {
    const f = i % 2 ? t - 0.12 : t;
    if (f < 0 || f > 1.17) continue;
    const a = (PI * i) / 16,
      r = (1 - Math.pow(1 - f / 1.17, 3)) * (i % 2 ? 26 : 43);
    const u = x + cos(a) * r,
      v = y + sin(a) * r + 22 * f * f;
    if (f < 0.8 || sin(f * 30 + i) > 0) p.star(u, v, f < 0.66 ? 2 : 1, colors[i % 4]);
  }
}

export function createDuel(canvas: HTMLCanvasElement) {
  let night = false,
    still = true;
  const ctx = canvas.getContext("2d")!;
  const p = tools(ctx);
  let w = 0,
    h = 0,
    t = 0,
    prev = 0,
    frame = 0,
    seq = 0,
    ready = 0,
    next = 0;
  let aim: Point | null = null;
  // During a volley, remember just the last tap. The marker stays visible until our turn.
  let queued: Point | null = null;
  let lastMiss = false;
  let hitsInRow = 0;
  const missed = [false, false];
  const duckAt = [-10, -10];
  let shots: Shot[] = [],
    hits: Hit[] = [];
  const roofs: HTMLCanvasElement[] = [];
  const shotAt = [-10, -10],
    hitAt = [-10, -10];
  const edge = (s: Side) => (s ? w : 0);
  const dir = (s: Side) => (s ? -1 : 1);
  const base = (s: Side) => round(h * (s ? 0.57 : 0.635));
  const offset = () => round(w * 0.189);
  const ledge = () => offset() + round(min(42, w * 0.092));
  function launch(from: Side, target?: Point, headStart = 0) {
    const other: Side = from ? 0 : 1;
    const start = { x: edge(from) + dir(from) * (offset() + 14), y: base(from) - 14 };
    const manual = !!target;
    const miss = !manual && !lastMiss && (seq === 1 || hitsInRow >= 3 || (seq > 1 && Math.random() < 0.32));
    lastMiss = miss;
    hitsInRow = miss ? 0 : hitsInRow + 1;
    const type = seq === 0 ? 0 : floor(Math.random() * 4);
    const long = miss && Math.random() < 0.55;
    const gap = ledge() + 12 + Math.random() * w * 0.12;
    const land = [ledge() - 4, offset() - 19, offset(), ledge() - 11][type] + (Math.random() - 0.5) * 5;
    // A long miss clears the water tower. A short miss falls into the street.
    const end = target ?? {
      x: edge(other) + dir(other) * (miss ? (long ? -18 : gap) : land),
      y: miss ? (long ? base(other) - 36 : h + 14) : base(other) - (type === 2 ? 7 : 1),
    };
    const born = t - headStart;
    const rise = target
      ? min(h * 0.34, max(0, min(end.y - 4, start.y - 3) * 0.8))
      : miss
        ? long
          ? h * 0.21
          : h * 0.33
        : h * (seq === 0 ? 0.363 : 0.22 + 0.17 * Math.random());
    shotAt[from] = born;
    missed[from] = miss;
    if (long) duckAt[other] = born + 0.83;
    shots.push({ from, start, end, rise, born, manual, miss, type });
    seq++;
    // Only a left turn may use the queued tap. Hold on the aftermath before handing over.
    ready = born + duration + 1.77;
    next = ready + 0.3 + Math.random() * 0.83;
  }
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = min(width / 208, height / 125, max(width / 390, height / 228));
    const cols = clamp(round(width / scale), 211, 680),
      rows = max(98, round((height * cols) / width));
    if (cols === w && rows === h) return;
    w = canvas.width = cols;
    h = canvas.height = rows;
    shots = [];
    hits = [];
    seq = 0;
    lastMiss = false;
    hitsInRow = 0;
    queued = null;
    duckAt.fill(-10);
    hitAt.fill(-10);
    shotAt.fill(-10);
    aim = null;
    scenery();
    launch(0, undefined, 0.61);
    paint();
  }
  function scenery() {
    for (const side of [0, 1] as const) {
      const sheet = document.createElement("canvas");
      sheet.width = ledge();
      sheet.height = h;
      tenement(tools(sheet.getContext("2d")!), ledge(), h, night, side);
      roofs[side] = sheet;
    }
  }
  function paint() {
    const { box, disc, star, glow } = p;
    ctx.clearRect(0, 0, w, h);
    drawTrain(p, t, w, h);
    for (const s of [0, 1] as const) {
      const y = base(s),
        x = offset(),
        d = dir(s),
        elapsed = t - hitAt[s];
      ctx.save();
      ctx.translate(edge(s), 0);
      ctx.scale(d, 1);
      const outer = max(6, x - 39);
      ctx.drawImage(roofs[s], 0, 0, outer + 2, h, 0, y + 9, outer + 2, h);
      box(0, y + 11, outer + 1, h, "#1e153d66");
      if (x > 57) cistern(p, outer / 2, y + 9, night, s, t);
      ctx.save();
      ctx.beginPath();
      ctx.rect(outer, y, ledge() - outer, h);
      ctx.clip();
      ctx.drawImage(roofs[s], 0, y);
      // Displace the edge in columns, then lift it back into place for the next rally.
      if (elapsed < 3.7) {
        for (let j = ledge() - 24; j < ledge(); j += 2) {
          const drop = round(
            (seed(j) * 8 + 15) *
              clamp((j - ledge() + 24) / 16, 0, 1) *
              min(1, elapsed * 8, (3.7 - elapsed) * 2),
          );
          ctx.clearRect(j, y, 2, drop);
          ctx.drawImage(roofs[s], j, 0, 2, h, j, y + drop, 2, h);
        }
      }
      ctx.restore();
      box(outer - 2, y, 4, h, ink);
      box(outer - 1, y, 1, h, "#965967");
      if (x >= 48) {
        box(outer + 5, y - 12, 4, 12, ink);
        box(outer + 4, y - 13, 6, 2, "#693c4f");
        for (let i = 0; i < 6; i++) {
          const k = (i * 0.173 + t * 0.34) % 1;
          ctx.globalAlpha = 0.48 * (1 - k);
          disc(outer + 7 - k * 8 + sin(k * 6) * 2, y - 14 - k * 24, 1 + k * 4, "#fff6dd");
        }
        ctx.globalAlpha = 1;
      }
      ctx.translate(0, y);
      const dodge = t - duckAt[s];
      players(p, s, t, t - shotAt[s], dodge >= 0 && dodge < 0.58 ? dodge : elapsed, x, missed[s]);
      if (seq % 2 === s && t > ready - 0.8) {
        const y = -26 + round(sin(t * 5));
        for (let i = 0; i < 4; i++) box(x - 15 + i, y + i, 7 - i * 2, 1, s ? "#ff6e59" : amber);
      }
      ctx.restore();
      // The nearest ledges catch the evening light.
      ctx.save();
      ctx.translate(edge(s), h);
      ctx.scale(d, 1);
      const cut = round(w * 0.14);
      for (let i = 0; i < cut; i++) {
        const v = round(seed(i + s * 81) * 5) + floor((cut - i) * 0.36);
        box(i, -v, 1, v, ink);
        box(i, -v - 1, 1, 2, i % 2 ? "#283542" : "#295357");
        if (seed(77 * i + s) < 0.32) box(i, -v - 2, 2, 1, night ? "#726889" : "#c3694e");
      }
      ctx.restore();
    }
    for (const s of shots) streak(ctx, p, s, (t - s.born) / duration);
    for (const b of hits) {
      const age = t - b.born;
      burst(ctx, p, b, age);
      if (b.manual) fireworks(p, b.x, b.y, age - 0.19);
    }
    // Slow, warm specks in the foreground move independently of the city.
    for (let i = 1; i <= 35; i++) {
      const v = (seed(i) * h + t * (3 + seed(i + 55) * 8)) % h;
      const x = seed(i + 99) * w + sin(i + t * 0.85) * 5,
        y = h - v;
      ctx.globalAlpha = min(1, v * 0.1, y * 0.04) * (0.52 + sin(t * 3 + i) * 0.37);
      if (i % 8 === 0) star(x, y, 2, cream);
      else box(x, y, 1, 1, amber);
    }
    ctx.globalAlpha = 1;
    if (queued) {
      const { x, y } = queued;
      glow(x, y, 13, "#33c7ffab");
      const r = 7 + round(sin(t * 6));
      for (let i = 0; i < 8; i++)
        box(x + cos((i * PI) / 4) * r - 1, y + sin((i * PI) / 4) * r - 1, 2, 2, "#88ffff");
      star(x, y, 3, cream);
    }
    if (aim && !still) {
      const x = aim.x,
        y = aim.y;
      glow(x, y, 10, "#1fd9ff99");
      for (const d of [-1, 1]) {
        box(x + d * 5, y - 1, 2, 3, ink);
        box(x - 1, y + d * 5, 3, 2, ink);
        box(x + d * 5, y, 2, 1, cream);
        box(x, y + d * 5, 1, 2, cream);
      }
      box(x, y, 1, 1, cream);
    }
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (document.hidden || now - prev < 1000 / 48 || !w) return;
    t += min(0.06, (now - prev) / 1000);
    prev = now;
    if (seq % 2 === 0 && queued && t >= ready) {
      launch(0, queued);
      queued = null;
    } else if (t >= next) launch((seq % 2) as Side);
    for (const s of shots)
      if (!s.miss && t >= s.born + duration && !hits.some((b) => b.born === s.born + duration)) {
        const side: Side = s.end.x > w / 2 ? 1 : 0;
        if (Math.abs(s.end.y - base(side)) < 22 && Math.abs(s.end.x - edge(side)) < ledge() + 10)
          hitAt[side] = t;
        hits.push({ ...s.end, born: s.born + duration, type: s.type, manual: s.manual });
      }
    shots = shots.filter((s) => t - s.born < duration + 0.65);
    hits = hits.filter((b) => t - b.born < 1.9);
    paint();
  }
  function locate(e: MouseEvent) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h };
  }
  function hover(e: PointerEvent) {
    if (!still && e.pointerType === "mouse") aim = locate(e);
  }
  function leave() {
    aim = null;
  }
  function play(e: MouseEvent) {
    if (still || !w) return;
    const pt = e.detail ? locate(e) : { x: w * 0.65, y: h * 0.38 };
    queued = pt;
  }
  const observer = new ResizeObserver(resize);
  resize();
  observer.observe(canvas);
  const button = canvas.parentElement!;
  canvas.addEventListener("pointermove", hover);
  canvas.addEventListener("pointerleave", leave);
  button.addEventListener("click", play);
  return {
    setDisplay(dark: boolean, freeze: boolean) {
      if (night !== dark) {
        night = dark;
        if (w) {
          scenery();
          paint();
        }
      }
      if (still === freeze) return;
      still = freeze;
      if (still) {
        cancelAnimationFrame(frame);
        if (aim) {
          aim = null;
          paint();
        }
      } else {
        prev = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    destroy() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", hover);
      canvas.removeEventListener("pointerleave", leave);
      button.removeEventListener("click", play);
    },
  };
}
