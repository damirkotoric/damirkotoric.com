import type { ScreenDetail } from "@/data/screen-details";
import { getImageDimensions } from "@/lib/image-dimensions";
import type { Artifact } from "./artifacts";
import { ScreenCrop } from "./screen-crop";
import { ZoomImage } from "./zoom";

function Ink({ bounds, note, ring, above }: ScreenDetail) {
  const height = (400 * bounds[3]) / bounds[2];
  const [x, y, rx, ry] = ring;
  const left = x < 200;
  const direction = above ? -1 : 1;
  const tipX = x + (left ? -1 : 1) * rx * 0.25;
  const tipY = y + direction * (ry + 5);
  const startX = left ? 159 : 241;
  const labelX = left ? 175 : 225;
  const startY = above ? -54 : height + 54;
  return (
    <svg className="dk-ink-note" viewBox={`0 ${above ? -88 : 0} 400 ${height + 88}`} aria-hidden="true">
      <g stroke="#ffcd16" fill="none" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
        <path
          transform={`translate(${x} ${y}) scale(${rx / 100} ${ry / 100})`}
          vectorEffect="non-scaling-stroke"
          d="M39 -94 C-27 -120 -103 -81 -100 5 S-36 106 15 99 C78 94 104 48 99 -12 S53 -113 -15 -97"
        />
        <path d={`M${startX} ${startY} Q${tipX} ${startY - direction * 7} ${tipX} ${tipY}
          m-12 ${direction * 16} l12 ${-direction * 16} 13 ${direction * 15}`} />
      </g>
      <text x={labelX} y={startY + 9} textAnchor={left ? "start" : "end"}
        transform={`rotate(${left ? 2 : -3} ${labelX} ${startY})`}>
        {note}
      </text>
    </svg>
  );
}

export function Closeup({ image, detail, nested }: { image: Artifact; detail: ScreenDetail; nested?: boolean }) {
  const { src, alt } = image;
  const dimensions = getImageDimensions(src)!;
  const Heading = nested ? "h4" : "h3";
  return (
    <figure className="dk-closeup">
      <figcaption>
        <Heading>{detail.title}</Heading>
        <p>{detail.copy}</p>
      </figcaption>
      <ZoomImage src={src} alt={alt} {...dimensions} preview={
        <div className="dk-annotated-screen" data-above={detail.above}>
          <ScreenCrop src={src} alt={alt} bounds={detail.bounds} />
          <Ink {...detail} />
        </div>
      } />
    </figure>
  );
}
