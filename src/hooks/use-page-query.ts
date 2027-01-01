"use client";

import { useSyncExternalStore } from "react";

// During a route transition the initial render can still see the old URL.
// Recheck the query after React commits the page, and on history traversal.
// A string snapshot stays stable even when several controls read the URL.
function watchHistory(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener("pagequerychange", update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener("pagequerychange", update);
  };
}

// replaceState doesn't fire popstate. Keep the URL as the only copy of a
// shareable selection, including when someone returns with the Back button.
export function replacePageQuery(url: URL) {
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event("pagequerychange"));
}

export function usePageQuery() {
  const query = useSyncExternalStore(watchHistory, () => location.search, () => "");
  return new URLSearchParams(query);
}
