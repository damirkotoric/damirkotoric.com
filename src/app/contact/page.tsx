import { Frame } from "@/components/practice/frame";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME } from "@/data/socials";
import { ContactBrief } from "./contact-brief";

export const metadata = pageMetadata({
  title: "Hire " + FULL_NAME + " — Product design and development",
  description:
    "Get in touch about a fixed-price automation build or a monthly retainer for product design and development.",
  path: "/contact",
  image: { url: "/images/share/contact.jpg", width: 1200, height: 630, alt: "Work with Damir Kotorić" },
});

export default function Contact() {
  return (
    <Frame invite={false}>
      <ContactBrief />
    </Frame>
  );
}
