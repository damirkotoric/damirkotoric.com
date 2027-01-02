import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { zipSync, strToU8 } from "fflate";
import { layers, withOptions } from "./regions";
import { emailBody, emailSubject, modelPhoto, money, recipient, salesRows, type Design, type Result } from "./quoting";
import { SITE_URL } from "@/data/socials";
import { plan } from "./plan";

// This module and the PDF/ZIP libraries are loaded only on an explicit download.
const pine = rgb(.09, .18, .145);
const muted = rgb(.305, .37, .32);
const paper = rgb(.969, .961, .933);
const line = rgb(.79, .798, .755);
const width = 595;
const height = 842;
const left = 40;
const right = width - left;

async function imageBytes(src: string, design?: Design) {
  const drawing = !design;
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = drawing ? 1550 : 1134;
  canvas.height = Math.round(canvas.width * image.naturalHeight / image.naturalWidth);
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("Canvas unavailable");
  pen.fillStyle = "#f7f5ee";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (design?.upgrades.length) {
    const upgraded = new Image();
    upgraded.src = withOptions(design.model);
    await upgraded.decode();
    for (const { option, points } of layers(design.model)) {
      if (!design.upgrades.includes(option)) continue;
      pen.save();
      pen.beginPath();
      for (const [x, y] of points) pen.lineTo(x * canvas.width / 100, y * canvas.height / 100);
      pen.clip();
      pen.drawImage(upgraded, 0, 0, canvas.width, canvas.height);
      pen.restore();
    }
  }
  return await new Promise<Uint8Array>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) return reject(new Error("Could not render cabin"));
      blob.arrayBuffer().then(bytes => resolve(new Uint8Array(bytes)), reject);
    }, drawing ? "image/png" : "image/jpeg", .9);
  });
}

type Cache = Map<string, Promise<Uint8Array>>;
function cached(cache: Cache, src: string, design?: Design) {
  const key = design ? src + "/" + [...design.upgrades].sort().join(",") : src;
  if (!cache.has(key)) cache.set(key, imageBytes(src, design));
  return cache.get(key)!;
}

