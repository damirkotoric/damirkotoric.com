import { sprites, type Sprite } from "./sprites";

export type Point = { x: number; y: number };
export const ink = "#251b17", paper = "#fff6e4", yellow = "#ffcf19";
const { sin, cos, PI, min, max } = Math;

// Keep both guns on the page as the aspect ratio changes. All positions,
// including the mouths of the barrels, are in CSS pixels.
export function layout(w: number, h: number, print: boolean) {
  const upright = w / h < 0.91 || (w <= 700 && w / h < 1.1);
  const u = min(w / (upright ? 975 : 1340), h / (print ? 730 : 870));
  const foot = (upright ? 0.821 : 0.803) * h;
  const ledge = (upright ? 0.794 : 0.773) * h;
  const captain = max(78 * u, w * 0.067);
  const gun = captain + (upright ? 220 : 236) * u;
  const fort = w - max(114 * u, w * 0.083);
  const enemy = fort - (upright ? 148 : 162) * u;
  const left = { x: gun + 67 * u, y: foot - 79 * u };
  const right = { x: enemy - 48 * u, y: ledge - 56 * u };
  const beach = h * (upright ? 0.905 : 0.918);
  const l = w * (upright ? 0.42 : 0.44), r = w * (upright ? 0.657 : 0.685);
  const quay = min(0.83, (h - beach) / (82 * u)) * u;
  return { w, h, u, upright, foot, ledge, captain, gun, fort, enemy, left, right, beach, l, r, quay };
}

export type Layout = ReturnType<typeof layout>;
export type Context = CanvasRenderingContext2D;

export function brush(c: Context, sheet: HTMLImageElement) {
  function stamp(id: Sprite, x: number, y: number, size: number, angle = 0, flip = false) {
    const [sx, sy, width, height, pivotX, pivotY] = sprites[id];
    c.save();
    c.translate(x, y);
    if (angle) c.rotate(angle);
    c.scale((flip ? -1 : 1) * size / 2, size / 2);
    c.drawImage(sheet, sx, sy, width, height, -pivotX, -pivotY, width, height);
    c.restore();
  }

  function line(color: string, weight: number, ...pts: number[]) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.stroke();
  }

  function dot(color: string, x: number, y: number, r: number) {
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fillStyle = color;
    c.fill();
  }

  return { c, stamp, line, dot };
}

export type Brush = ReturnType<typeof brush>;

// Stable pen marks. Moving the camera never shuffles the stars, pebbles or waves.
function fleck(n: number) {
  const x = sin(n * 28.975 + 0.83) * 19041.1;
  return x - Math.floor(x);
}

export function sky(b: Brush, g: Layout, t: number, pan: number, night: boolean, print: boolean) {
  const { c, dot, line, stamp } = b;
  const { w, h, u, upright } = g;
  const color = night ? paper : ink;
  c.save();
  if (night) {
    for (let i = 0; i < 115; i++) {
      const x = w * fleck(i + 61) + pan * 0.1, y = h * fleck(i) * 0.85;
      if (x > w * 0.21 && x < w * 0.79 && y < h * 0.62) continue;
      c.globalAlpha = 0.55 + 0.35 * sin(i + t * 0.92);
      dot(paper, x, y, (0.85 + fleck(i * 2)) * u);
    }
  }
  c.globalAlpha = 1;
  if (!upright && !print) {
    c.save();
    c.translate(w * 0.86 + pan * 0.19, h * 0.255);
    c.scale(u, u);
    if (night) {
      c.beginPath();
      c.arc(0, 0, 35, 0.18, Math.PI * 1.54);
      c.bezierCurveTo(-23, -11, 11, 22, 35, 6);
      c.fillStyle = paper;
      c.fill();
    } else {
      dot("#ffda61", 0, 0, 33);
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.stroke();
      for (let i = 0; i < 16; i++) {
        c.rotate(PI / 8);
        line(ink, 1.25 + fleck(i), 41, 0.4, 50 + 14 * fleck(i), 0);
      }
    }
    c.restore();
    c.globalAlpha = night ? 0.42 : 0.74;
    stamp("cloud", w * 0.9 + pan * 0.25 + 7 * sin(0.23 * t), h * 0.292, 0.78 * u);
    c.globalAlpha = 1;
    stamp("olive", -24 * u + pan, h * 0.224, 0.88 * u, 0.012 * sin(t * 0.92));
  }
  c.globalAlpha = night ? 0.82 : 0.7;
  const flock = (w * 0.745 + t * 9 * u) % (w + 195 * u) - 15 * u;
  const flight = h * (upright ? 0.675 : print ? 0.385 : 0.392);
  for (let i = 0; i < 3; i++) {
    const x = flock - i * 56 * u + pan * 0.42;
    if (!print && !upright && x > 0.29 * w && x < 0.71 * w) continue;
    const y = flight + (sin(0.97 * t + i) * 8 + [0, -26, 10][i]) * u;
    if (night) line(color, 1.5 * u, x - 12 * u, y, x, y + 7 * u, x + 11 * u, y - u);
    else stamp(sin(t * 4.5 + i) > 0 ? "gull" : "soar", x, y, (i === 1 ? 0.54 : 0.43) * u);
  }
  c.restore();
}

