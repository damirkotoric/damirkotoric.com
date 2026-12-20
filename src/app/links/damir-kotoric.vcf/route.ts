import { readFile } from "node:fs/promises";
import path from "node:path";
import { EMAIL, FULL_NAME, HANDLE, NAME, ROLE, SITE_URL, socials } from "@/data/socials";

export const dynamic = "force-static";

// vCard 3.0 requires lines folded at 75 octets, continuations start with a space.
function fold(line: string): string {
  const parts: string[] = [];
  let part = "";
  let bytes = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char, "utf8");
    if (bytes + size > 75) {
      parts.push(part);
      part = " ";
      bytes = 1;
    }
    part += char;
    bytes += size;
  }
  return [...parts, part].join("\r\n");
}

export async function GET() {
  const photo = await readFile(path.join(process.cwd(), "public/images/damir-contact.jpg"));

  const card = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${NAME.last};${NAME.first};;;`,
    `FN:${FULL_NAME}`,
    `TITLE:${ROLE}`,
    `EMAIL;TYPE=INTERNET:${EMAIL}`,
    `URL:${SITE_URL}`,
    `X-SOCIALPROFILE;type=linkedin;x-user=${HANDLE}:${socials.linkedIn}`,
    `PHOTO;ENCODING=b;TYPE=JPEG:${photo.toString("base64")}`,
    "END:VCARD",
  ]
    .map(fold)
    .join("\r\n");

  return new Response(`${card}\r\n`, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'inline; filename="damir-kotoric.vcf"',
    },
  });
}