async function makePDF({ lead, price, quote }: Result, rate: number, cache: Cache) {
  const { cabin, lines, freight, total, distance } = price;
  if (total === null || freight === null) throw new Error("Site review required");
  const document = await PDFDocument.create();
  document.setTitle("Tarn Cabins / " + (quote ? "Final quote / " : "Estimate / ") + cabin.name + " / " + lead.id);
  document.setAuthor("Tarn Cabins (fictional project)");
  const [sans, bold, serif, photo, drawing] = await Promise.all([
    document.embedFont(StandardFonts.Helvetica),
    document.embedFont(StandardFonts.HelveticaBold),
    document.embedFont(StandardFonts.TimesRoman),
    cached(cache, modelPhoto(lead.model), lead).then(bytes => document.embedJpg(bytes)),
    cached(cache, plan(lead).src).then(bytes => document.embedPng(bytes)),
  ]);
  function page(n: number) {
    const sheet = document.addPage([width, height]);
    sheet.drawRectangle({ x: 0, y: 0, width, height, color: paper });
    function text(value: string, x: number, y: number, size: number, font: PDFFont = sans, color = pine, alignRight = false) {
      sheet.drawText(value, { x: alignRight ? x - font.widthOfTextAtSize(value, size) : x, y: height - y, size, font, color });
    }
    function stroke(x1: number, y1: number, x2: number, y2: number, thickness = .65, color = line) {
      sheet.drawLine({ start: { x: x1, y: height - y1 }, end: { x: x2, y: height - y2 }, color, thickness });
    }
    const rule = (top: number) => stroke(left, top, right, top);
    function paragraph(content: string, y: number, size: number, max: number) {
      let row = "";
      for (const word of content.split(" ")) {
        const next = row ? row + " " + word : word;
        if (sans.widthOfTextAtSize(next, size) > max) {
          text(row, left, y, size, sans, muted);
          y += size * 1.49;
          row = word;
        } else row = next;
      }
      text(row, left, y, size, sans, muted);
    }
    for (const offset of [40, 49]) {
      stroke(offset, 51, offset + 9, 36, 1.9, pine);
      stroke(offset + 9, 36, offset + 18, 51, 1.9, pine);
    }
    stroke(40, 50, 67, 50, 1.9, pine);
    text("T A R N", 74, 50, 16, bold);
    text((quote ? "FINAL QUOTE" : "CABIN ESTIMATE") + "     /     " + lead.id, right, 48, 9, bold, muted, true);
    rule(784);
    text("Tarn Cabins   /   Tasmania", left, 806, 9.5, bold);
    text("Sample project. All figures are illustrative.", 208, 806, 9, sans, muted);
    text("0" + n + "   /   02", right, 806, 9, bold, pine, true);
    return { sheet, text, paragraph, rule };
  }

  const first = page(1);
  first.sheet.drawImage(photo, { x: left, y: height - 421, width: right - left, height: (right - left) / 1.5 });
  first.text(cabin.name, left - 1, 494, 58, serif);
  first.text(cabin.rooms + "   /   " + cabin.width * cabin.length + " m²", right, 490, 13, sans, muted, true);
  first.paragraph(cabin.description, 533, 14, 438);
  first.rule(592);
  const personal = lead.contact === "visitor";
  first.text(personal ? "TRUCK ACCESS" : "PREPARED FOR", left, 623, 9, bold, muted);
  first.text(personal ? "Clear" : lead.name, left, 648, 17, bold);
  first.text("SITE", 305, 623, 9, bold, muted);
  first.text(lead.town + "  /  " + lead.km + " km", 305, 648, 17, bold);
  first.rule(675);
  first.text(quote ? "Final quote" : "Estimated total", left, 725, 22, serif);
  first.text(money(total), right, 727, 34, serif, pine, true);
  first.text("AUD, including GST and standard delivery", right, 752, 11, sans, muted, true);

  const second = page(2);
  second.text("Your floor plan", left, 114, 35, serif);
  second.text(cabin.material, right, 111, 12, sans, muted, true);
  const scaled = drawing.scaleToFit(right - left, 226);
  second.sheet.drawImage(drawing, { ...scaled, x: (width - scaled.width) / 2, y: height - 246 - scaled.height / 2 });
  second.text(quote ? "Concept plan. Design and site access confirmed by phone." : "Concept only. Final dimensions and site access need confirmation.", left, 383, 10, sans, muted);
  second.rule(404);
  second.text("Selections", left, 446, 26, serif);
  second.text("AUD  /  INCL. GST", right, 445, 9, bold, muted, true);
  const items = [...lines, { label: freight ? "Delivery  ·  " + distance + " km × " + money(rate) : "Delivery  ·  First 50 km", amount: freight }];
  items.forEach(({ label, amount }, i) => {
    second.text(label, left, 480 + i * 30, 12);
    second.text(amount ? money(amount) : "Included", right, 480 + i * 30, 12, sans, pine, true);
  });
  second.rule(617);
  second.text(quote ? "Final quote" : "Estimate", left, 650, 18, bold);
  second.text(money(total), right, 650, 18, bold, pine, true);
  second.paragraph("The cabin includes a fitted kitchen, bathroom and standard deck. Standard delivery includes the first 50 km from our workshop. Allow separately for site preparation, foundations, permits and utility connections. " +
    (quote ? "Design or route changes require a new quote." : "This is a rough estimate. We’ll email a final quote after a call to confirm the design and site access."), 695, 11.5, 470);
  return document.save();
}

export async function proposal(row: Result, rate: number) {
  const bytes = await makePDF(row, rate, new Map());
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function salesPack(rows: Result[], rate: number) {
  const files: Record<string, Uint8Array> = { "Tarn-sales.csv": strToU8(salesRows(rows)) };
  const cache: Cache = new Map();
  for (const row of rows) {
    if (row.state === "duplicate") continue;
    const name = row.lead.id + "-" + row.price.cabin.name;
    const subject = emailSubject(row);
    const link = row.alternative ? "\n\nSee the revised design\n" + SITE_URL + row.alternative.path : "";
    const header = "To: " + recipient(row) + "\nSubject: " + subject + "\n\n";
    const sent = row.quote === "sent" || row.followedUp || (row.state === "ready" && !row.quote);
    files[(sent ? "Simulated emails/" : "Draft replies/") + name + ".txt"] = strToU8(header + emailBody(row) + link + "\n");
    if (row.state === "ready") {
      const folder = row.quote === "sent" ? "Final quotes/" : row.quote ? "For review/" : "Estimates/";
      files[folder + name + ".pdf"] = await makePDF(row, rate, cache);
    }
  }
  return new Blob([new Uint8Array(zipSync(files, { level: 0 }))], { type: "application/zip" });
}
