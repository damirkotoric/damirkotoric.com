import { Gallery, type Artifact } from "./artifacts";
import { ScreenViews } from "./screen-views";

type View = [label: string, file: string, alt: string];
const originals: Record<string, { background: string; screens: View[] }> = {
  "resell-calendar": {
    background: "resell-calendar/_bg",
    screens: [
      ["Desktop", "resell-calendar/_desktop", "Resell Calendar homepage with featured news and upcoming releases"],
      ["Mobile", "resell-calendar/_mobile", "Resell Calendar news and releases on a phone"],
    ],
  },
  krakatoa: {
    background: "krakatoa/background",
    screens: [
      ["Desktop", "krakatoa/desktop", "Krakatoa marketplace with the featured weapon skin and a countdown"],
      ["Mobile", "krakatoa/mobile", "Krakatoa marketplace on a phone"],
    ],
  },
  "gsq-open-data-portal": {
    background: "gsq/gsq-bg",
    screens: [
      ["Homepage", "gsq/gsq-ui-desktop", "Search by keyword, browse data types or select a region on the homepage"],
      ["Map", "gsq/gsq-ui-modal", "Region selector with coordinates and the rectangle drawn over Queensland"],
    ],
  },
  "nsw-climate-data-portal": {
    background: "nsw-cdp/nsw-cdp-bg",
    screens: [
      ["Desktop", "nsw-cdp/nsw-cdp-ui-desktop", "Climate Data Portal homepage with dataset search and reports"],
      ["Mobile", "nsw-cdp/nsw-cdp-ui-mobile", "Climate Data Portal homepage on a phone"],
    ],
  },
};

export function ProjectCover({ slug, image }: { slug: string; image: Artifact }) {
  const versions = originals[slug];
  const cover = <Gallery key="cover" images={[image]} eager />;
  if (!versions) return cover;
  const { screens, background } = versions;
  return (
    <ScreenViews labels={["Overview", ...screens.map(([name]) => name)]}>
      {[
        cover,
        ...screens.map(([label, file, alt]) => (
          <div key={file} className="dk-original-view" data-phone={label === "Mobile"}
            style={{ backgroundImage: 'url(/images/portfolio/' + background + '.avif)' }}>
            <Gallery images={[{ src: "/images/portfolio/" + file + ".avif", alt }]} />
          </div>
        )),
      ]}
    </ScreenViews>
  );
}
