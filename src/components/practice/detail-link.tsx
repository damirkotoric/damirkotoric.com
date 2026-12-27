"use client";

import { createContext, useContext, type ComponentPropsWithoutRef } from "react";
import type { DecisionKey } from "@/data/decisions";
import { canPrepare } from "@/components/route-link";

export type Detail = { id: "trial" | DecisionKey; href: string; project?: string };
export const DetailContext = createContext<{
  show: (detail: Detail, opener: HTMLAnchorElement) => void;
  prepare: () => void;
} | null>(null);

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  detail: Detail["id"];
  project?: string;
  playFilm?: boolean;
  href?: string;
};

/** A real, shareable destination for new tabs, search engines and visits without JavaScript. */
export function DetailLink({ detail, project, href, playFilm, onClick, ...props }: Props) {
  const host = useContext(DetailContext);
  const url = href ?? (detail === "trial" ? "/services#pricing" : "/decisions/" + detail);
  if (playFilm) return <a {...props} href={url} aria-haspopup="dialog" data-film-play={detail} onClick={onClick} />;
  const prepare = () => {
    if (detail !== "trial" && canPrepare()) host?.prepare();
  };
  return (
    <a
      {...props}
      href={url}
      aria-haspopup="dialog"
      data-detail={detail}
      onFocus={prepare}
      onPointerEnter={prepare}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        onClick?.(e);
        if (!host || !window.HTMLDialogElement?.prototype.showModal || e.defaultPrevented) return;
        e.preventDefault();
        host.show({ id: detail, href: url, project }, e.currentTarget);
      }}
    />
  );
}
