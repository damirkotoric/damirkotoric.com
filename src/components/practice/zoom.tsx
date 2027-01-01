"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { X, Maximize2, ZoomIn, ZoomOut } from "lucide-react";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  preview?: ReactNode;
  caption?: string;
  single?: boolean;
  eager?: boolean;
};

/** Keep the original available to visitors without JS, or when the image is opened in a new tab. */
export function ZoomImage({ src, alt, width, height, preview, caption, single, eager }: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const wide = width / height > 1.3;
  function toggle() {
    const area = scroll.current;
    if (!area) return;
    const left = (area.scrollLeft + area.clientWidth / 2) / area.scrollWidth;
    const top = (area.scrollTop + area.clientHeight / 2) / area.scrollHeight;
    setZoom(!zoom);
    requestAnimationFrame(() =>
      area.scrollTo(
        left * area.scrollWidth - area.clientWidth / 2,
        top * area.scrollHeight - area.clientHeight / 2,
      ),
    );
  }
  return (
    <figure className="dk-figure">
      <a
        className="dk-enlarge"
        href={src}
        aria-label={"Enlarge image. " + alt}
        aria-haspopup="dialog"
        onClick={(e) => {
          if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || !modal.current?.showModal) return;
          e.preventDefault();
          setOpen(true);
          modal.current.showModal();
        }}
      >
        {preview ?? (
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={eager ? "eager" : "lazy"}
            sizes={
              single
                ? "(max-width:1550px) 88vw, 1344px"
                : "(max-width:760px) 90vw, (max-width:1550px) 44vw, 672px"
            }
          />
        )}
        <span className="dk-zoom-icon" aria-hidden="true">
          <Maximize2 size={18} />
        </span>
      </a>
      {caption && <figcaption>{caption}</figcaption>}
      <dialog
        ref={modal}
        className="dk-zoom"
        aria-label={"Image viewer. " + alt}
        onClose={() => {
          setOpen(false);
          setZoom(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <div className="dk-zoom-bar">
          <span>{caption || alt}</span>
          <button
            type="button"
            aria-label={zoom ? "Fit to window" : "Show full size"}
            aria-pressed={zoom}
            onClick={toggle}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button type="button" aria-label="Close image" onClick={() => modal.current?.close()}>
            <X />
          </button>
        </div>
        <div
          className="dk-zoom-space"
          data-large={zoom}
          ref={scroll}
          tabIndex={0}
          aria-label="Image area"
          role="region"
        >
          {open && (
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading="eager"
              unoptimized
              data-wide={wide}
              onClick={toggle}
            />
          )}
        </div>
      </dialog>
    </figure>
  );
}
