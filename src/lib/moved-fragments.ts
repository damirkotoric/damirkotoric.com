import { archiveFilm, filmPath } from "../data/films";

// Links to a specific entry take precedence over the project's former index.
const formerEntries = new Map([
  ["/work/booking-com#decision-testing-the-pay-button", "/craft/testing-the-pay-button"],
  ["/work/nsw-climate-data-portal#decision-tree-test-or-first-click", "/craft/tree-test-or-first-click"],
  ["/work/brokerengine#decision-filters-in-a-busy-workflow", "/work/brokerengine#task-board"],
  ["/work/beyondwords#decision-semantic-colours", "/work/beyondwords#design-system"],
  ["/work/resell-calendar#decision-after-the-last-entry", "/work/resell-calendar#raffles"],
  ["/products/stylespin#decision-the-cost-of-a-good-photo", "/products/stylespin#demo"],
  ["/work/envato#decision-a-seat-in-the-test", "/work/envato#research"],
  ["/work/teaching-at-general-assembly#decision-teach-the-handoff", "/work/teaching-at-general-assembly#teaching"],
  ["/work/brokerengine#decision-saved-filters-first", "/work/brokerengine#task-board"],
  ["/work/brokerengine#decision-recognise-a-note", "/work/brokerengine#task-board"],
  ["/work/boston-north-end#decision-a-bronze-map", "/work/boston-north-end#walking-tour"],
  ["/work/nametag#decision-the-last-collectible", "/work/nametag#claim-states"],
  ["/work/cosmitto#decision-the-third-course", "/work/cosmitto#provider-portal"],
]);

const formerProjects = new Map([
  ["booking-com", "/craft/testing-the-pay-button"],
  ["nsw-climate-data-portal", "/craft/tree-test-or-first-click"],
  ["stylespin", "/products/stylespin#demo"],
  ["envato", "/work/envato#research"],
  ["teaching-at-general-assembly", "/work/teaching-at-general-assembly#teaching"],
  ["boston-north-end", "/work/boston-north-end#walking-tour"],
  ["cosmitto", "/work/cosmitto#provider-portal"],
  ["beyondwords", "/work/beyondwords#design-system"],
  ["resell-calendar", "/work/resell-calendar#raffles"],
]);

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
  } else {
    const project = url.pathname.match(/^\/(?:work|products)\/([^/]+)$/)?.[1];
    const filter = url.pathname === "/decisions" && url.hash.startsWith("#project-")
      ? url.hash.slice("#project-".length) : undefined;
    const target = formerEntries.get(url.pathname + url.hash)
      ?? (filter ? formerProjects.get(filter) : undefined)
      ?? (project && url.hash === "#decisions" ? formerProjects.get(project) : undefined)
      ?? (url.pathname === "/decisions" && url.hash === "#topic-learn" ? "/craft#measurement" : undefined);
    if (!target) return;
    const destination = new URL(target, url);
    destination.search = url.search;
    return destination;
  }
  return url;
}
