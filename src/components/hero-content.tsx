import { Children, ReactNode } from "react";

/**
 * The hero copy. Each child sits in its own block, so a tag or inline element
 * stacks like the rest. No entrance animation: the copy is there on first paint.
 */
export function HeroContent({ children }: { children: ReactNode }) {
  return (
    <>
      {Children.toArray(children).map((child, index) => (
        <div key={index}>{child}</div>
      ))}
    </>
  );
}
