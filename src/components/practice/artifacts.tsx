import { ArrowUpRight, CirclePlay } from "lucide-react";
import type { ImageBlock } from "@/lib/portfolio-data";
import { getImageDimensions } from "@/lib/image-dimensions";
import { ProjectFilm } from "./project-film";
import Image from "next/image";
import { ZoomImage } from "./zoom";

export type Artifact = ImageBlock["images"][number];
export function Artwork({ image, single, eager }: { image: Artifact; single?: boolean; eager?: boolean }) {
  const { src, alt, caption } = image;
  const { width, height } = getImageDimensions(src) || { width: 1600, height: 900 };
  const file = src.split("?")[0];
  if (image.youtubePoster) {
    const youtubeId = new URL(src).searchParams.get("v");
    if (youtubeId) return (
      <div className="dk-figure">
        <ProjectFilm youtubeId={youtubeId} title={alt} poster={image.youtubePoster} eager={eager} />
      </div>
    );
  }
  if (file.startsWith("https://"))
    return (
      <a className="dk-video-link" href={src} target="_blank" rel="noopener noreferrer">
        <CirclePlay />
        {caption || alt}
        <ArrowUpRight />
      </a>
    );
  if (/\.(mp4|gif|webm)$/.test(file)) {
    const key = file.split("/").slice(-2).join("-").split(".")[0];
    const base = "/media/work/" + key;
    return (
      <figure className="dk-figure dk-motion-example">
        <video
          src={file.endsWith(".gif") ? base + ".mp4" : src}
          title={alt}
          aria-label={alt}
          controls
          playsInline
          preload="none"
          muted
          poster={base + ".jpg"}
          width={width}
          height={height}
        />
        <figcaption>{caption || alt}</figcaption>
      </figure>
    );
  }
  if (single) {
    return (
      <figure className="dk-figure">
        <Image
          className="dk-full-image"
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? "eager" : "lazy"}
          sizes="(max-width:1550px) 88vw, 1344px"
        />
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    );
  }
  return (
    <ZoomImage
      src={src}
      alt={alt}
      width={width}
      height={height}
      caption={caption}
      eager={eager}
    />
  );
}
export function Gallery({ images, eager = false, full = false, enlarge = false }: { images: Artifact[]; eager?: boolean; full?: boolean; enlarge?: boolean }) {
  if (!images.length) return null;
  const count = images.length;
  if (full && count > 1) {
    return images.map((image, i) => <Gallery key={image.src} images={[image]} eager={eager && i === 0} />);
  }
  return (
    <div className={"dk-photo-grid" + (count === 3 ? " is-trio" : "")}>
      {images.map((img, i) => (
        <Artwork key={img.src} image={img} single={count === 1 && !enlarge} eager={eager && i === 0} />
      ))}
    </div>
  );
}
