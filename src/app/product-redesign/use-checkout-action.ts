import { useEffect, useRef, useState, type KeyboardEvent } from "react";

// The same button becomes Pay after Review. One double-tap or held key
// must never count as both actions, even when the screen changes instantly.
export function useCheckoutAction(action: () => void) {
  const [waiting, setWaiting] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return {
    "aria-disabled": waiting || undefined,
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      if (event.repeat && event.key === "Enter") event.preventDefault();
    },
    onClick() {
      if (waiting) return;
      setWaiting(true);
      timer.current = window.setTimeout(() => setWaiting(false), 500);
      action();
    },
  };
}
