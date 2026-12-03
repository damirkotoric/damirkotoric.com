"use client";

import Image from "next/image";
import { motion, type MotionProps } from "motion/react";

const AVATAR = "/images/mvp-montage/damir-avatar.webp";

/**
 * A review comment pinned to the thing it is about: an avatar whose centre
 * sits on the anchor point, with the note beside it.
 *
 * Timing is the caller's, since one caller plays it on a schedule and the
 * other holds it on screen.
 */
export function CommentPin({
  text,
  className,
  side = "right",
  ...motionProps
}: { text: string; className: string; side?: "right" | "left" } & MotionProps) {
  const left = side === "left";
  return (
    // `className` places the centre of the avatar pin, not the corner of the
    // comment. Anchors near the right edge take side="left" and are positioned
    // with `right-*`, so the note runs back into the picture instead of off it.
    <motion.div
      className={`absolute z-10 flex -translate-y-3.5 items-start gap-1.5 ${left ? "translate-x-3.5 flex-row-reverse" : "-translate-x-3.5"} ${className}`}
      {...motionProps}
    >
      <Image
        src={AVATAR}
        alt=""
        width={192}
        height={192}
        className={`size-7 shrink-0 rounded-full border border-background shadow-layered dark:border-muted-foreground/60 ${left ? "rounded-br-none" : "rounded-bl-none"}`}
      />
      {/* On a dark wireframe a background-coloured comment disappears into it, so it takes the highlight colour there. */}
      <span className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shadow-layered dark:border-transparent dark:bg-highlight dark:text-highlight-foreground">
        {text}
      </span>
    </motion.div>
  );
}
