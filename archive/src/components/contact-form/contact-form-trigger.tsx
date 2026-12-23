import { Button } from "@/components/ui/button";
import { socials } from "@/data/socials";

export function ContactFormTrigger({ className }: { className?: string }) {
  return (
    <Button size="lg" className={className} asChild>
      <a href={socials.email}>Start the conversation</a>
    </Button>
  );
}
