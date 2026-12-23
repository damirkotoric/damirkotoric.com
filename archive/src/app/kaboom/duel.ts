import { actors, bay, brush, ink, land, layout, paper, sky, yellow } from "./sicilia";
import type { Brush, Layout, Point } from "./sicilia";
import { aim, contact, muzzle, position, sling, type Contact, type Shot, type Side } from "./ballistics";

const { PI, sin, cos, min, max } = Math;
const clamp = (value: number, low: number, high: number) => max(low, min(high, value));
type Result = "water" | "stone" | "sand" | "air";
type Impact = { kind: Result; start: number; at: Point };

function projectile(b: Brush, g: Layout, shot: Shot, part: number, night: boolean) {
  const { dot, line } = b;
  const u = max(0.62, g.u);
  const trail = night ? paper : ink;
  const p = position(g, shot, part);
  const end = position(g, shot, max(0, part - 0.055));
  for (let i = 0.018; i < part - 0.07; i += 0.022) {
    const q = position(g, shot, i);
    dot(trail, q.x, q.y, 1.8 * u);
  }
  if (shot.from === "right") {
    // Short Fuse faces the crew and keeps his bandanna behind him.
    b.stamp("fuse", p.x, p.y, u * 0.69, 0.15 * sin(18 * part), true);
    return;
  }
  line(ink, 12 * u, end.x, end.y, p.x, p.y);
  line(yellow, 8 * u, end.x, end.y, p.x, p.y);
  dot(ink, p.x, p.y, 9 * u);
  dot(yellow, p.x, p.y, 6.3 * u);
  dot(paper, p.x - u * 2, p.y - u * 2, 2.1 * u);
}

function impact(b: Brush, g: Layout, hit: Impact, age: number) {
  const { c, line, dot, stamp } = b;
  const { w, h, u } = g;
  const stone = hit.kind === "stone", splash = hit.kind === "water";
  const x = hit.at.x * w, y = hit.at.y * h;
  c.save();
  c.globalAlpha = clamp((1.24 - age) * 3, 0, 1);
  for (let i = 0; i < 15; i++) {
    const dx = sin(i * 2.4) * (115 + (i % 4) * 50) * (splash ? 0.55 : 1);
    const dy = -105 - (i % 7) * 60;
    const px = x + dx * age * u;
    const py = y + (dy * age + 455 * age * age) * u;
    if (splash && py > y + u * 5) continue;
    if (stone && i % 2 === 0) {
      c.save();
      c.translate(px, py);
      c.scale(u, u);
      c.rotate(age * dx * 0.047);
      c.fillStyle = paper;
      c.fillRect(-9, -6, 17, 11);
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.strokeRect(-9, -6, 17, 11);
      line(ink, 1.3, -6, 1, 2, -3);
      c.restore();
    } else {
      dot(ink, px, py, (3 + (i % 3)) * u);
      if (splash || i % 3) dot(splash ? paper : yellow, px, py, (1.5 + (i % 3)) * u);
    }
  }
  if (splash) {
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(x, y + 4 * u, u * (20 + age * (50 + i * 27)), (7 + i * 4) * u, 0, 0, 2 * PI);
      c.lineWidth = u * 1.8;
      c.strokeStyle = ink;
      c.stroke();
    }
  } else if (age < 0.68) {
    const pop = min(1, age * 15 + 0.17) * min(1, (0.68 - age) * 6);
    stamp("pow", x, y, (stone ? 0.89 : 0.58) * u * pop, 0.08 * sin(age * 18));
  }
  c.restore();
}

function smoke(b: Brush, gun: Point, direction: number, age: number, u: number) {
  if (age < 0 || age > 1.06) return;
  const { c, line, stamp, dot } = b;
  c.save();
  if (age < 0.17) {
    for (let i = -2; i < 3; i++) {
      const x = gun.x + (74 + 16 * cos(i * 3)) * direction * u;
      const y = gun.y + (32 * i - 32) * u;
      line(ink, 4 * u, gun.x, gun.y, x, y);
      line(yellow, 2 * u, gun.x, gun.y, x - direction * 6 * u, y);
    }
  }
  // One billowing cloud breaks up into little rings in the wind.
  const size = min(1, age * 9) * max(0, 1.15 - age * 0.73);
  c.globalAlpha = min(1, (1.06 - age) * 3.6);
  const dx = direction * age * u;
  const dy = age * age * u;
  stamp("powder", gun.x + 42 * dx, gun.y - 50 * dy, u * size * 0.89,
    -direction * (age * 0.35 + 0.13), direction < 0);
  for (let i = 0; i < 4; i++) {
    const x = gun.x + dx * (24 * i + 17), y = gun.y - dy * (45 + i * 42);
    const r = u * max(0, 0.92 - age) * 9;
    if (i % 2 && age < 0.5) continue;
    dot(ink, x, y, r + 1.4 * u);
    dot(paper, x, y, r);
  }
  c.restore();
}

