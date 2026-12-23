import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Faint dot grid used behind animated canvases, so they read as a surface rather than a void. */
export const dottedCanvas =
  "bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-[size:14px_14px]";
