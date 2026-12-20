import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFString, rgb, type PDFPage } from "pdf-lib";
import { overviewFiles } from "@/data/overviews";
import { SITE_URL } from "@/data/socials";
import { isPreview } from "@/lib/preview";

function previewOrigin(request: Request) {
  // Do not bake an arbitrary Host or forwarded header into a download.
  const host = request.headers.get("host") ?? "";
  if (/^(127\.0\.0\.1|localhost|\[::1\])(:\d{1,5})?$/.test(host) && URL.canParse("http://" + host)) {
    return new URL("http://" + host).origin;
  }
  return process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : null;
}

// The service sheets put the QR beside its label. The reel puts it above.
// A phone can't scan its way to a computer's loopback address. Keep the
// clickable annotation and the original caption, with a play button instead.
function previewButton(page: PDFPage, rect: PDFArray, reel: boolean) {
  const { x, y, width, height } = rect.asRectangle();
  const box = reel
    ? { x, y: y + 18, width, height: height - 18 }
    : { x: x + width - height, y, width: height, height };
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  page.drawRectangle({ ...box, color: rgb(1, 1, 1) });
  page.drawCircle({ x: cx, y: cy, size: 28, color: rgb(1, 0.81, 0.09) });
  page.drawSvgPath("M -6 -10 L 11 0 L -6 10 Z", { x: cx, y: cy, color: rgb(0.07, 0.07, 0.08) });
}

type Context = { params: Promise<{ filename: string }> };

export async function GET(request: Request, context: Context) {
  const { filename } = await context.params;
  const file = Object.values(overviewFiles).find((name) => name === filename);
  if (!isPreview || !file) return new Response(null, { status: 404 });

  const origin = previewOrigin(request);
  const bytes = await readFile(join(process.cwd(), "public/working-together", file));
  if (!origin) return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "application/pdf" } });

  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  const [page] = pdf.getPages();
  const annotations = page.node.Annots();
  for (let i = 0; annotations && i < annotations.size(); i++) {
    const link = annotations.lookup(i, PDFDict);
    const action = link.lookupMaybe(PDFName.of("A"), PDFDict);
    const uri = action?.lookup(PDFName.of("URI"));
    if (!action || !(uri instanceof PDFString || uri instanceof PDFHexString)) continue;
    const url = uri.decodeText();
    if (!url.startsWith(SITE_URL + "/")) continue;
    action.set(PDFName.of("URI"), PDFString.of(origin + url.slice(SITE_URL.length)));

    const rect = link.lookup(PDFName.of("Rect"), PDFArray);
    if (rect.asRectangle().y < page.getHeight() / 4 && /#(film|reel)$/.test(url)) {
      previewButton(page, rect, url.endsWith("#reel"));
    }
  }
  return new Response(new Uint8Array(await pdf.save()), {
    headers: { "Content-Type": "application/pdf", "Cache-Control": "private, no-store" },
  });
}
