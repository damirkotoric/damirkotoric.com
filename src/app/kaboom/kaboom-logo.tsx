import Image from "next/image";

export function KaboomLogo({ className }: { className?: string }) {
  return (
    <Image className={className} src="/kaboom/comic/kaboom.svg" alt="Kaboom!!"
      width={572} height={168} priority unoptimized draggable={false} />
  );
}
