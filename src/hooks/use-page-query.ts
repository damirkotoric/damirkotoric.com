"use client";

import { useSyncExternalStore } from "react";

// During a route transition the initial render can still see the old URL.
// Recheck the query after React commits the page, and on history traversal.
// A string snapshot stays stable even when several controls read the URL.
function watchHistory(update: () => void) {
  window.addEventListener("popstate", update);
  return () => window.removeEventListener("popstate", update);
}

export function usePageQuery() {
  const query = useSyncExternalStore(watchHistory, () => location.search, () => "");
  return new URLSearchParams(query);
}
