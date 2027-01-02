import {
  DirectionalLight, HemisphereLight, MathUtils, Mesh, OrthographicCamera, PCFSoftShadowMap, PlaneGeometry,
  Scene, ShaderMaterial, ShadowMaterial, Vector2, WebGLRenderer,
} from "three";
import { cabins, type Extra, type Model } from "./quoting";
import { buildModel } from "./model";

// Loaded only on demand. A still model should be as idle as a photograph.
export function createScene(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new Scene();
  const camera = new OrthographicCamera(-10, 10, 10, -10, .1, 110);
  const sun = new DirectionalLight(0xfff2dc, 2.52);
  sun.position.set(-9, 12, 10);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, bottom: -11, top: 11, near: 1, far: 46 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = .016;
  sun.shadow.bias = -.0001;
  const rim = new DirectionalLight(0xd4e7ff, .92);
  rim.position.set(6, 3, -4);
  scene.add(sun, rim, new HemisphereLight(0xe5efff, 0xffd9aa, 1.58));

  const plane = new PlaneGeometry(90, 90);
  const floor = new Mesh(plane, new ShadowMaterial({ opacity: .15, color: 0x403930 }));
  floor.receiveShadow = true;
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.44;
  // A soft contact shadow under the footprint keeps the study grounded when orbiting.
  const footprint = new Vector2();
  const contact = new Mesh(plane, new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { size: { value: footprint } },
    vertexShader: `varying vec2 point;
      void main() {
        point = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `uniform vec2 size;
      varying vec2 point;
      void main() {
        float distanceToWall = length(max(abs(point) - size, 0.));
        gl_FragColor = vec4(.15, .12, .08, .52 * exp(-distanceToWall * 2.9));
      }`,
  }));
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = -.435;
  scene.add(floor, contact);
  let cabin: ReturnType<typeof buildModel> | undefined;
  let model: Model;
  let angle = 0;
  let elevation = 0;
  let zoom = 1;
  let frame = 0;
  function render() {
    frame = 0;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!cabin || !w || !h) return;
    const { length, width } = cabins[model];
    const a = MathUtils.degToRad(angle);
    const e = MathUtils.degToRad(elevation);
    const radius = Math.max(Math.hypot(length + 2, width + 2.8) * .55, 6.8);
    // Keep the roof and steps in frame when looking down the length of the
    // cabin, reserving the same footprint for both deck depths.
    const setback = (length / 2 + .35) * Math.abs(Math.sin(a)) + (width / 2 + .92) * Math.abs(Math.cos(a));
    const headroom = (model === "ridge" ? 3.55 : 2.9) * Math.cos(e) + Math.sin(e) * (setback - (model === "ridge" ? 1.5 : .4));
    const steps = 1.55 * Math.cos(e) + (setback + 1.5) * Math.sin(e);
    const tall = Math.max(radius * h / w, .65 * radius, headroom + .32, steps + .32) / zoom;
    const half = tall * w / h;
    Object.assign(camera, { left: -half, right: half, top: tall, bottom: -tall });
    camera.position.set(Math.sin(a) * Math.cos(e) * 40, Math.sin(e) * 40, Math.cos(a) * Math.cos(e) * 40);
    camera.position.y += 1.1;
    camera.lookAt(0, 1.1, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    schedule();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function reset() {
    angle = model === "ridge" ? 36 : -31;
    elevation = model === "ridge" ? 22 : 24;
    zoom = 1;
    schedule();
  }
  return {
    update(next: Model, upgrades: Extra[]) {
      if (cabin) {
        scene.remove(cabin.group);
        cabin.dispose();
      }
      if (model !== next) {
        model = next;
        reset();
      }
      cabin = buildModel(next, upgrades);
      const { length, width } = cabins[model];
      const depth = width + (upgrades.includes("deck") ? 2.4 : 1.2);
      cabin.group.position.set(-length / 2 - .25, 0, -width / 2 - .65);
      footprint.set(length / 2 - .06, depth / 2);
      contact.position.set(-.25, -.435, (depth - width) / 2 - .65);
      scene.add(cabin.group);
      renderer.shadowMap.needsUpdate = true;
      schedule();
    },
    reset,
    move(horizontal: number, vertical = 0, magnify = 0) {
      angle += horizontal;
      elevation = MathUtils.clamp(elevation + vertical, 4, 74);
      zoom = MathUtils.clamp(zoom + magnify, .7, 2);
      schedule();
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      cabin?.dispose();
      sun.shadow.dispose();
      contact.material.dispose();
      floor.material.dispose();
      plane.dispose();
      renderer.dispose();
    },
  };
}
