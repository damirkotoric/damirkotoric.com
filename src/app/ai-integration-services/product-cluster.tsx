"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { PIECES, PieceFrame, type Piece } from "@/components/hero-stage";
import { useHydrated } from "@/hooks/use-hydrated";

/** Where each product sits, in shares of the cluster (left/size of its width, top of its height). */
type Place = { left: number; top: number; size: number; rotate: number; depth: number; drift: number };

// The AI in each product, spread out: two browsers behind, the AI output
// (the verdict, the insights) in front. The right-hand browser runs off the
// edge of the window.
const LAYOUT: Record<string, Place> = {
  stylespin: { left: 0, top: 8, size: 62, rotate: -3, depth: -10, drift: 11 },
  rankdat: { left: 48, top: 0, size: 64, rotate: 3, depth: -14, drift: 9 },
  "rankdat-insight": { left: 10, top: 52, size: 30, rotate: -5, depth: 18, drift: 8 },
  "donotstay-panel": { left: 60, top: 34, size: 30, rotate: 4, depth: 26, drift: 10 },
};

const PRODUCTS = PIECES.filter((piece) => LAYOUT[piece.id]);

function ClusterPiece({
  piece,
  place,
  index,
  pointerX,
  pointerY,
  animated,
  playing,
}: {
  piece: Piece;
  place: Place;
  index: number;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  animated: boolean;
  playing: boolean;
}) {
  const x = useTransform(pointerX, (v) => v * place.depth);
  const y = useTransform(pointerY, (v) => v * place.depth * 0.6);
  const bob = animated && playing;

  return (
    <motion.div
      className="absolute text-[1.4cqw]"
      style={{ left: `${place.left}%`, top: `${place.top}%`, width: `${place.size}%`, zIndex: place.depth > 0 ? 2 : 1, x, y }}
    >
      <motion.div
        initial={animated ? { opacity: 0, scale: 0.9, y: 20 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.6 + index * 0.12 }}
      >
        <motion.div
          className="p-px [backface-visibility:hidden] will-change-transform"
          initial={{ rotate: place.rotate }}
          animate={bob ? { y: ["0%", "-3%", "0%"], rotate: [place.rotate, place.rotate + 1, place.rotate] } : { rotate: place.rotate }}
          transition={bob ? { duration: place.drift, ease: "easeInOut", repeat: Infinity, delay: index * 0.6 } : { duration: 0 }}
        >
          <PieceFrame piece={piece} animated={animated} playing={playing} delay={0.5 + index * 0.45} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/**
 * The AI page's hero visual on large screens: the products whose AI I built,
 * floating apart instead of boxed in one reel. Same pieces and motion as the
 * home hero (loops, slow bob, shift against the cursor), without the portrait.
 */
export function ProductCluster() {
  const ref = useRef<HTMLDivElement>(null);
  const playing = useInView(ref, { margin: "20% 0px" });
  const hydrated = useHydrated();
  const prefersReducedMotion = useReducedMotion();
  const animated = !(hydrated && prefersReducedMotion);
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const pointerX = useSpring(targetX, { stiffness: 50, damping: 18 });
  const pointerY = useSpring(targetY, { stiffness: 50, damping: 18 });

  useEffect(() => {
    if (!animated || !window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      targetX.set((e.clientX / window.innerWidth - 0.5) * 2);
      targetY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [animated, targetX, targetY]);

  return (
    <div ref={ref} className="@container relative isolate aspect-[6/5] w-full">
      {PRODUCTS.map((piece, index) => (
        <ClusterPiece
          key={piece.id}
          piece={piece}
          place={LAYOUT[piece.id]}
          index={index}
          pointerX={pointerX}
          pointerY={pointerY}
          animated={animated}
          playing={playing}
        />
      ))}
    </div>
  );
}
