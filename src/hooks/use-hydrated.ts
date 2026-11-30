import { useSyncExternalStore } from "react";

const subscribeNever = () => () => {};

/**
 * False during server render and hydration, true afterwards. Gate anything
 * the server can't know (theme, motion preference) behind it so the first
 * client render matches the server's markup.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}
