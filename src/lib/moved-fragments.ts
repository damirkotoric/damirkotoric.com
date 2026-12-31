import { archiveFilm, filmPath } from "../data/films";

// Fragments never reach the server. The old article redirects to Craft with
// a marker so a shared film or gallery link can still open the right view.
export function movedFragment(href: string) {
  const url = new URL(href);
  if (url.pathname === "/craft" && url.searchParams.get("example") === "internationalisation") {
    url.searchParams.delete("example");
    if (url.hash === "#archive-layouts") url.pathname = "/work/orpheus";
    else if (url.hash === "#film") url.hash = new URL(filmPath(archiveFilm), url).hash;
    else url.hash = url.hash === "#try" ? "archive-gallery" : "internationalisation";
  } else if (url.pathname === "/decisions" && url.hash === "#project-orpheus") {
    url.pathname = "/craft";
    url.hash = "internationalisation";
  } else if (
    url.pathname === "/work/orpheus" &&
    (url.hash === "#decisions" || url.hash === "#decision-" + archiveFilm)
  ) {
    url.hash = "archive-layouts";
  } else return;
  return url;
}
