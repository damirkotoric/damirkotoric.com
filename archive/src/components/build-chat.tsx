"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion } from "motion/react";

const AVATAR = "/images/mvp-montage/damir-avatar.webp";
// Same source the toolbelt uses for the Claude mark, so there is one of them.
const CLAUDE_MARK = "https://cdn.simpleicons.org/claude";

/**
 * The pieces of a build session between me and Claude, shared by every replay
 * of one on the site. Text size comes from the parent, so each replay sets its
 * own scale.
 */

/** Claude's side: its mark, then the message. */
export function ClaudeMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-end gap-2">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background">
        <img src={CLAUDE_MARK} alt="" width={28} height={28} className="size-3.5 dark:hidden" />
        <img
          src={`${CLAUDE_MARK}/ffffff`}
          alt=""
          width={28}
          height={28}
          className="hidden size-3.5 dark:block"
        />
      </span>
      <div className="rounded-2xl rounded-bl-sm bg-background px-3 py-2">{children}</div>
    </div>
  );
}

/** My side: the message, then my avatar. */
export function MyMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-end gap-2 self-end">
      <p className="rounded-2xl rounded-br-sm bg-foreground px-3 py-2 text-background">{children}</p>
      <Image src={AVATAR} alt="" width={192} height={192} className="size-6 shrink-0 rounded-full" />
    </div>
  );
}

/** What Claude is doing right now, with a pulse to show it is still at it. */
export function WorkingStatus({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-muted-foreground">
      <motion.span
        className="size-1.5 shrink-0 rounded-full bg-foreground"
        animate={{ opacity: [1, 0.25, 1] }}
        transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
      />
      {children}
    </span>
  );
}
