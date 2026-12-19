// Run with npx tsx scripts/check-kaboom.ts
import { strict as assert } from "node:assert";
import { aim, contact, position, sling } from "../src/app/kaboom/ballistics";
import { layout } from "../src/app/kaboom/sicilia";

for (const [w, h] of [[1979, 1038], [1440, 840], [768, 1024], [844, 390], [390, 844]]) {
  const g = layout(w, h, false);
  const { u, enemy, fort, ledge } = g;
  const click = (x: number, y: number) => aim(g, "left", { x: x / w, y: y / h }, 0);
  const anchor = { x: 0.4, y: 0.6 };
  const pull = (dx: number, dy: number) => sling(g, anchor, { x: anchor.x - dx / w, y: anchor.y + dy / h }, 0);
  assert.equal(pull(2, 3), null, "a small mouse wobble is a click");
  const d = Math.min(220, Math.min(w, h) * 0.265) * 0.575;
  const shot = pull(d, d * 0.72);
  assert.ok(shot);
  const a = position(g, shot, 0), b = position(g, shot, 0.1);
  assert.ok(b.x > a.x && b.y < a.y, "pull down and left to shoot up and right");
  assert.equal(contact(g, shot, 0, false)?.hit, "battery", "pull reaches cannon");
  assert.equal(contact(g, click(enemy, ledge - 30 * u), 0, false)?.hit, "battery");
  assert.equal(contact(g, click(fort - 99 * u, ledge - 78 * u), 0, false)?.hit, "battery");
  assert.equal(contact(g, click(fort - 70 * u, ledge - 333 * u), 0, false)?.hit, "flag");
  assert.equal(contact(g, click(0.55 * w, g.beach), 0, false)?.hit, "water");
  assert.equal(contact(g, click(0.5 * w, 0.2 * h), 0, false), null, "empty sky");
  for (const frames of [5, 24, 120]) {
    const steps: ReturnType<typeof contact>[] = Array.from({ length: frames }, (_, i) =>
      contact(g, shot, 0, false, i / frames, (i + 1) / frames));
    assert.equal(steps.find(Boolean)?.hit, "battery", "no tunnelling at " + frames + " steps");
  }
}
