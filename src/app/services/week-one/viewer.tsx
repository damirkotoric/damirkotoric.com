"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Box, Minus, Plus, RotateCcw, RotateCw } from "lucide-react";
import { Exterior } from "./exterior";
import { cabins, type Design } from "./quoting";
import { exteriorAlt } from "./regions";
import type { createScene } from "./scene";

type Scene = ReturnType<typeof createScene>;

export function Viewer({ design }: { design: Design }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const { model, upgrades } = design;
  const update = useEffectEvent(() => scene.current?.update(model, upgrades));

  useEffect(() => {
    const node = canvas.current!;
    let closed = false;
    function stop() {
      closed = true;
      scene.current?.dispose();
      scene.current = null;
      node.removeEventListener("webglcontextlost", unavailable);
    }
    function unavailable() {
      if (closed) return;
      stop();
      setStatus("unavailable");
    }
    node.addEventListener("webglcontextlost", unavailable);
    import("./scene").then(({ createScene }) => {
      if (closed) return;
      scene.current = createScene(node);
      update();
      setStatus("ready");
    }).catch(unavailable);
    return stop;
  }, []);

  useEffect(() => {
    scene.current?.update(model, upgrades);
  }, [model, upgrades]);

  function move(horizontal: number, vertical = 0, magnify = 0) {
    scene.current?.move(horizontal, vertical, magnify);
  }
  function reset() { scene.current?.reset(); }
  const keys: Record<string, () => void> = {
    ArrowLeft: () => move(-22.5), ArrowRight: () => move(22.5),
    ArrowUp: () => move(0, 10), ArrowDown: () => move(0, -10),
    "+": () => move(0, 0, .2), "-": () => move(0, 0, -.2), Home: reset,
  };
  return (
    <div className="tn-spatial">
      {status === "unavailable" ? (
        <>
          <Exterior design={design} />
          <span role="status">3D needs WebGL. Showing the exterior.</span>
        </>
      ) : (
        <>
          <canvas ref={canvas} tabIndex={0} role="img"
            aria-label={"3D model of " + cabins[model].name + "." + exteriorAlt(upgrades) + " Drag or use arrow keys to rotate. Home resets the view."}
            onKeyDown={event => {
              if (event.ctrlKey || event.metaKey || event.altKey || !Object.hasOwn(keys, event.key)) return;
              event.preventDefault();
              keys[event.key]();
            }}
            onPointerDown={event => {
              if (!event.isPrimary || event.button !== 0) return;
              drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={event => {
              const last = drag.current;
              if (!last || event.pointerId !== last.id) return;
              const speed = 270 / event.currentTarget.clientWidth;
              move((last.x - event.clientX) * speed, (event.clientY - last.y) * speed * .62);
              last.x = event.clientX;
              last.y = event.clientY;
            }}
            onLostPointerCapture={() => { drag.current = null; }}
          />
          {status === "loading" ? <span role="status">Loading 3D model…</span> : (
            <div className="tn-orbit" role="group" aria-label="3D controls">
              <button type="button" onClick={keys.ArrowLeft} aria-label="Rotate left"><RotateCcw /></button>
              <button type="button" onClick={keys.ArrowRight} aria-label="Rotate right"><RotateCw /></button>
              <button type="button" onClick={reset} aria-label="Reset view"><Box /></button>
              <button type="button" onClick={keys["-"]} aria-label="Zoom out"><Minus /></button>
              <button type="button" onClick={keys["+"]} aria-label="Zoom in"><Plus /></button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
