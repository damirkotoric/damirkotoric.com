import { leftMuzzle, terrain, type Layout, type Point } from "./sicilia";

const { abs, atan2, ceil, hypot, max, min, sqrt } = Math;
const clamp = (value: number, low: number, high: number) => max(low, min(high, value));
export type Side = "left" | "right";
export type Shot = {
  from: Side;
  start: number;
  duration: number;
  target: Point;
  height: number;
  angle?: number;
  volley?: number;
};
export type Contact = "battery" | "wall" | "flag" | "sand" | "water";
type Strike = { at: Point; hit: Contact };

export function muzzle(g: Layout, shot: Shot) {
  return shot.angle === undefined ? g[shot.from] : leftMuzzle(g, shot.angle);
}

// Flight and the sight always trace the same curve. Positions returned in CSS pixels.
export function position(g: Layout, shot: Shot, part: number): Point {
  const gun = muzzle(g, shot);
  return {
    x: gun.x + (shot.target.x * g.w - gun.x) * part,
    y: gun.y + (shot.target.y * g.h - gun.y) * part - 4 * shot.height * g.h * part * (1 - part),
  };
}

export function aim(g: Layout, from: Side, at: Point, now: number, volley?: number): Shot {
  const d = abs(g[from].x / g.w - at.x);
  // Keep the curvature independent of pointer Y. Otherwise moving up can
  // decrease the arc enough to point the first few dots *down*.
  const height = min(g.upright ? 0.17 : 0.12, (g.upright ? 0.25 : 0.22) * d + 0.022);
  const angle = volley === undefined && from === "left"
    ? clamp(atan2((at.y - 4 * height) * g.h - g.foot + 43 * g.u, at.x * g.w - g.gun), -1.48, 0)
    : undefined;
  return {
    from, start: now, target: at, volley, angle,
    duration: clamp(0.83 + d * 1.45, 0.94, 2.3), height,
  };
}

// Press anywhere. Pull back against the intended shot, as on the Mac.
// The distance to the other gun sets the scale, so a phone and a wide
// desktop both have a useful range. A long pull can overshoot the island.
export function sling(g: Layout, anchor: Point, cursor: Point, now: number): Shot | null {
  const dx = (anchor.x - cursor.x) * g.w;
  const dy = (cursor.y - anchor.y) * g.h;
  const distance = hypot(dx, dy);
  if (distance < 6) return null;
  const power = min(1, distance / clamp(min(g.w, g.h) * 0.265, 92, 220));
  const angle = -clamp(atan2(dy, dx), 0.04, 1.49);
  const gun = leftMuzzle(g, angle);
  const span = g.enemy - g.left.x;
  const drop = min(0.74 * span, g.h * 0.56);
  const speed = (0.14 + 0.86 * power) * sqrt(span * drop / 0.26);
  const vx = speed * Math.cos(angle), vy = speed * Math.sin(angle);
  // Terminate either just beyond the frame or at beach level. Contact
  // with the cliff, gun, gunner, masonry or flag cuts the flight short.
  const end = min((g.w + 24 * g.u - gun.x) / vx,
    (sqrt(vy * vy + 4 * drop * (g.beach - gun.y)) - vy) / (2 * drop));
  return {
    from: "left", start: now, angle, duration: max(0.42, end * 1.48),
    target: { x: (gun.x + vx * end) / g.w, y: (gun.y + (vy + drop * end) * end) / g.h },
    height: drop * end * end / (4 * g.h),
  };
}

function enemyAt(g: Layout, p: Point, sunk: number, down: boolean): Contact | null {
  const { u, fort, ledge, enemy } = g;
  const x = (p.x - fort) / u, up = (ledge - p.y) / u, gun = (p.x - enemy) / u;
  const pad = max(9, 5 / u);
  // Relative to the pivots used by actors(), including the width of the ball.
  if (up >= -pad) {
    if (!down && abs(x + 99) <= 34 + pad && up <= 115 + pad) return "battery";
    if (!down && abs(gun) <= 31 + pad && up <= 59 + pad) return "battery";
    if (!down && gun >= -54 - pad && gun < -25 && abs(up - (28 - gun * 0.55)) <= 12 + pad) return "battery";
    if (down && gun >= -42 - pad && x <= -37 + pad && up <= 66 + pad) return "battery";
    if (abs(x) <= 76 + pad && up <= 231 - sunk + pad) return "wall";
    if (abs(x - 19) <= 3 + pad && up <= 372 - sunk + pad) return "flag";
    if (x >= -134 - pad && x <= 21 + pad && up >= 276 - sunk - pad && up <= 370 - sunk + pad) return "flag";
  }
  return null;
}

// Sweep each frame, including the very last fraction before landing.
// Testing only the click or the final position misses shots travelling
// through a target, especially when the tab is rendering slowly.
export function contact(g: Layout, shot: Shot, sunk: number, down: boolean,
  from = 0, to = 1): Strike | null {
  if (shot.from !== "left" || shot.volley !== undefined) return null;
  const gun = muzzle(g, shot);
  const speed = abs(shot.target.x * g.w - gun.x) + abs(shot.target.y * g.h - gun.y) + 4 * shot.height * g.h;
  const steps = max(1, ceil((to - from) * speed / max(2.5, 6 * g.u)));
  const shore = terrain(g);
  for (let i = 1; i <= steps; i++) {
    const p = position(g, shot, from + (to - from) * i / steps);
    let hit = enemyAt(g, p, sunk, down);
    if (!hit && p.y >= min(g.foot, g.ledge) - 7 * g.u) {
      if (p.x > g.l && p.x < g.r) {
        if (p.y >= g.beach - 4 * g.u) hit = "water";
      } else {
        const edge = p.x <= g.l ? shore.left : shore.right;
        for (let j = 1; j < edge.length; j++) {
          const a = edge[j - 1], b = edge[j];
          if (p.x < a.x || p.x > b.x) continue;
          if (p.y >= a.y + (b.y - a.y) * (p.x - a.x) / (b.x - a.x) - 5 * g.u) hit = "sand";
          break;
        }
      }
    }
    if (hit) return { at: { x: p.x / g.w, y: p.y / g.h }, hit };
  }
  return null;
}
