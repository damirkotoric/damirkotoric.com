import { Children, ReactNode } from "react";
import { cn } from "@/lib/utils";

// CSS-driven so the entrance starts on first paint instead of waiting for JavaScript.
// A page can hold the copy back with --hero-copy-delay, and keep it hidden
// until then with --hero-copy-from-opacity: 0 (otherwise it never fades:
// half-transparent buttons over the dark theme read as a wireframe).
const enter = "animate-in fill-mode-both duration-700 ease-out motion-reduce:animate-none";
const slideIn = "slide-in-from-bottom-6 [--tw-enter-opacity:var(--hero-copy-from-opacity,1)]";
const delayed = (seconds: number) => `calc(var(--hero-copy-delay, 0s) + ${seconds}s)`;

interface HeroContentProps {
  children: ReactNode;
  staggerDelay?: number;
  baseDelay?: number;
}

export function HeroContent({
  children,
  staggerDelay = 0.06,
  baseDelay = 0,
}: HeroContentProps) {
  const childArray = Children.toArray(children);

  return (
    <>
      {childArray.map((child, index) => (
        <div
          key={index}
          className={cn(enter, slideIn)}
          style={{ animationDelay: delayed(baseDelay + index * staggerDelay) }}
        >
          {child}
        </div>
      ))}
    </>
  );
}

interface AnimateInProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  fadeOnly?: boolean;
}

export function AnimateIn({ children, delay = 0, className, fadeOnly = false }: AnimateInProps) {
  return (
    <div
      className={cn(enter, fadeOnly ? "fade-in" : slideIn, className)}
      style={{ animationDelay: delayed(delay) }}
    >
      {children}
    </div>
  );
}
