import type { Metadata } from "next";
import { KaboomLogo } from "@/app/kaboom/kaboom-logo";
import { Bay } from "@/app/kaboom/skyline";
import styles from "@/app/kaboom/tour.module.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Capture at 1200 × 630 once the illustrated scene has loaded.
export default function KaboomOgImagePage() {
  return (
    <div className={styles.card}>
      <h1 className={styles.title}><KaboomLogo className={styles.logo} /></h1>
      <Bay night={false} still print />
    </div>
  );
}
