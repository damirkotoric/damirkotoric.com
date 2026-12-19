import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { XLogo } from "@phosphor-icons/react/dist/ssr";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME, socials } from "@/data/socials";
import { KaboomLogo } from "./kaboom-logo";
import { WaitlistForm } from "./waitlist-form";
import { Landing } from "./landing";
import styles from "./tour.module.css";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Kaboom!! — A hand-drawn artillery game",
    description:
      "Aim a cannon with Baffo and Nino in a turn-based duel where every shot reshapes the landscape. Coming to iPhone, iPad and Mac.",
    path: "/kaboom",
    image: {
      url: "/kaboom/og.jpg",
      width: 1200,
      height: 630,
      alt: "Baffo and Nino fire across a hand-drawn Sicilian bay at a red flag with angry eyes.",
    },
  }),
  icons: {
    icon: [
      { url: "/kaboom/comic/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/kaboom/comic/short-fuse.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: "/kaboom/comic/apple-touch-icon.png",
  },
};

export default function KaboomPage() {
  return (
    <Landing
      credit={
        <Link href="/" className={styles.credit} aria-label={`A game by ${FULL_NAME}`}>
          <Image src="/kaboom/comic/apple-touch-icon.png" alt="" width={56} height={56} unoptimized />
          <span><span className={styles.by}>A game by </span><b>{FULL_NAME}</b></span>
        </Link>
      }
      follow={
        <a href={socials.x} target="_blank" rel="noopener noreferrer"
          className={styles.follow} aria-label="Follow the build on X">
          <XLogo weight="bold" size={18} /><span>Follow the build</span>
        </a>
      }
    >
      <h1 className={styles.title}><KaboomLogo className={styles.logo} /></h1>
      <p className={styles.description}>A turn-based artillery game with a very short fuse.</p>
      <WaitlistForm />
    </Landing>
  );
}
