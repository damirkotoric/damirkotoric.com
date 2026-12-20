import Image from "next/image";
import { FULL_NAME } from "@/data/socials";

export const metadata = { robots: { index: false, follow: false } };
export default function CardPreview() {
  return (
    <main>
      <Image
        src="/images/share/home.jpg"
        alt={FULL_NAME + " share card"}
        width={1200}
        height={630}
        unoptimized
        priority
      />
    </main>
  );
}
