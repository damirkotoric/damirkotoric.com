import Image from "next/image";
import { getImageDimensions } from "@/lib/image-dimensions";
import "./closeup.css";

// Source-pixel bounds keep the type and controls exactly as they were designed.
export function ScreenCrop({ src, bounds, alt, className = "" }: {
  src: string;
  bounds: [number, number, number, number];
  alt: string;
  className?: string;
}) {
  const { width, height } = getImageDimensions(src)!;
  const [x, y, w, h] = bounds;
  return (
    <div className={"dk-detail-crop " + className} style={{ aspectRatio: w / h }}>
      <Image src={src} width={width} height={height} alt={alt} unoptimized style={{
        width: (100 * width / w) + "%",
        transform: `translate(${-100 * x / width}%, ${-100 * y / height}%)`,
      }} />
    </div>
  );
}