export function bay(b: Brush, g: Layout, t: number, pan: number, night: boolean) {
  const { c, line, stamp } = b;
  const { w, h, u, upright, beach, l, r } = g;
  const level = h * (upright ? 0.846 : 0.827);
  const mountain = min(u * 1.14, (level - h * 0.635) / 138);
  const x = w * (upright ? 0.544 : 0.588) + pan * 0.24, y = level - mountain * 136;
  const color = night ? paper : ink;
  c.save();
  c.globalAlpha = night ? 0.34 : 0.54;
  stamp("etna", x, y, mountain);
  c.save();
  c.translate(x, y);
  c.scale(mountain, mountain);
  c.beginPath();
  c.moveTo(2, 0);
  c.bezierCurveTo(3, -13, 37 + 8 * sin(t), -9, 24, -21);
  c.bezierCurveTo(11, -32, 49, -27, 42 + 6 * sin(t * 0.75), -38);
  c.bezierCurveTo(32, -49, 52 + 6 * sin(t * 0.87), -50, 69, -53);
  c.strokeStyle = color;
  c.lineWidth = 1.35;
  c.stroke();
  c.restore();
  c.globalAlpha = night ? 0.65 : 0.83;
  stamp("town", w * (upright ? 0.51 : 0.532) + pan * 0.45, level - 2, 0.695 * u);
  stamp("town", w * 0.726 + pan * 0.45, level + 1, 0.62 * u, 0, true);
  c.globalAlpha = night ? 0.68 : 0.5;
  line(color, max(0.72, u), 0, level + 2, w, level);
  for (let i = 0; i < 150; i++) {
    const dx = w * (0.275 + 0.48 * fleck(i)) + 3 * sin(i + t) * u + pan * 0.52;
    const dy = level + 7 * u + (h - level) * fleck(i + 307);
    line(color, (0.67 + fleck(i)) * u, dx, dy, dx + (5 + fleck(i + 36) * 32) * u, dy + 0.45);
  }
  c.globalAlpha = night ? 0.91 : 0.86;
  const journey = ((t * 0.012 + 0.613) % 1) * 0.62 + 0.2;
  stamp("ship", w * journey + pan * 0.67, level + (19 + sin(t * 2)) * u, 0.53 * u, 0.025 * sin(t * 1.81));
  c.globalAlpha = 1;
  const z = min((h - beach) / 80, (r - l) / 414);
  c.translate((l + r) / 2, beach + 2);
  c.scale((r - l + 8) / (412 * z), 1);
  stamp("bridge", 0, 0, z);
  c.restore();
}


function cliff(b: Brush, points: Point[], u: number, h: number, night: boolean, seed: number) {
  const { c, line, dot } = b;
  c.save();
  const start = points[0], end = points[points.length - 1];
  c.beginPath();
  c.moveTo(start.x, start.y);
  for (let i = 1; i < points.length; i++) {
    const { x, y } = points[i], prev = points[i - 1];
    const n = Math.ceil(Math.hypot(x - prev.x, y - prev.y) / (15 * u));
    for (let j = 1; j < n; j++) {
      const jitter = fleck(j + seed + i) - 0.5;
      c.lineTo(prev.x + ((x - prev.x) * j) / n + jitter * 3 * u,
        prev.y + ((y - prev.y) * j) / n + jitter * 4 * u);
    }
    c.lineTo(x, y);
  }
  c.lineTo(end.x, h + 6);
  c.lineTo(start.x, h + 6);
  c.closePath();
  c.fillStyle = night ? "#363145" : paper;
  c.fill();
  const color = night ? paper : ink;
  c.strokeStyle = color;
  c.lineWidth = max(2, 3 * u);
  c.stroke();
  c.clip();

  for (let j = 0; j < 164; j++) {
    const x = start.x + (end.x - start.x) * fleck(j + seed);
    const y = h - (h - min(start.y, end.y)) * fleck(j * 19 + seed);
    const radius = 0.65 + fleck(j + 37) * 1.6;
    if (j % 5) dot(color, x, y, radius * u);
    else {
      c.beginPath();
      c.ellipse(x, y, (radius + 3) * u, radius * 1.43 * u, cos(j), 0, PI * 2);
      c.lineWidth = 1.1 * u;
      c.stroke();
    }
  }
  // The strata follow the lip of each platform, even on a tall phone.
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], p = points[i];
    const count = Math.hypot(a.x - p.x, a.y - p.y) / (5 * u);
    for (let k = 0; k < count; k++) {
      const x = a.x + (k / count) * (p.x - a.x);
      const y = a.y + (k / count) * (p.y - a.y);
      const spread = fleck(k + seed + i);
      if (spread > 0.27) line(color, u * (1 + spread), x, y, x - 4 * u, y + (4 + 11 * spread) * u);
      if (k % 14 === 2) {
        line(color, 1.48 * u, x, y, x + 6 * u, y + 18 * u, x + 4 * u, y + 23 * u, x + 11 * u, y + 41 * u);
        line(color, 1.23 * u, x + 6 * u, y + 18 * u, x - 3 * u, y + 27 * u, x, y + 35 * u);
      }
    }
  }
  c.restore();
}

