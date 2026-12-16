import type { Metadata } from "next";
import Link from "next/link";
import { XLogo } from "@phosphor-icons/react/dist/ssr";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME, socials } from "@/data/socials";
import { KaboomLogo } from "./kaboom-logo";
import { WaitlistForm } from "./waitlist-form";
import { Landing } from "./landing";
import styles from "./tour.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Kaboom!! — Pixel artillery world tour",
  description: "A turn-based artillery game where every shot reshapes the world. Travel from New York to Edo Japan in eight pixel landscapes. Coming to iPhone, iPad and Mac.",
  path: "/kaboom",
  image: {
    url: "/kaboom/og.jpg", width: 1200, height: 630,
    alt: "Kaboom!! above New York’s rooftops at sunset",
  },
});

export default function KaboomPage() {
  return (
    <Landing
      credit={<Link href="/" className={styles.credit}>
        <span aria-hidden="true" className={styles.crew} />
        <span><span className={styles.by}>A game by </span>{FULL_NAME}</span>
      </Link>}
      follow={<a href={socials.x} target="_blank" rel="noopener noreferrer"
        className={styles.follow} aria-label="Follow the build on X">
        <XLogo weight="bold" size={18} /><span>Follow the build</span>
      </a>}
    >
      <h1 className={styles.title}><KaboomLogo className={styles.logo} /></h1>
      <p className={styles.description}>A turn-based artillery game where every shot reshapes the world.</p>
      <WaitlistForm />
    </Landing>
  );
}