function target(g: Layout, turn: number): Point {
  const { w, h, u, fort, ledge, foot, gun, beach } = g;
  // Each side gets genuine misses. Overshoots leave the page without an
  // invisible wall to explode on. Short rounds make a splash in the bay.
  const choices = [
    { x: (fort - 56 * u) / w, y: (ledge - 93 * u) / h },
    { x: -0.11, y: (foot - 338 * u) / h },
    { x: 0.579, y: (beach - 14 * u) / h },
    { x: (gun + 47 * u) / w, y: foot / h },
    { x: 1.08, y: (ledge - 521 * u) / h },
    { x: 0.517, y: (beach - 17 * u) / h },
    { x: (fort - 43 * u) / w, y: (ledge - 137 * u) / h },
    { x: (gun - 30 * u) / w, y: foot / h },
  ];
  return choices[turn % choices.length];
}

export function createDuel(canvas: HTMLCanvasElement, print: boolean) {
  const button = canvas.parentElement!;
  const image = new Image();
  const c = canvas.getContext("2d")!;
  const b = brush(c, image);
  let g = layout(1, 1, print);
  let live = true, ready = false, still = true, night = false;
  let frame = 0, last = 0, now = 0, turn = 0, next = 0;
  let tilt = 0, parallax = 0;
  let lastLeft = -10, lastRight = -10, mockUntil = -1, duckUntil = -1;
  let damaged = 0, repair = 0, quake = -2, knocked = -10;
  let launch: Shot | null = null, anchor: Point | null = null;
  const down = () => now - knocked < 6.5;
  let sink = 0;
  let crosshair: Point | null = null;
  let aiming: number | null = null;
  let invited = false;
  const shots: Shot[] = [], impacts: Impact[] = [];

  function fire(from: Side, at: Point, volley?: number, pulled?: Shot | null) {
    const s = pulled ?? aim(g, from, at, now, volley);
    if (volley === 0) {
      s.start -= (print ? 0.76 : 0.445) * s.duration;
      if (print) s.height = 0.225;
    }
    if (from === "left") {
      lastLeft = s.start;
      launch = s;
    } else lastRight = s.start;
    shots.push(s);
    if (shots.length > 18) shots.shift();
  }

  function landShot(s: Shot, at: Point, hit?: Contact) {
    const { x, y } = at;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      if (s.from === "left") mockUntil = now + 1.54;
      return;
    }
    const { w, h, u, fort, ledge, beach, l, r } = g;
    const dx = x * w - fort, dy = y * h - ledge;
    const fortHit = s.volley !== undefined && Math.abs(dx) <= 79 * u && dy >= -237 * u && dy <= 3 * u;
    const enemy = hit === "battery" || hit === "flag" || hit === "wall";
    const water = hit === "water" || (x * w > l && x * w < r && y * h >= beach - 48 * u);
    if (enemy || fortHit) {
      quake = now;
      damaged = min(6, damaged + 1);
      repair = now + 10;
      mockUntil = -1;
      if (enemy) {
        knocked = now;
        // The battery stays silent until both the gun and its crew recover.
        if (turn % 2) next = max(next, now + 7.4);
      }
    } else if (s.from === "left" && x < 0.74 && y > 0.58) {
      mockUntil = now + 1.55;
    }
    if (x * w < g.gun + 115 * u && y * h > g.foot - 238 * u) duckUntil = now + 0.48;
    impacts.push({ at, start: now,
      kind: enemy || fortHit ? "stone" : water ? "water" : hit === "sand" || y > 0.76 ? "sand" : "air" });
    if (impacts.length > 9) impacts.shift();
  }

  function play(dt: number) {
    const before = now;
    now += dt;
    const depth = max(0, damaged - 2) * 35;
    sink += clamp(depth - sink, -dt * 160, dt * 160);
    parallax += (tilt - parallax) * (1 - Math.exp(-dt * 3));
    if (now >= next && aiming === null && !(turn % 2 && down())) {
      fire(turn % 2 ? "right" : "left", target(g, turn), turn);
      next = now + 4.95 + 0.58 * sin(turn * 8);
      turn++;
    }
    if (damaged && now >= repair) {
      damaged--;
      repair = now + 0.22;
    }
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i];
      const part = (now - s.start) / s.duration;
      const strike = contact(g, s, sink, down(), max(0, (before - s.start) / s.duration), min(1, part));
      if (strike || part >= 1) {
        shots.splice(i, 1);
        landShot(s, strike?.at ?? s.target, strike?.hit);
      }
    }
    while (impacts.length && now - impacts[0].start > 1.25) impacts.shift();
  }

  function render() {
    const { w, h, u } = g;
    c.clearRect(0, 0, w, h);
    const pan = 15 * u * parallax;
    sky(b, g, now, pan, night, print);
    bay(b, g, now, pan, night);
    land(b, g, night);
    const alarm = !print && shots.some(s => s.from === "left" && s.target.x > 0.79 && now - s.start > s.duration * 0.53);
    const duck = now < duckUntil || shots.some(s => s.from === "right" && now - s.start > s.duration * 0.64);
    const shake = (now - quake) * 24;
    const pulled = anchor && crosshair ? sling(g, anchor, crosshair, now) : null;
    const guide = crosshair ? pulled ?? aim(g, "left", crosshair, now) : null;
    actors(b, g, {
      angle: guide?.angle ?? launch?.angle, toppled: down() ? now - knocked : -1, sunk: sink,
      time: now, kick: now - lastLeft, counter: now - lastRight, alarm, duck,
      taunt: now < mockUntil, damage: damaged, shake: 8 * Math.exp(-shake * 0.36) * sin(shake),
    });
    smoke(b, launch ? muzzle(g, launch) : g.left, 1, now - lastLeft, u);
    smoke(b, g.right, -1, now - lastRight, u * 0.7);
    for (const s of shots) projectile(b, g, s, (now - s.start) / s.duration, night);
    for (const mark of impacts) impact(b, g, mark, now - mark.start);
    if (!print && !still && !crosshair && !invited && now > 2.06 && now < 4.72) {
      const z = max(0.52, u);
      const op = min(1, (now - 2.06) * 6, (4.72 - now) * 6);
      b.stamp("turn", g.captain + 176 * u, g.foot - 281 * u, op * z, -0.077);
    }
    if (!print && !still && duck && now - lastRight > 0.6 && now - lastRight < 2.43) {
      b.stamp("duck", g.captain + 162 * u, g.foot - 276 * u, max(0.5, u) * 0.82, -0.12);
    } else if (!print && !still && now < mockUntil && turn % 4 === 3) {
      b.stamp("oops", g.captain + 166 * u, g.foot - 278 * u, max(0.57, u), -0.028);
    }
    if (crosshair && guide && !still) {
      const color = night ? paper : ink;
      // Keep the bay and the lettering clear. Only sight along the muzzle.
      for (let f = 0.024; f < 0.23; f += 0.024) {
        const v = position(g, guide, f);
        b.dot(color, v.x, v.y, max(1.5, 2.3 * u));
      }
      if (pulled && anchor) {
        const x = crosshair.x * w, y = crosshair.y * h;
        const a = anchor.x * w, b0 = anchor.y * h;
        b.line(ink, 6, x, y, a, b0);
        b.line(yellow, 2.5, x, y, a, b0);
        b.dot(ink, a, b0, 5);
        b.dot(ink, x, y, 10);
        b.dot(yellow, x, y, 6.5);
      }
      const mark = pulled ? contact(g, pulled, sink, down())?.at ?? pulled.target : crosshair;
      const x = mark.x * w, y = mark.y * h;
      for (const [stroke, width] of [[ink, 7], [yellow, 3]] as const) {
        c.beginPath();
        c.arc(x, y, 13, 0, PI * 2);
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
      }
      b.dot(ink, x, y, 3.8);
      b.dot(yellow, x, y, 2);
    }
  }

  function resize() {
    const w = button.clientWidth, h = button.clientHeight;
    if (!w || !h) return;
    const dpr = min(devicePixelRatio || 1, 2, 2880 / w, 2460 / h);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    c.lineCap = c.lineJoin = "round";
    g = layout(w, h, print);
    // Automatic rounds track their physical target as the layout changes.
    // A tap stays at the fraction of the page the visitor chose.
    for (const shot of shots) {
      if (shot.volley !== undefined) {
        shot.target = target(g, shot.volley);
        shot.height = print ? 0.225 : aim(g, shot.from, shot.target, now).height;
      }
    }
    if (ready) {
      if (turn === 0) play(0);
      render();
    }
  }

  function tick(stamp: number) {
    if (!live || still || document.hidden) return;
    const ms = stamp - last;
    if (!last || aiming !== null || ms >= (shots.length || impacts.length ? 29 : 59)) {
      play(last ? min(0.1, ms * 0.001) : 0);
      last = stamp;
      render();
    }
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    cancelAnimationFrame(frame);
    last = 0;
    if (still || document.hidden) forget();
    if (!live || document.hidden || !ready) return;
    render();
    if (!still) frame = requestAnimationFrame(tick);
  }

  function point(e: PointerEvent) {
    const bounds = button.getBoundingClientRect();
    return { x: (e.clientX - bounds.left) / bounds.width, y: (e.clientY - bounds.top) / bounds.height };
  }
  function fireHere(at: Point) {
    fire("left", at, undefined, anchor && sling(g, anchor, at, now));
    invited = true;
    next = max(next, now + 3.46);
    crosshair = null;
    render();
  }
  function press(e: PointerEvent) {
    if (!ready || still || print || aiming !== null || !e.isPrimary || e.button !== 0 || e.ctrlKey) return;
    button.setPointerCapture(e.pointerId);
    button.focus({ preventScroll: true });
    aiming = e.pointerId;
    anchor = crosshair = point(e);
    render();
  }
  function release(e: PointerEvent) {
    if (e.pointerId !== aiming) return;
    const at = point(e);
    if (!still && at.x >= 0 && at.x <= 1 && at.y >= 0 && at.y <= 1) fireHere(at);
    forget();
  }
  function cancel(e: PointerEvent) {
    if (e.pointerId === aiming) forget();
  }
  function activate(e: MouseEvent) {
    // Keyboard and assistive clicks have no pointerup. A pointer has
    // already discharged on release, including after a long drag.
    if (!e.detail && ready && !still && !print && aiming === null) fireHere(crosshair ?? target(g, 0));
  }
  function drift(e: PointerEvent) {
    if (e.pointerId === aiming) crosshair = point(e);
    if (e.pointerType === "mouse" && !still) tilt = 1 - (2 * e.clientX) / innerWidth;
  }
  function keyboard(e: KeyboardEvent) {
    if (e.key === "Escape") forget();
    if (aiming !== null) return;
    if (!ready || still || e.altKey || e.metaKey || e.ctrlKey || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const p = crosshair ?? target(g, 0);
    const speed = e.shiftKey ? 3 : 14;
    const x = e.key === "ArrowLeft" ? -speed : e.key === "ArrowRight" ? speed : 0;
    const y = e.key === "ArrowUp" ? -speed : e.key === "ArrowDown" ? speed : 0;
    crosshair = { x: clamp(p.x + x / g.w, 0.02, 0.99), y: clamp(p.y + y / g.h, 0.04, 0.99) };
    render();
  }
  function forget() {
    const id = aiming;
    aiming = anchor = crosshair = null;
    if (id !== null && button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(button);
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("pointermove", drift, { passive: true });
  window.addEventListener("blur", forget);
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", cancel);
  button.addEventListener("lostpointercapture", cancel);
  button.addEventListener("click", activate);
  button.addEventListener("keydown", keyboard);
  button.addEventListener("blur", forget);
  image.onload = () => {
    if (!live) return;
    ready = true;
    resize();
    canvas.dataset.ready = "true";
    wake();
  };
  image.src = "/kaboom/comic/sicilia.webp";

  return {
    setDisplay(dark: boolean, paused: boolean) {
      night = dark;
      still = paused;
      wake();
    },
    destroy() {
      live = false;
      forget();
      image.onload = null;
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", drift);
      window.removeEventListener("blur", forget);
      button.removeEventListener("pointerdown", press);
      button.removeEventListener("pointerup", release);
      button.removeEventListener("pointercancel", cancel);
      button.removeEventListener("lostpointercapture", cancel);
      button.removeEventListener("click", activate);
      button.removeEventListener("keydown", keyboard);
      button.removeEventListener("blur", forget);
    },
  };
}