export function terrain(g: Layout) {
  const { w, u, captain, gun, enemy, foot, ledge, l, r, upright, beach, quay } = g;
  const p = (x: number, y: number) => ({ x, y });
  const cliffEdge = gun + 64 * u;
  const leftRamp = cliffEdge + min(43 * u, (l - cliffEdge) * 0.406);
  const ground = beach - (upright ? 0 : 5) * u;
  const bottom = beach + 72 * min((r - l) / 412, quay);
  const step = enemy - (upright ? 51 : 69) * u;
  const low = (step + r) / 2;
  const left = [
    p(-6, foot - 4 * u), p(captain, foot), p(gun + 15 * u, foot), p(cliffEdge, foot + 3 * u),
    p(cliffEdge + 6 * u, foot + 32 * u), p(leftRamp, ground), p(l, beach)
  ];

  const right = [
    p(r, beach), p(low - 6 * u, beach - 27 * u),
    p(low, ledge + 56 * u), p(low + 12 * u, ledge + 42 * u), p(step, ledge + 4 * u),
    p(enemy - 15 * u, ledge), p(w + 6, ledge)
  ];
  return { left, right, step, low, bottom, leftRamp, ground };
}

export function land(b: Brush, g: Layout, night: boolean) {
  const { stamp } = b;
  const { w, h, u, foot, ledge, l, r, upright, beach } = g;
  const { left, right, step, low, bottom, leftRamp, ground } = terrain(g);
  stamp("grove", low + 0.6 * (step - low), ledge + 52 * u, upright ? u * 0.57 : u * 0.85);
  cliff(b, [...left, { x: l - 16 * u, y: bottom },
    { x: l - (upright ? 50 : -18) * u, y: h + 5 }], u, h, night, 83);
  cliff(b, [{ x: r + (upright ? 49 : -25) * u, y: h + 4 },
    { x: r + 7 * u, y: bottom }, ...right], u, h, night, 39);
  if (!night) {
    stamp("root", 0.13 * w, foot, u * 0.98);
    stamp("root", w - 122 * u, ledge, u, 0, true);
  }
  if (!upright) {
    const scale = min(0.86 * u, (l - leftRamp) / 273);
    stamp("cafe", leftRamp + 71 * scale, ground + 2 * u, scale);
    stamp("scooter", l - 32 * scale, beach, scale * 0.92);
  }
  stamp("cactus", 3 * u, h + 8 * u, 0.73 * u);
  stamp("cactus", w - 29 * u, ledge + 1, 0.5 * u, 0.05, true);
  stamp("cactus", low + u * 7, beach - u * 16, u * 0.42, 0, true);
}

const barrel = Math.hypot(67, 36);

export function leftMuzzle(g: Layout, angle: number) {
  return { x: g.gun + cos(angle) * barrel * g.u, y: g.foot + (sin(angle) * barrel - 43) * g.u };
}

// Keep the wheel planted. Pivot only the barrel cut from the original ink drawing.
function pointGun(b: Brush, g: Layout, angle: number) {
  const { c, stamp } = b;
  c.save();
  c.translate(g.gun, g.foot - 43 * g.u);
  c.scale(g.u, g.u);
  c.save();
  c.beginPath();
  c.rect(-105, -69, 105, 135);
  c.moveTo(42.3, 0);
  c.arc(0, 0, 42.3, 0, PI * 2);
  c.clip();
  stamp("gun", 0, 43, 1);
  c.restore();
  c.rotate(angle + Math.atan2(36, 67));
  c.beginPath();
  c.rect(0, -67, 95, 78);
  c.clip();
  c.beginPath();
  c.rect(-100, -100, 200, 200);
  c.moveTo(41.8, 0);
  c.arc(0, 0, 41.8, 0, PI * 2, true);
  c.clip("evenodd");
  stamp("gun", 0, 43, 1);
  c.restore();
}

export type Actors = {
  time: number;
  kick: number;
  counter: number;
  alarm: boolean;
  taunt: boolean;
  duck: boolean;
  damage: number;
  shake: number;
  angle?: number;
  toppled: number;
  sunk: number;
};

