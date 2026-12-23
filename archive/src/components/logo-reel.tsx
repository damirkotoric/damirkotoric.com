"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import Marquee from "react-fast-marquee";
import { LogoMark, logos } from "@/components/logo-mark";

interface LogoReelProps {
  animationDelay?: number;
}

export function LogoReel({ animationDelay = 0 }: LogoReelProps) {
  const [playMarquee, setPlayMarquee] = useState(false);
  // It scrolls only while it is on screen.
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  return (
    <motion.div
      ref={ref}
      className="relative py-2 2xl:py-12 overflow-hidden border-b border-t border-border"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
        delay: animationDelay,
      }}
      onAnimationComplete={() => setPlayMarquee(true)}
    >
      <Marquee
        speed={40}
        gradient={false}
        autoFill
        play={playMarquee && inView}
        // The strip slides on its own compositor layer, so nothing repaints as it moves.
        className="[&_.rfm-marquee]:will-change-transform"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 100px, black calc(100% - 100px), transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 100px, black calc(100% - 100px), transparent)",
        }}
      >
        {logos.map((logo, index) => (
          // Each slot keeps the logo's full size, so the spacing is as before,
          // and holds the logo drawn smaller below 2xl.
          <div
            key={`${logo.name}-${index}`}
            className="mx-2 flex items-center justify-center [--logo-scale:0.7] 2xl:mx-6 2xl:[--logo-scale:1]"
            style={{ width: logo.width, height: logo.height || 32 }}
          >
            <LogoMark {...logo} />
          </div>
        ))}
      </Marquee>
    </motion.div>
  );
}
