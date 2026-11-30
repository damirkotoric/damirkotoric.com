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
  ...motionProps
}: { text: string; className: string } & MotionProps) {
  return (
    // `className` places the centre of the avatar pin, not the corner of the comment.
    <motion.div
      className={`absolute z-10 flex -translate-x-3.5 -translate-y-3.5 items-start gap-1.5 ${className}`}
      {...motionProps}
    >
      <Image
        src={AVATAR}
        alt=""
        width={192}
        height={192}
        className="size-7 shrink-0 rounded-full rounded-bl-none border border-background shadow-layered"
      />
      {/* On a dark wireframe a background-coloured comment disappears into it, so it takes the highlight colour there. */}
      <span className="rounded-lg rounded-tl-none border border-border bg-background px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shadow-layered dark:border-transparent dark:bg-highlight dark:text-highlight-foreground">
        {text}
      </span>
    </motion.div>
  );
}