export function actors(b: Brush, g: Layout, a: Actors) {
  const { stamp, line, dot } = b;
  const { u, captain, gun, foot, fort, ledge, enemy } = g;
  const { time: t, kick, counter, alarm, taunt, damage, shake, duck } = a;
  const recoil = (age: number) => age > 0 && age < 0.56 ? sin(PI * age / 0.56) : 0;
  const flinch = kick < 0.42 || duck;
  const rock = recoil(kick);
  const back = recoil(counter);
  stamp(flinch ? "ninoBrace" : taunt ? "ninoShock" : alarm ? "ninoAim" : "nino",
    captain + 113 * u, foot, u, 0.016 * sin(2.75 * t) - 0.055 * rock);
  stamp(flinch ? "baffoBrace" : taunt ? "baffoShock" : alarm ? "baffoAim" : "baffo",
    captain, foot, u, 0.012 * sin(t * 2.1) - 0.04 * rock);
  if (a.angle !== undefined) pointGun(b, g, a.angle);
  else stamp(rock > 0.3 ? "kick" : "gun", gun - 8 * rock * u, foot - 5 * rock * u, u, -rock * 0.056);
  // The ensign and its eyes travel with the surviving parapet.
  const x = fort + shake * u;
  const pole = x + 19 * u;
  const base = ledge + a.sunk * u;
  const top = base - 368 * u;
  b.c.save();
  b.c.beginPath();
  b.c.rect(0, 0, g.w, ledge + 2 * u);
  b.c.clip();
  line(ink, 6 * u, pole, base - 219 * u, pole + u, top);
  line(paper, 1.5 * u, pole - u, base - 219 * u, pole, top);

  const wave = sin(3.6 * t);
  const flag = a.toppled >= 0 ? "flagDown" : alarm ? "flagEye" : taunt ? "flagHa" :
    wave > 0.65 ? "flagUp" : wave < -0.65 ? "flagDown" : "flag";
  stamp(flag, pole - 1.5 * u, top + 5 * u, u, 0.023 * sin(t * 4.6));
  line(ink, 5.5 * u, pole + 0.79 * u, top + 5 * u, pole + 0.58 * u, top + 91 * u);
  line(paper, 1.5 * u, pole, top + 5 * u, pole, top + 91 * u);
  dot(ink, pole, top - 4 * u, 7.5 * u);
  dot(paper, pole - u, top - 5 * u, 4.35 * u);
  stamp(damage === 0 ? "fort" : damage === 1 ? "breach" : "ruin", x, base, u);
  b.c.restore();
  if (a.toppled >= 0) {
    // A blow sends both pieces tumbling. Leave them flat and seeing stars
    // for the whole disabled turn, then let the crew scramble back up.
    const t = a.toppled;
    const spin = min(1, t / 0.74), rise = min(1, max(0, (t - 5.95) / 0.55));
    const leap = 4 * spin * (1 - spin);
    const fall = spin - rise;
    const rotate = (id: "pirate" | "gun", x: number, lift: number, pivot: number, angle: number, size: number) => {
      b.c.save();
      b.c.translate(x, ledge - lift * u);
      b.c.rotate(angle);
      stamp(id, 0, pivot * u, size * u, 0, true);
      b.c.restore();
    };
    const head = fort - (99 - fall * 21) * u;
    rotate("pirate", head, 56 + 151 * leap - 24 * fall, 56, 2 * PI * spin + fall * PI * 0.5, 0.91);
    rotate("gun", enemy - 9 * u * fall, 30 + 89 * leap, 30, -PI * 2 * spin - fall * 0.83, 0.7);
    if (spin === 1 && rise === 0) {
      for (let i = 0; i < 3; i++) {
        const turn = t * 3.4 + i * 2 * PI / 3;
        b.c.save();
        b.c.translate(head + (21 + 45 * cos(turn)) * u, ledge - (94 + 9 * sin(turn)) * u);
        b.c.rotate(turn * 0.45);
        b.c.beginPath();
        for (let j = 0; j < 10; j++) {
          const radius = (j % 2 ? 4.6 : 11) * u;
          b.c.lineTo(cos(j * PI / 5) * radius, sin(j * PI / 5) * radius);
        }
        b.c.closePath();
        b.c.fillStyle = yellow;
        b.c.strokeStyle = ink;
        b.c.lineWidth = 2.5 * u;
        b.c.fill();
        b.c.stroke();
        b.c.restore();
      }
    }
    return;
  }
  stamp("pirate", fort - 99 * u, ledge, 0.91 * u, back * 0.13 + 0.021 * sin(t * 2.71), true);
  stamp(back > 0.3 ? "kick" : "gun", enemy + back * 7 * u, ledge - 3 * back * u, 0.7 * u, back * 0.08, true);
}
