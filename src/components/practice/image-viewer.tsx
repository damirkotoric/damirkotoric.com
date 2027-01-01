"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { X, Maximize2 } from "lucide-react";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  preview?: ReactNode;
  caption?: string;
  single?: boolean;
  eager?: boolean;
  label?: string;
  overlay?: ReactNode;
};

/** Keep the original accessible without JavaScript and on modified clicks. */
export function ImageViewer({ src, alt, width, height, preview, caption, single, eager, label, overlay }: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  // A full-page design needs one continuous vertical scroll. Fit ordinary pictures in the window.
  const longPage = height > width * 1.65;
  const fit = longPage ? "1360px" : (100 * width) / height + "cqh";
  const viewer = (
    <>
      <a
        className={label ? "dk-view-design" : "dk-enlarge"}
        href={src}
        aria-label={label ? undefined : "View image. " + alt}
        aria-haspopup="dialog"
        onClick={(e) => {
          if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || !modal.current?.showModal) return;
          e.preventDefault();
          setOpen(true);
          modal.current.showModal();
          // Page Up/Down needs focus on the scroll container, outside the fixed close button.
          if (longPage) modal.current.focus({ preventScroll: true });
          modal.current.scrollTop = 0;
        }}
      >
        {label ?? preview ?? (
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
          <Maximize2 size={label ? 15 : 18} />
        </span>
      </a>
      <dialog
        ref={modal}
        className="dk-lightbox"
        aria-label={caption || alt}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <button className="dk-lightbox-close" type="button" aria-label="Close image" onClick={() => modal.current?.close()}>
          <X size={22} aria-hidden="true" />
        </button>
        {open && (
          <div className="dk-lightbox-art" style={{ width: `min(${width}px, ${fit})`, aspectRatio: width / height }}>
            <Image src={src} alt={alt} width={width} height={height} loading="eager" unoptimized />
            {overlay}
          </div>
        )}
      </dialog>
    </>
  );
  if (label) return viewer;
  return (
    <figure className="dk-figure">
      {viewer}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
