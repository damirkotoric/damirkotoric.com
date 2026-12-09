"use client";

import { useState } from "react";
import type { Post } from "@/lib/blog";
import { ThemedImage } from "@/components/themed-image";
import { cn } from "@/lib/utils";

type BlogHeroProps = {
  hero: NonNullable<Post["hero"]>;
  sizes?: string;
  priority?: boolean;
};

/**
 * A post's illustration, on a muted card while it loads so the layout is not a
 * blank hole. The card is inset and rounded to match the illustration's frame,
 * which sits inside a narrow transparent margin left for its shadow, and fades
 * out once the image is in.
 */
export function BlogHero({ hero, sizes, priority }: BlogHeroProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-[1.2%] rounded-[2.6%/2.85%] bg-muted transition-opacity duration-300",
          loaded && "opacity-0",
        )}
      />
      <ThemedImage
        light={hero.light}
        dark={hero.dark}
        alt=""
        width={hero.width}
        height={hero.height}
        sizes={sizes}
        priority={priority}
        onLoad={() => setLoaded(true)}
        className="relative h-auto w-full"
      />
    </div>
  );
}
