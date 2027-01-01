"use client";

import { useHydrated } from "@/hooks/use-hydrated";
import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";

const translations = [
  {
    lang: "en", name: "English", label: "English", dir: "ltr",
    title: "The Treasures of St Catherine’s Monastery",
    description: "A collection of sacred manuscripts, murals and icons.",
    items: "450 items",
    mosaic: "The gallery starts with a gold icon at the top left.",
    collections: "Our collections",
    labels: ["Icons", "Manuscripts", "Murals"],
  },
  {
    lang: "el", name: "Greek", label: "Ελληνικά", dir: "ltr",
    title: "Οι θησαυροί της Μονής της Αγίας Αικατερίνης",
    description: "Συλλογή ιερών χειρογράφων, τοιχογραφιών και εικόνων.",
    items: "450 αντικείμενα",
    mosaic: "Η συλλογή ξεκινά με μια χρυσή εικόνα επάνω αριστερά.",
    collections: "Οι συλλογές μας",
    labels: ["Εικόνες", "Χειρόγραφα", "Τοιχογραφίες"],
  },
  {
    lang: "ar", name: "Arabic", label: "العربية", dir: "rtl",
    title: "كنوز دير سانت كاترين",
    description: "مجموعة من المخطوطات المقدسة والجداريات والأيقونات.",
    items: "٤٥٠ قطعة",
    mosaic: "يبدأ المعرض بأيقونة ذهبية في أعلى اليمين.",
    collections: "مجموعاتنا",
    labels: ["أيقونات", "مخطوطات", "جداريات"],
  },
] as const;
type Translation = (typeof translations)[number];

// Boundaries fall in the gutters of each strip on the original board.
// Flex follows the page direction while each artwork keeps its orientation.
const strips = [
  { file: "icons", edges: [0, 29, 60, 86, 115, 150, 191, 216, 251, 282] },
  { file: "books", edges: [0, 90, 160, 213, 244, 278] },
  { file: "murals", edges: [0, 71, 127, 168, 206, 268, 278] },
];

function Thumbnails({ file, edges }: (typeof strips)[number]) {
  const width = edges[edges.length - 1];
  return (
    <span className="dk-sinai-strip" aria-hidden="true" style={{
      aspectRatio: width / 40,
      "--strip": `url(/fit/sinai-${file}.webp)`,
    } as CSSProperties}>
      {edges.slice(1).map((end, index) => {
        const start = edges[index];
        const size = end - start;
        return (
          <span key={start} style={{
            flex: size,
            backgroundSize: (100 * width) / size + "% 100%",
            backgroundPosition: (100 * start) / (width - size) + "% 0",
          }} />
        );
      })}
    </span>
  );
}

function Collection({ copy }: { copy: Translation }) {
  return (
    <div className="dk-sinai-page" lang={copy.lang} dir={copy.dir}>
      <Image src="/fit/sinai-header.webp" unoptimized width={1372} height={245} alt="" />
      <div className="dk-sinai-intro">
        <b>{copy.title}</b>
        <p>{copy.description}</p>
        <span>{copy.items}</span>
      </div>
      <Image
        src={copy.dir === "rtl" ? "/fit/sinai-gallery-rtl.webp" : "/fit/sinai-gallery.webp"}
        unoptimized
        width={1372}
        height={595}
        alt={copy.mosaic}
      />
      <div className="dk-sinai-collections">
        <b>{copy.collections}</b>
        <div>
          {strips.map((strip, i) => (
            <span key={strip.file}>
              <Thumbnails {...strip} />
              {copy.labels[i]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Languages({ current, select, zoom = false }: {
  current: Translation;
  select: (copy: Translation) => void;
  zoom?: boolean;
}) {
  return (
    <div className="dk-sinai-languages dk-exhibit-buttons" role="group" aria-label="St Catherine’s Monastery layouts">
      {translations.map((copy) => (
        <button
          key={copy.lang}
          lang={copy.lang}
          type="button"
          aria-pressed={copy === current}
          aria-controls={zoom ? "sinai-view" : "sinai-" + copy.lang}
          onClick={() => select(copy)}
        >
          {copy.label}
        </button>
      ))}
    </div>
  );
}

export function ArchiveStudy() {
  const ready = useHydrated();
  const viewer = useRef<HTMLDialogElement>(null);
  const [current, select] = useState<Translation>(translations[2]);
  const [open, setOpen] = useState(false);
  return (
    <div className="dk-sinai" data-ready={ready}>
      {ready && <Languages current={current} select={select} />}
      {translations.map((copy) => (
        <div className="dk-sinai-sheet" key={copy.lang} id={"sinai-" + copy.lang} data-current={copy === current}>
          <button
            type="button"
            disabled={!ready}
            aria-label={"Enlarge " + copy.name + " layout"}
            aria-haspopup="dialog"
            onClick={() => {
              select(copy);
              setOpen(true);
              viewer.current?.showModal();
              viewer.current?.focus({ preventScroll: true });
              viewer.current?.scrollTo(0, 0);
            }}
          >
            {copy.name}
            <Maximize2 size={16} aria-hidden="true" />
          </button>
          <Collection copy={copy} />
        </div>
      ))}
      <dialog
        className="dk-lightbox dk-sinai-zoom"
        aria-labelledby="sinai-title"
        ref={viewer}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) viewer.current?.close();
        }}
      >
        <span className="sr-only" id="sinai-title">St Catherine’s Monastery</span>
        <button className="dk-lightbox-close" type="button" aria-label="Close image" onClick={() => viewer.current?.close()}>
          <X size={22} aria-hidden="true" />
        </button>
        <Languages current={current} select={select} zoom />
        <div className="dk-sinai-view" id="sinai-view">
          {open && <Collection copy={current} />}
        </div>
      </dialog>
    </div>
  );
}
