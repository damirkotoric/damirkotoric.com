"use client";

import { useEffect, useRef } from "react";

// A perspective grid. The same dots reappear as people in the chart below.
export function ParticleField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, time = 0, start = 0, active = false, x = .5, aim = .5;
    const paint = (now: number) => {
      frame = 0;
      if (!active) return;
      if (!start) start = now;
      time = media.matches ? 4 : Math.min(4, (now - start) / 1000);
      x += (aim-x)*.08;
      const w = el.width, h = el.height, t = 1 - (1-time/4)**3;
      ctx.clearRect(0,0,w,h);
      const grad = ctx.createLinearGradient(0,0,w,0);
      ["#8580ff","#3dcfff","#88fff5","#3f9bff","#996cff","#fa87e5"].forEach((c,i)=>grad.addColorStop(i/5,c));
      ctx.fillStyle = grad;
      const columns = Math.min(196, Math.ceil(el.clientWidth / 6));
      for(let row=0;row<52;row++){
        const depth = row/51;
        ctx.beginPath();
        ctx.globalAlpha = .25 + depth*.75;
        const radius = w/columns*(.092 + depth**3*.175);
        for(let i=0;i<=columns;i++){
          const u = (i/columns-.5)*(1+depth*.32)+.5;
          const a = u*8 + depth*4 - t*1.45 + x*.8;
          const y = h*(.44+depth*.34 + Math.sin(a)*.186 + Math.cos(a*1.83-3*depth)*.082 + Math.sin(u*17+depth*7+t*2)*.043 - (1-t)*.12 - .11*Math.exp(-55*(u-x)**2)*depth);
          ctx.moveTo(u*w+radius,y);
          ctx.arc(u*w,y,radius,0,Math.PI*2);
        }
        ctx.fill();
      }
      if(!media.matches && (time<4 || Math.abs(aim-x)>.001)) frame=requestAnimationFrame(paint);
    };
    const draw = () => { if (!frame && active) frame=requestAnimationFrame(paint); };
    const fit = new ResizeObserver(()=>{
      const scale = Math.min(window.devicePixelRatio,2);
      el.width=el.clientWidth*scale; el.height=el.clientHeight*scale; draw();
    });
    const observer = new IntersectionObserver(([entry])=>{ active=entry.isIntersecting;draw(); });
    function move(e: PointerEvent) {
      if (media.matches || e.pointerType !== "mouse") return;
      aim = e.type==="pointerleave" ? .5 : e.offsetX/el.clientWidth;
      draw();
    }
    observer.observe(el); fit.observe(el);
    el.addEventListener("pointermove",move); el.addEventListener("pointerleave",move);
    media.addEventListener("change", draw);
    return ()=>{ cancelAnimationFrame(frame); fit.disconnect(); observer.disconnect();
      media.removeEventListener("change",draw);
      el.removeEventListener("pointermove",move); el.removeEventListener("pointerleave",move);
    };
  },[]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
