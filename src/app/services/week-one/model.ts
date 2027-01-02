import {
  BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, SphereGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cabins, type Extra, type Model } from "./quoting";

// Model in metres, with the front doors facing +Z and the finished floor at Y = 0.
// Batch repeated pieces so a wall of individual boards costs one draw call.
function workshop() {
  const shapes = {
    board: new BoxGeometry(),
    cushion: new RoundedBoxGeometry(1, 1, 1, 2, .14),
    cylinder: new CylinderGeometry(.5, .5, 1, 48),
    cap: new CylinderGeometry(.05, .5, 1, 48),
    sphere: new SphereGeometry(.5, 20, 12),
    glass: new BoxGeometry(),
  };
  const parts = new Map<keyof typeof shapes, { matrix: Matrix4; color: Color }[]>();
  const jig = new Object3D();
  function tool(kind: keyof typeof shapes) {
    const batch: { matrix: Matrix4; color: Color }[] = [];
    parts.set(kind, batch);
    return (color: string, x: number, y: number, z: number, w: number, h: number, d: number, pitch = 0, yaw = 0, roll = 0) => {
      jig.position.set(x, y, z);
      jig.scale.set(w, h, d);
      jig.rotation.set(pitch, yaw, roll);
      jig.updateMatrix();
      batch.push({ matrix: jig.matrix.clone(), color: new Color(color) });
    };
  }
  function assemble() {
    const group = new Group();
    const opaque = new MeshStandardMaterial({ roughness: .8 });
    const window = new MeshStandardMaterial({ transparent: true, opacity: .19, roughness: .14, depthWrite: false });
    const meshes: InstancedMesh[] = [];
    for (const [kind, pieces] of parts) {
      if (!pieces.length) continue;
      const glass = kind === "glass";
      const mesh = new InstancedMesh(shapes[kind], glass ? window : opaque, pieces.length);
      pieces.forEach(({ matrix, color }, i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      mesh.receiveShadow = mesh.castShadow = !glass;
      meshes.push(mesh);
      group.add(mesh);
    }
    return {
      group,
      dispose() {
        meshes.forEach(mesh => mesh.dispose());
        Object.values(shapes).forEach(shape => shape.dispose());
        opaque.dispose();
        window.dispose();
      },
    };
  }
  return {
    box: tool("board"), soft: tool("cushion"), glass: tool("glass"), drum: tool("cylinder"),
    cap: tool("cap"), globe: tool("sphere"), assemble,
  };
}

const char = "#272932";
const iron = "#3a4043";
const birch = "#dab68b";
const oak = "#a4673d";
const linen = "#fff4dc";
const cladding = {
  glen: ["#b57442", "#b57847", "#c08452", "#c88954", "#bf7f4a"],
  ridge: ["#222527", "#303133", "#252828", "#2b2d2e", "#282929"],
  bay: ["#beb2a2", "#cabdaf", "#bcae99", "#c8bdac", "#b9ac9b"],
};
const deckBoards = ["#bc865c", "#b87e52", "#cd9362", "#c68b5b"];

export function buildModel(model: Model, upgrades: Extra[]) {
  const { box, soft, glass, drum, cap, globe, assemble } = workshop();
  const { length: l, width: d } = cabins[model];
  const ridge = model === "ridge";
  const bay = model === "bay";
  const glen = model === "glen";
  const timber = cladding[model];
  const frame = bay ? "#885935" : "#232729";
  const roof = bay ? "#ede8df" : char;
  const deck = upgrades.includes("deck") ? 2.4 : 1.2;
  const eaves = 2.72;
  const slope = ridge ? .82 : bay ? .13 : 0;
  const top = (z: number) => eaves + (ridge ? Math.min(z, d - z) : d - z) * slope;

  // The insulated shell and continuous vertical battens wrap around openings.
  box(iron, l / 2, -.24, d / 2, l - .2, .38, d - .2);
  box(birch, l / 2, -.08, d / 2, l, .16, d);
  function facade(from: number, to: number, side: number, end = false) {
    const n = Math.round((to - from) / .122);
    const span = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const t = from + (i + .5) * span;
      const h = top(end ? t : side) + .24;
      const shade = timber[(i * 7 + Math.floor(i / 7)) % timber.length];
      const x = end ? side : t;
      const z = end ? t : side;
      const y = h / 2 - .24;
      box(shade, x, y, z, end ? .12 : span - .006, h, end ? span - .006 : .12);
      const inset = side === 0 ? .067 : -.067;
      box(birch, x + (end ? inset : 0), y, z + (end ? 0 : inset), end ? .07 : span + .001, h, end ? span + .001 : .07);
    }
  }
  function glazing(from: number, to: number, side: number, panes: number, end = false) {
    const span = (to - from) / panes;
    for (let i = 0; i <= panes; i++) {
      const t = from + i * span;
      const h = top(end ? t : side);
      box(frame, end ? side : t, h / 2, end ? t : side, end ? .15 : .072, h, end ? .072 : .15);
      if (i === panes) break;
      const p = t + span / 2;
      const paneHeight = end ? eaves : h;
      glass("#79a3ab", end ? side : p, paneHeight / 2, end ? p : side,
        end ? .015 : span, paneHeight, end ? span : .015);
      if (end && slope) {
        // A clerestory under the rake of the roof.
        for (let j = 0; j < 10; j++) {
          const z = t + (j + .5) * span / 10;
          const rise = top(z) - eaves;
          glass("#b2c7c2", side, eaves + rise / 2, z, .015, rise, span / 10);
        }
      }
    }
    for (const y of [.04, eaves - .03]) {
      box(frame, end ? side : (from + to) / 2, y, end ? (from + to) / 2 : side,
        end ? .14 : to - from, .08, end ? to - from : .14);
    }
  }
  function screen(from: number, to: number) {
    for (let x = from; x < to; x += .165) box("#b58057", x, 1.36, d + .14, .059, 2.72, .13, 0, -.18);
  }
  if (glen) {
    glazing(0, 5.15, d, 3);
    facade(5.15, l, d);
    glazing(0, d, 0, 2, true);
    facade(0, d, l, true);
  } else if (ridge) {
    facade(0, 4.45, d);
    glazing(4.45, 9.35, d, 4);
    facade(9.35, l, d);
    facade(0, d, 0, true);
    glazing(0, d, l, 2, true);
  } else {
    glazing(0, 4.45, d, 3);
    glazing(4.45, 11.65, d, 5);
    glazing(11.65, l, d, 3);
    screen(0, 4.45);
    screen(11.65, l);
    for (const side of [0, l]) {
      facade(0, 1.3, side, true);
      glazing(1.3, 1.94, side, 1, true);
      facade(1.94, 2.7, side, true);
      glazing(2.7, 3.34, side, 1, true);
      facade(3.34, d, side, true);
    }
  }
  const back = glen ? 2.25 : 1.62;
  facade(0, back - .83, 0);
  glazing(back - .83, back + .83, 0, 2);
  facade(back + .83, l, 0);

  // Standing-seam roof. Each panel and its ribs share the same roof pitch.
  const angle = Math.atan(slope);
  function roofPlane(z: number, depth: number, tilt: number) {
    const w = l + .36;
    const y = top(z) + .09;
    const run = depth / Math.cos(tilt);
    box(roof, l / 2, y, z, w, .19, run, tilt);
    if (!glen) {
      for (let x = -.14; x < l + .18; x += .37) {
        box(roof, x, y + .113 * Math.cos(tilt), z + .113 * Math.sin(tilt), .024, .048, run, tilt);
      }
    }
    for (const x of [-.16, l + .16]) box(roof, x, y, z, .063, .28, run + .02, tilt);
  }
  if (ridge) {
    roofPlane(.92, 2.21, -angle);
    roofPlane(d - .92, 2.21, angle);
    box(iron, l / 2, top(d / 2) + .2, d / 2, l + .4, .11, .2);
  } else roofPlane(d / 2, d + .35, angle);
  if (!bay) {
    const flue = ridge ? 4.05 : 4.67;
    const z = ridge ? 3.05 : 1.39;
    const h = top(z) + (ridge ? 1.91 : .64);
    drum(iron, flue, .44, z, .43, .88, .43);
    drum(char, flue, h / 2, z, .15, h, .15);
    cap(char, flue, h, z, .28, .085, .28);
  }

  // Furniture gives the elevations scale through the glass.
  function bed(x: number) {
    const z = glen ? 1.12 : .23;
    box(oak, x, .16, z + 1, 1.78, .32, 2.12);
    soft(linen, x, .46, z + 1, 1.7, .29, 2.06);
    soft("#928770", x, .59, z + 1.73, 1.73, .15, .65);
    for (const dx of [-.43, .43]) soft("#fcf1d7", x + dx, .7, z + .33, .72, .21, .43, .25);
    drum(oak, x + 1.14, .23, z + .45, .39, .46, .39);
    globe("#ffdb89", x + 1.14, .62, z + .45, .32, .32, .32);
  }
  bed(1.59);
  if (bay) bed(l - 1.65);
  const bath = glen ? 5.93 : 3.55;
  box("#d9ae7d", bath + 1, 1.31, 1.23, 2, 2.62, 2.44);
  box("#a58362", bath + .72, 1.03, 2.46, .87, 2.06, .03);
  box("#d1a97d", bath + .72, 1.01, 2.48, .81, 2.02, .03);
  box(iron, bath + 1.02, .98, 2.52, .14, .024, .05);
  if (!glen) {
    box(birch, bath, 1.34, d / 2, .13, 2.68, d);
    if (bay) box(birch, l - bath, 1.34, d / 2, .13, 2.68, d);
    const couch = bay ? 10.94 : 10.35;
    box("#d5c8a9", couch, .024, 1.9, 2.69, .04, 2.29);
    soft("#b6a082", couch, .38, .97, 2.28, .74, .97);
    for (const dx of [-.51, .51]) {
      soft(linen, couch + dx, .45, 1.12, 1.02, .24, .75);
      soft("#e4caaa", couch + dx, .67, .72, 1.02, .69, .25, -.18);
    }
    drum(oak, couch, .22, 2.22, .37, .44, .37);
    drum("#b47c4c", couch, .45, 2.22, .93, .08, .93);
    globe("#8d9f73", couch, .63, 2.22, .25, .27, .25);
  }
  const kitchen = glen ? 4.1 : bay ? 8.04 : 7.17;
  box(oak, kitchen, .45, .47, 3, .9, .73);
  box("#ddc9ae", kitchen, .92, .47, 3.07, .08, .79);
  box(birch, kitchen, 1.43, .21, 3, .94, .04);
  for (let i = -2; i <= 2; i++) box("#a57247", kitchen + i * .6, 2.11, .37, .592, .76, .47);
  const table = glen ? 3.69 : kitchen;
  const tz = d - 1.57;
  drum(oak, table, .36, tz, .24, .72, .24);
  drum(birch, table, .76, tz, 1.1, .08, 1.1);
  for (const dx of [-.73, .73]) {
    for (const s of [-.15, .15]) {
      for (const v of [-.15, .15]) box(oak, table + dx + s, .22, tz + v, .044, .44, .044);
    }
    soft(oak, table + dx, .44, tz, .43, .07, .4);
    soft("#ba8b64", table + dx, .67, tz - .18, .4, .49, .08);
  }
  const drop = top(tz) - 1.94;
  drum(char, table, 1.94 + drop / 2, tz, .021, drop, .021);
  cap("#efb864", table, 1.95, tz, .53, .24, .53);
  globe("#ffe6a7", table, 1.82, tz, .16, .16, .16);

  // A wider deck moves the step and creates room for a pair of lounge chairs.
  const boards = Math.round(deck / .12);
  box("#644130", l / 2, -.23, d + deck / 2, l, .27, deck);
  for (let i = 0; i < boards; i++) {
    box(deckBoards[i % 4], -.01 + l / 2, -.082, d + (i + .5) * .12, l + .04, .068, .112);
  }
  for (let i = 0; i < 2; i++) {
    box("#956344", l / 2, -.255 - i * .11, d + deck + .125 + .23 * i, l, .12, .254);
    box("#be875e", l / 2, -.18 - i * .11, d + deck + .125 + .23 * i, l + .02, .044, .269);
  }
  if (deck > 1.2) {
    const mid = l * .63;
    const z = d + 1.32;
    for (const dx of [-.99, .99]) {
      const x = mid + dx;
      for (const leg of [-.41, .41]) {
        box(oak, x + leg, .21, z, .055, .61, .06, -.52);
        box(oak, x + leg, .21, z + .25, .055, .61, .06, .46);
        box(oak, x + leg, .51, z, .071, .065, .88, .035);
      }
      soft("#e6d7bd", x, .31, z + .06, .81, .17, .81);
      soft(linen, x, .62, z - .34, .81, .69, .17, -.32);
    }
    drum(oak, mid, .15, z + .12, .35, .4, .35);
    drum("#d6985e", mid, .36, z + .12, .62, .07, .62);
  }

  if (upgrades.includes("solar")) {
    const tilt = glen ? .48 : angle;
    const z = ridge ? d * .75 : d * .62;
    const y = top(z) + (glen ? .84 : .31);
    const depth = ridge ? 2.04 : glen ? 1.92 : 3.61;
    const count = Math.floor((l - 1.1) / 1.1);
    const cell = (l - 1.1) / count;
    for (let i = 0; i < count; i++) {
      const x = .55 + (i + .5) * cell;
      if (ridge && Math.abs(x - 4.05) < cell * .65) continue;
      if (glen) box(iron, x, 3.32, z - .77, .046, 1, .046);
      box("#b5bfc6", x, y, z, cell - .018, .08, depth, tilt);
      box("#18325b", x, y + .035, z, cell - .072, .066, depth - .06, tilt);
      for (let j = 1; j < 4; j++) {
        box("#667f9a", x + (j / 4 - .5) * cell, y + .079, z, .01, .009, depth - .06, tilt);
      }
      const steps = bay ? 12 : 7;
      for (let j = 1; j < steps; j++) {
        const dz = depth * (j / steps - .5);
        box("#87a3c1", x, y - dz * Math.sin(tilt) + .076, z + dz * Math.cos(tilt), cell - .07, .009, .014, tilt);
      }
    }
    box(char, l - 1.2, .89, -.14, .87, 1.32, .18);
    soft("#f2f2e9", l - 1.2, .89, -.25, .82, 1.29, .15);
    box("#396456", l - 1.2, 1.22, -.33, .21, .048, .012);
  }
  if (upgrades.includes("tank")) {
    const x = l + 1.04;
    const z = d - (ridge ? .95 : .58);
    const steel = "#939891";
    drum("#74756b", x, -.35, z, 1.82, .18, 1.82);
    drum(steel, x, .63, z, 1.47, 1.8, 1.47);
    for (let i = 0; i <= 20; i++) drum("#babbb4", x, -.24 + i * .088, z, 1.51, .046, 1.51);
    cap(steel, x, 1.63, z, 1.6, .23, 1.6);
    drum(char, x, 1.76, z, .16, .09, .16);
    drum(iron, l + .12, 2.48, d + .13, .096, .84, .096);
    for (const [px, pz] of [[l + .12, d + .13], [x, d + .13], [x, z]]) {
      globe(iron, px, 2.08, pz, .108, .108, .108);
    }
    drum(iron, l + .56, 2.08, d + .13, .096, .98, .096, 0, 0, Math.PI / 2);
    drum(iron, x, 2.08, (z + d + .13) / 2, .096, d + .16 - z, .096, Math.PI / 2);
    drum(iron, x, 1.91, z, .096, .36, .096);
  }
  return assemble();
}
