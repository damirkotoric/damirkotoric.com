import type { Metadata } from "next";
import { KaboomLogo } from "@/app/kaboom/kaboom-logo";
import { Skyline } from "@/app/kaboom/skyline";
import { RooftopDuel } from "@/app/kaboom/landing";
import styles from "@/app/kaboom/tour.module.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Capture at 1200 x 630 for public/kaboom/og.jpg.
export default function KaboomOgImagePage() {
  return (
    <div className={styles.card}>
      <Skyline />
      <div className={styles.title}>
        <KaboomLogo className={styles.logo} />
      </div>
      <p>Pixel artillery world tour</p>
      <RooftopDuel night={false} still />
    </div>
  );
}
