/**
 * Local, build-time sizes for the most visited surfaces. Filenames are shared
 * between the browser and scripts/prepare-art.ts. The original zoomable media
 * always lives at the unmodified source URL.
 */
export function artWidths(src: string) {
  if (src.startsWith("/images/keepsakes/")) return [256, 400, 800];
  if (src.startsWith("/films/") && src.endsWith("/poster.jpg")) return [432, 720, 1088, 1600];
  if (src.startsWith("/images/decisions/") && src.endsWith(".jpg")) return [256, 432, 672, 840];
  if (/^\/images\/damir(-dark)?\.avif$/.test(src)) return [736, 1080, 1478];
  if (/^\/images\/hero\/stylespin(-dark)?\.avif$/.test(src)) return [160, 256, 384, 600];
  if (/^\/images\/hero\/donotstay-panel(-dark)?\.avif$/.test(src)) return [144, 208, 288, 444];
  if (src === "/images/studio/beamy-iphone-player.jpg") return [124, 184, 256, 388];
  if (src === "/images/studio/beamy-mac-library.jpg") return [300, 480, 768, 1120, 1540];
  if (src === "/images/studio/gatsby-audio.jpg") return [180, 240, 300];
  if (!src.startsWith("/images/portfolio/")) return [];
  if (/\/(gsq\/map-region-selector|nsw-cdp\/scale-download)\.avif$/.test(src)) return [480, 800, 1200, 1600];
  if (src.endsWith("/_og.jpg")) return [112, 208, 360, 480, 768, 1200];
  if (/\/booking-ui-[123]\.avif$/.test(src)) return [160, 256, 384, 576, 800];
  if (/\/(creative-ai\/ideaverse-explore|general-assembly\/cover)\.avif$/.test(src)) return [112, 208, 288];
  if (/\/(brokerengine-ui|giza-hero)\.avif$/.test(src)) return [112, 208, 288, 480, 768, 1080, 1440];
  if (/\/(beyondwords-ui|nametag\/ds-components|orpheus\/cover|(rankdat|donotstay|stylespin)-poster)\.avif$/.test(src))
    return [112, 208, 360, 480, 768, 1080, 1440];
  if (/\/deals-(before|after)\.avif$/.test(src)) return [640, 864, 1360, 1920, 2480];
  if (src.endsWith("/beamy/beamy-poster.jpg")) return [112, 208, 360, 480, 768, 1200];
  if (src.endsWith("/sprint-ideas.avif")) return [112, 208, 288, 480, 768, 960];
  return [];
}
export function artPath(src: string, width: number) {
  if (src.startsWith("/images/keepsakes/") && width === 800) return src;
  if (src.startsWith("/films/")) {
    return "/fit" + src.slice(0, -4) + "-" + width + ".webp";
  }
  if (src.startsWith("/images/damir") && width === 1478) return src;
  const ext = src.endsWith(".avif") && !src.includes("deals-") ? "avif" : "webp";
  return "/fit/" + src.substring(8, src.lastIndexOf(".")) + "-" + width + "." + ext;
}
export function artSet(src: string) {
  return (
    artWidths(src)
      .map((w) => artPath(src, w) + " " + w + "w")
      .join(", ") || undefined
  );
}
