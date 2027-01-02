/**
 * Read-only smoke test for a local production build.
 * Set PREVIEW_PORT to the local port. No outgoing email or third-party requests.
 */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { PDFDocument, PDFName } from "pdf-lib";
import { require as tsRequire } from "tsx/cjs/api";
const registry = tsRequire("../src/data/decisions.ts", import.meta.url);
const { studyList, articlePath } = tsRequire("../src/data/studies.ts", import.meta.url);
const researchPaths = studyList.map((d) => articlePath(d.slug));
const { archiveFilm, filmPath, programme } = tsRequire("../src/data/films.ts", import.meta.url);
const port = Number(process.env.PREVIEW_PORT || 3000);
assert(Number.isInteger(port) && port > 0 && port <= 65535, "Invalid PREVIEW_PORT");
const host = "http://127.0.0.1:" + port;
const base = "https://damirkotoric.com";
const live = process.argv.includes("--live");
async function get(path, status = 200) {
  const target = new URL(path, host);
  assert.equal(target.origin, host);
  const response = await fetch(target, { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, status, path + " returned " + response.status);
  return response;
}
function attrs(html, tag) {
  return Array.from(html.matchAll(new RegExp("<" + tag + "\\s+([^>]+)>", "gi")), (m) =>
    Object.fromEntries(
      Array.from(m[1].matchAll(/([\w:-]+)="([^"]*)"/g), ([, k, v]) => [k, v.replaceAll("&amp;", "&")]),
    ),
  );
}
// All indexable pages must ship as build artifacts. Catch a request-time
// API (cookies, headers, dynamic searchParams) accidentally deopting a route.
const { routes } = JSON.parse(await readFile(".next/prerender-manifest.json", "utf8"));
// Keep Craft’s media out of the server function.
const craftTrace = JSON.parse(await readFile(".next/server/app/craft/page.js.nft.json", "utf8"));
assert(!craftTrace.files.some((file) => file.includes("/public/")), "Craft bundled public assets");
const sitemap = await (await get("/sitemap.xml")).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]));
const paths = urls.map((u) => u.pathname);
const automation = "/business-process-automation-services";
assert(
  urls.every((u) => u.origin === base && !u.search && !u.hash),
  "Wrong sitemap origin or parameters",
);
assert.equal(new Set(paths).size, paths.length, "Duplicate URLs");
// The sitemap should describe the same film as the page, without a new URL
// for each orientation. Next serialises the nested video fields as XML.
assert(sitemap.includes('xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"'));
const movieIndex = new Map();
for (const [, entry] of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const clips = [...entry.matchAll(/<video:video>([\s\S]*?)<\/video:video>/g)];
  if (!clips.length) continue;
  const path = new URL(entry.match(/<loc>([^<]+)<\/loc>/)[1]).pathname;
  assert.equal(clips.length, 1, path);
  assert(path === "/" || path === "/craft" || path.startsWith("/decisions/") || researchPaths.includes(path) || path.startsWith("/products/"), path);
  const fields = Object.fromEntries(
    [...clips[0][1].matchAll(/<video:(\w+)>([^<]+)<\/video:\1>/g)].map(([, key, value]) => [
      key,
      value.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&"),
    ]),
  );
  movieIndex.set(path, fields);
}
assert.equal(
  movieIndex.size,
  2 + paths.filter((path) => path.startsWith("/decisions/") || researchPaths.includes(path) || path.startsWith("/products/")).length,
);
for (const route of [
  "/",
  "/about",
  "/services",
  "/services/week-one",
  "/work",
  "/contact",
  "/blog",
  "/ai-integration-services",
  "/mvp-development",
  "/data-visualization-services",
  automation,
  "/product-redesign",
  "/work/brokerengine",
  "/products/beamy",
  "/craft",
  "/decisions",
  "/decisions/undo-audiobook-skips",
]) {
  assert(paths.includes(route), "Sitemap missing " + route);
}
const robots = await (await get("/robots.txt")).text();
assert.equal(/^Disallow: \/\s*$/m.test(robots), !live);
if (live) assert(robots.includes("Sitemap: " + base + "/sitemap.xml"));
// The archive can be reached directly, but must never be advertised or indexed.
assert.doesNotMatch(sitemap + robots + await (await get("/llms.txt")).text(), /\/old\b/);
const archive = (await readdir("public/old", { recursive: true }))
  .filter((file) => file.endsWith(".html") && !["404.html", "_not-found.html"].includes(file))
  .map((file) => file === "index.html" ? "/old" : "/old/" + file.slice(0, -5));
assert(archive.includes("/old") && archive.includes("/old/portfolio/envato"));
for (const path of archive) {
  const response = await get(path);
  assert.match(response.headers.get("X-Robots-Tag") || "", /noindex, nofollow/, path);
  const html = await response.text();
  const meta = attrs(html, "meta").find((m) => m.name === "robots");
  assert.match(meta?.content || "", /noindex, nofollow/, path);
  for (const { href } of attrs(html, "a")) {
    if (href?.startsWith("/")) assert(href.startsWith("/old/") || href === "/old", path + " links to " + href);
  }
}
console.log("Checked robots directives and navigation on " + archive.length + " archived pages.");
const titles = new Set();
const images = new Set();
const pages = new Map();
for (const path of paths) {
  const r = await get(path);
  const html = await r.text();
  assert.doesNotMatch(html, /href="(?:https:\/\/damirkotoric\.com)?\/old\b/, path + " links to archive");
  const page = routes[path];
  assert.equal(page?.initialRevalidateSeconds, false, "Page was not built ahead " + path);
  assert(page.dataRoute?.endsWith(".rsc"), "Missing navigation payload on " + path);
  const readable = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  assert.doesNotMatch(readable, /\bWatch film\b/i, "Outdated video label on " + path);
  assert(!/<a [^>]*>Start (?:a )?project/i.test(readable), "One-off project CTA on " + path);
  const main = readable.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
  const headingMarkup = main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "";
  const heading =
    headingMarkup.replace(/<[^>]*>/g, "").trim() ||
    attrs(headingMarkup, "svg").find((svg) => svg.role === "img")?.["aria-label"]?.trim() ||
    attrs(headingMarkup, "img").find((img) => img.alt)?.alt.trim();
  assert(heading && attrs(main, "a").some((a) => a.href), "No heading or links before JavaScript on " + path);
  if (path !== "/kaboom") {
    const nav = readable.match(/<nav\b[^>]*aria-label="Main"[^>]*>([\s\S]*?)<\/nav>/i)?.[1] || "";
    const hrefs = attrs(nav, "a").map((a) => a.href);
    for (const url of ["/work", "/craft", "/services", "/about", "/blog"]) {
      assert(hrefs.includes(url), "Missing server-rendered link to " + url + " on " + path);
    }
    const active = attrs(nav, "a").find((link) => link["aria-current"] === "page");
    const trail = main.match(/<nav aria-label="Breadcrumb">([\s\S]*?)<\/nav>/)?.[1];
    if (active && active.href !== path) {
      assert(trail && main.indexOf(trail) < main.indexOf("<h1"), "Missing breadcrumb above title on " + path);
      const parents = attrs(trail, "a").map((link) => link.href);
      assert.equal(parents[0], active.href, "Breadcrumb disagrees with main navigation on " + path);
      if (path.startsWith("/decisions/")) assert.deepEqual(parents, ["/craft", "/decisions"]);
      if (researchPaths.includes(path)) assert.deepEqual(parents, ["/craft", "/craft#measurement"]);
      if (path.startsWith("/products/")) assert.deepEqual(parents, ["/work"]);
    } else {
      assert(!trail, "Unexpected breadcrumb on " + path);
    }
  }
  pages.set(path, html);
  const meta = attrs(html, "meta");
  const links = attrs(html, "link");
  const name = (key) => meta.find((m) => m.name === key)?.content;
  const property = (key) => meta.find((m) => m.property === key)?.content;
  const title = html.match(/<title>(.+?)<\/title>/s)?.[1];
  assert(title && !titles.has(title), "Missing or repeated title on " + path);
  titles.add(title);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, "Expected one main heading on " + path);
  assert(name("description"), "Missing description on " + path);
  assert.equal(new URL(links.find((l) => l.rel === "canonical")?.href).href, new URL(path, base).href);
  assert.equal(new URL(property("og:url")).href, new URL(path, base).href);
  const card = property("og:image");
  assert(card && card === name("twitter:image"), "Missing or inconsistent social image on " + path);
  assert(!images.has(card), "Duplicate share card on " + path);
  const imageText = property("og:image:alt");
  assert(imageText?.trim() && imageText === name("twitter:image:alt"), "Missing or inconsistent image description on " + path);
  assert(imageText.length < 421, "Overlong image description on " + path);
  images.add(card);
  assert.equal(property("og:image:width"), "1200");
  assert.equal(property("og:image:height"), "630");
  assert.equal(new URL(card).origin, base);
  const response = await get(new URL(card).pathname);
  assert(response.headers.get("content-type")?.startsWith("image/"));
  await response.body.cancel();
  const hidden = (value) => /noindex/i.test(value || "");
  assert.equal(hidden(name("robots")), !live, path + " robots meta");
  assert.equal(hidden(r.headers.get("x-robots-tag")), !live, path + " robots header");
  const entities = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map((m) => JSON.parse(m[1]))
    .flatMap((value) => value["@graph"] || value);
  if (path === automation) {
    assert(title.startsWith("Business process automation services"));
    const service = entities.find((entry) => entry["@type"] === "Service");
    assert.equal(service?.serviceType, "Business process automation");
    assert.equal(service.offers.priceSpecification.price, 10000);
    assert.equal(service.offers.priceSpecification.unitText, "month");
    assert.equal(service.offers.price, undefined);
    assert.equal(service.offers.priceCurrency, "USD");
    assert.equal(service.offers.addOn.priceSpecification.price, 3000);
    assert.equal(service.offers.addOn.priceSpecification.unitText, "month");
    assert.match(service.offers.addOn.name, /Optional/);
    assert.doesNotMatch(main, /monthly retainer|three.month|three months|\$30,000|monthly fee|Invoice 1048/i);
    assert.doesNotMatch(main, /one.time build|pay once|USD once|one workflow\.\s*one month/i);
    assert.match(main, /monthly rates\./);
    assert.match(main, /\$10,000<\/strong>\s*USD \/ month/);
    assert.match(main, /80% of your first month’s payment \(\$8,000\)\. I’ll send it back the same day\./);
    assert.match(main, /two days of support each month/);
    assert.equal(service.url, base + automation);
    const industries = attrs(main, "article").map((item) => item["data-industry"]).filter(Boolean);
    assert.deepEqual(industries, [
      "logistics", "accounting", "ecommerce", "hospitality", "healthcare", "software",
      "construction", "insurance", "legal", "manufacturing", "government", "mortgages",
    ]);
    assert(main.indexOf('id="ask"') > main.indexOf('data-industry="software"'));
    assert(main.indexOf('id="ask"') < main.indexOf('data-industry="construction"'));
    assert(!main.includes("filters-in-a-busy-workflow") && !main.includes("BrokerEngine"));
    const stories = main.split('id="case-studies"')[1]?.split('id="example"')[0];
    assert(stories && !stories.includes("data-industry="));
    assert.match(stories, /id="rankdat".*recycling-map.svg#SVN.*id="weekly-report".*id="hotel-reviews"/s);
    assert.doesNotMatch(stories, /Published rankings|Country entries/);
    assert.equal(attrs(stories.split('id="weekly-report"')[0], "th").filter((cell) => cell.scope === "row").length, 39);
    assert(stories.includes("recycling-rate") && stories.includes("Read the review"));
    const weekly = stories.split('id="weekly-report"')[1].split('id="hotel-reviews"')[0];
    assert.equal(attrs(weekly, "button").length, 3);
    assert.equal(attrs(weekly, "th").filter((cell) => cell.scope === "row").length, 6);
    assert(weekly.includes("Weekly report") && weekly.includes("/media/donotstay-mark.svg"));
    assert.equal((main.match(/class="wf-node"/g) || []).length, 3);
    assert.equal((main.match(/class="dispatch-stage"/g) || []).length, 5);
    assert(stories.includes("Time to check reviews for one hotel"));
    assert.match(stories, /dk-stay-gauge.*Questionable.*68<.*dk-stay-severity">Moderate<.*<blockquote>/s);
    assert.match(main, /<span>Before<\/span>\s*<strong>10–20 minutes<\/strong>/);
    assert.match(main, /<span>Now<\/span>\s*<strong class="dk-brush">10 seconds<\/strong>/);
    const filmed = new Set(["logistics", "hospitality", "construction", "manufacturing"]);
    for (const id of industries) {
      const story = main.split('data-industry="' + id + '"')[1].split("</article>")[0];
      assert(story.includes('id="' + id + '"') && story.includes("in staff time") && story.includes("back per month"), id);
      assert(story.includes("to break even"), id + " needs the build payback");
      if (id === "logistics") {
        assert(story.includes("From 10 clerks to 1 coordinator.") && story.includes("--after:10%"));
        assert(story.includes("10 people") && story.includes("1 person") && story.includes("$37,800"));
      }
      if (id === "software" || id === "ecommerce") {
        assert(story.includes("--after:0%"), id + " should show a zero-length bar");
        assert.match(story.replaceAll("<!-- -->", ""), /Automated<\/span><strong>0 min<\/strong>/);
      }
      const images = attrs(story, "img");
      assert.equal(images.length, 1, id + " needs one poster or illustration");
      const [image] = images;
      const videos = attrs(story, "video");
      assert.equal(videos.length, filmed.has(id) ? 1 : 0, id);
      if (filmed.has(id)) {
        const movie = "/videos/automation/" + id;
        assert.equal(image.src, movie + ".webp");
        assert.equal(videos[0]["data-src"], movie + ".mp4");
        assert.equal(videos[0].src, undefined);
        assert.equal(videos[0].preload, "none");
        for (const attribute of ["muted", "playsInline", "loop"]) assert(attribute in videos[0], attribute);
        const media = await get(movie + ".mp4");
        assert(media.headers.get("content-type")?.includes("video/mp4"), id);
        await media.body.cancel();
      } else {
        assert.equal(image.src, "/images/automation/ink-" + id + ".webp");
        assert.equal(image.class, "dk-scenario-sketch");
      }
      assert.equal(image.alt, "");
      assert.equal(image.loading, "lazy");
      const art = await get(image.src);
      assert(art.headers.get("content-type")?.includes("image/webp"), image.src);
      await art.body.cancel();
    }
    const estimate = main.split('id="estimate"')[1]?.split("</section>")[0];
    assert(estimate?.includes("How much could you save?") && !estimate.includes("invoice example"));
    assert.match(estimate, /Estimated monthly savings.*class="dk-calc-savings"[^>]*>\$7,000<.*Time saved per month.*200 hours.*Payback after launch.*2 months/s);
    assert(estimate.includes("$67,000"));
    assert(estimate.includes("Build (assumes 1 month)") && estimate.replaceAll("<!-- -->", "").includes("$10,000/month"));
    assert.equal(estimate.match(/<select\b/g)?.length, 1);
    assert.equal(attrs(estimate, "option").length, 13);
    assert(!estimate.includes('type="range"') && estimate.includes("Freight billing"));
    assert(estimate.includes('role="tooltip"') && estimate.includes("What does maintenance cover?"));
    assert(estimate.includes("Include maintenance") && estimate.includes("$3,000"));
    const toggle = attrs(estimate, "input").find((el) => el.role === "switch");
    assert(toggle && !("checked" in toggle));
    assert(estimate.includes("Ask Damir") && attrs(estimate, "a").some((a) => a.href === "#ask"));
    assert.doesNotMatch(main, /At 800 orders a month, your team could get/);
    assert.doesNotMatch(main, /2,000 invoices|333 hours|120 events a month|900 loan files/);
    const contactLinks = attrs(readable, "a").filter(a => a.href?.startsWith("/contact"));
    assert(contactLinks.length >= 5 && contactLinks.every(a => a.href === "/contact?service=automation"));
    assert(attrs(main, "a").some((a) => a.href === "/products/donotstay"));
  }
  if (movieIndex.has(path)) {
    const video = entities.find((e) => e["@type"] === "VideoObject") || entities.find((e) => e.video)?.video;
    assert.equal(video?.["@type"], "VideoObject", path);
    const record = movieIndex.get(path);
    assert.equal(record.title, video.name);
    assert.equal(record.description, video.description);
    assert.equal(record.content_loc, video.contentUrl);
    assert.equal(record.thumbnail_loc, video.thumbnailUrl);
    assert.equal(record.publication_date, video.uploadDate);
    assert.equal(Number(record.duration), Math.round(Number(video.duration.slice(2, -1))));
    const id = path === "/" ? "reel" : path === "/craft" ? archiveFilm : path.split("/").at(-1);
    if (path === "/craft") assert.equal(video.url, base + filmPath(archiveFilm));
    if (path.startsWith("/products/")) {
      const root = base + "/images/portfolio/" + id + "/" + id;
      assert.equal(record.content_loc, root + ".mp4");
      assert.equal(record.thumbnail_loc, root + "-poster." + (id === "beamy" ? "jpg" : "avif"));
      assert(html.includes('id="tour"'));
      assert.equal(video.hasPart.length, 4);
      let current = 0;
      for (const part of video.hasPart) {
        assert.equal(part["@type"], "Clip");
        assert.equal(part.startOffset, current);
        assert(part.endOffset > part.startOffset);
        assert.equal(part.url, base + path + "?t=" + current + "#tour");
        assert(html.includes(part.name));
        current = part.endOffset;
      }
      assert.equal(Math.round(current), Number(record.duration));
    } else {
      assert.equal(record.content_loc, base + "/films/" + id + "/film.mp4");
      assert.equal(record.thumbnail_loc, base + "/films/" + id + "/poster.jpg");
    }
  }
  if (!live) assert(!html.includes("/_vercel/insights/script.js"));
}
// Verify that someone can follow either path into the same work, even without
// client-side JavaScript. Short decisions live once, inside a project.
const linksOn = (path) => attrs(pages.get(path), "a");
for (const from of ["/", "/services"]) {
  assert(linksOn(from).some((a) => a.class === "dk-row" && a.href === automation));
}
assert(linksOn("/work/brokerengine").some((a) => a.href === automation));
assert((await (await get("/llms.txt")).text()).includes(base + automation));
for (const path of ["/services", "/contact"]) {
  assert.match(pages.get(path), /30 days’ notice/);
  assert.doesNotMatch(pages.get(path), /(?:three|3)[ -]month minimum|\$30,000/i);
}
assert(pages.get("/contact").includes('<option value="automation">Automate a workflow</option>'));
// Keep distributed PDFs accessible at their original URLs after retiring the download links.
const sheets = [
  // The overview PDF went out before the redesign film, so it still links the checkout decision.
  ["/product-redesign", "Product-redesign", "redesign", "testing-the-pay-button"],
  ["/mvp-development", "MVP-development", "undo-audiobook-skips"],
  ["/ai-integration-services", "AI-integration", "evidence-in-ai-reviews"],
  ["/data-visualization-services", "Data-visualization", "percentage-points"],
  [automation, "Business-process-automation", "evidence-in-ai-reviews"],
];
for (const [path, html] of pages) {
  assert(!linksOn(path).some((a) => a.href?.startsWith("/working-together/")), "Overview on " + path);
  assert(!html.includes("Can we book just a week?"));
}
const redesign = pages.get("/product-redesign");
assert(redesign.includes("dk-checkout-study") && !redesign.includes("dk-comparison-stage"));
const clients = pages.get("/work").split('id="selected"')[1]?.split('id="index"')[0];
for (const slug of ["booking-com", "brokerengine", "nametag"]) {
  assert(clients?.includes('href="/work/' + slug + '"'), "Missing redesign film project " + slug);
}
assert(pages.get("/ai-integration-services").includes('id="brief"'));
const aiTools = pages.get("/craft").split('id="ai"')[1]?.split("</section>")[0];
assert(aiTools?.includes('class="craft-sources"'));
assert.deepEqual(attrs(aiTools, "a").map(a => a.href), [
  "https://x.com/AnthropicAI", "https://x.com/OpenAI", "https://x.com/GeminiApp",
]);
assert(pages.get("/data-visualization-services").includes("/fit/beyondwords-analytics.webp"));
// The story opens on the first pair in the film. The product page starts
// with the second pair. Both use the rates as endpoints for the bracket.
for (const path of ["/products/rankdat", "/decisions/percentage-points"]) {
  const story = path.startsWith("/decisions/");
  const chart = pages.get(path).split('class="dk-bars"')[1]?.split("</section>")[0];
  assert(chart, "Missing volunteering comparison on " + path);
  assert(chart.includes("--rate-first:" + (story ? 35 : 57) + "%;--rate-second:37%"), path);
  const gap = attrs(chart, "span").find((el) => el.class === "dk-rank-gap");
  assert(gap && !("hidden" in gap), path);
  assert.equal(chart.includes("dk-rank-swap"), story, path);
  assert(chart.includes(story ? "<strong>2</strong>" : "<strong>20</strong>"), path);
  assert(chart.includes("100%") && chart.includes("per 100 people"), path);
}
const profile = pages.get("/decisions/one-sign-in-flow");
assert(profile.includes("dk-profile-notice") && profile.includes("Checklist"));
assert(!profile.includes("Compare sign-in paths"));
const warning = pages.get("/decisions/evidence-in-ai-reviews");
assert(warning.includes("Read the review") && warning.includes("Our garden room was quiet."));
// Internationalisation belongs to Craft. The original portfolio project hosts
// the full layouts, and existing links must still reach the relevant example.
const { movedFragment } = tsRequire("../src/lib/moved-fragments.ts", import.meta.url);
// The collection is curated. A study belongs to Craft even if it has a video and a live exercise.
assert.equal(registry.decisionList.length, 15);
assert.equal(programme.length, 7);
assert.equal(studyList.length, 2);
const publicText = await (await get("/llms.txt")).text();
for (const { slug, project } of studyList) {
  const path = articlePath(slug);
  const from = "/decisions/" + slug;
  const response = await get(from, 308);
  assert.equal(new URL(response.headers.get("location"), host).pathname, path);
  assert(!registry.decisionFor(slug) && !programme.includes(slug) && !paths.includes(from));
  assert(!pages.get("/decisions").includes(slug));
  assert(publicText.includes(path) && !publicText.includes(from));
  assert(movieIndex.has(path));
  assert.equal(filmPath(slug), path + "#film");
  const html = pages.get(path);
  assert(html.includes('id="film"') && html.includes('id="try"'), path);
  assert(html.includes('aria-label="Breadcrumb"') && !html.includes('class="dk-decision-card"'), path);
  for (const source of ["/craft", "/work/" + project]) {
    assert(linksOn(source).some((a) => a.href === path), "Missing study on " + source);
    assert(linksOn(path).some((a) => a.href === source), "Missing return link to " + source);
  }
  assert(linksOn(path).some((a) => a.href !== path && researchPaths.includes(a.href)));
  for (const page of paths) assert(!linksOn(page).some((a) => a.href?.startsWith(from)), page);
}
for (const [slug, project, section] of [
  ["filters-in-a-busy-workflow", "brokerengine", "task-board"],
  ["semantic-colours", "beyondwords", "design-system"],
  ["after-the-last-entry", "resell-calendar", "raffles"],
]) {
  const former = "/decisions/" + slug;
  const response = await get(former, 308);
  const dest = new URL(response.headers.get("location"), host);
  assert.equal(dest.pathname + dest.hash, "/work/" + project + "#" + section);
  assert(pages.get(dest.pathname).includes('id="' + section + '"'));
  assert(!paths.includes(former) && !publicText.includes(former) && !programme.includes(slug));
  for (const page of paths) assert(!linksOn(page).some((a) => a.href?.startsWith(former)), page);
}
const oldArchive = "/decisions/" + archiveFilm;
const moved = await get(oldArchive, 308);
assert.equal(new URL(moved.headers.get("location"), host).href, host + "/craft?example=internationalisation");
for (const [before, after] of [
  ["/craft?example=internationalisation", "/craft#internationalisation"],
  ["/craft?example=internationalisation#film", filmPath(archiveFilm)],
  ["/craft?example=internationalisation#try", "/craft#archive-gallery"],
  ["/craft?example=internationalisation#archive-layouts", "/work/orpheus#archive-layouts"],
  ["/decisions#topic-learn", "/craft#measurement"],
  ["/decisions#project-booking-com", "/craft/testing-the-pay-button"],
  ["/work/nsw-climate-data-portal#decisions", "/craft/tree-test-or-first-click"],
  ["/work/booking-com#decision-testing-the-pay-button", "/craft/testing-the-pay-button"],
  ["/work/nsw-climate-data-portal#decision-tree-test-or-first-click", "/craft/tree-test-or-first-click"],
  ["/work/brokerengine#decision-filters-in-a-busy-workflow", "/work/brokerengine#task-board"],
  ["/work/beyondwords#decision-semantic-colours", "/work/beyondwords#design-system"],
  ["/work/resell-calendar#decision-after-the-last-entry", "/work/resell-calendar#raffles"],
  ["/products/stylespin#decision-the-cost-of-a-good-photo", "/products/stylespin#demo"],
  ["/work/envato#decision-a-seat-in-the-test", "/work/envato#research"],
  ["/work/teaching-at-general-assembly#decision-teach-the-handoff", "/work/teaching-at-general-assembly#teaching"],
  ["/work/brokerengine#decision-saved-filters-first", "/work/brokerengine#task-board"],
  ["/work/brokerengine#decision-recognise-a-note", "/work/brokerengine#task-board"],
  ["/work/boston-north-end#decision-a-bronze-map", "/work/boston-north-end#walking-tour"],
  ["/work/nametag#decision-the-last-collectible", "/work/nametag#claim-states"],
  ["/work/cosmitto#decision-the-third-course", "/work/cosmitto#provider-portal"],
  ["/decisions#project-orpheus", "/craft#internationalisation"],
  ["/work/orpheus#decisions", "/work/orpheus#archive-layouts"],
  ["/work/orpheus#decision-" + archiveFilm, "/work/orpheus#archive-layouts"],
]) {
  assert.equal(movedFragment(host + before)?.href, host + after);
  assert.equal(movedFragment(host + after), undefined);
  const [path, id] = after.split("#");
  assert(pages.has(path) && (!id || pages.get(path).includes('id="' + id + '"')), "Missing destination " + after);
}
assert(!paths.includes(oldArchive));
assert(!registry.decisionFor(archiveFilm));
assert(!programme.includes(archiveFilm));
assert.deepEqual([...programme].sort(), registry.essays.map((d) => d.slug).sort());
assert(!pages.get("/decisions").includes(archiveFilm));
assert(!(await (await get("/llms.txt")).text()).includes(oldArchive));
for (const path of paths) assert(!linksOn(path).some((a) => a.href?.startsWith(oldArchive)), path);
const section = pages.get("/craft").split('id="internationalisation"')[1].split("</section>")[0];
assert(section.includes('id="archive-gallery"') && section.includes('lang="ar"'));
const watchArchive = attrs(section, "a").find((a) => a["data-film-play"] === archiveFilm);
assert.equal("/craft#" + watchArchive?.id, filmPath(archiveFilm));
assert(!section.includes('href="/work/orpheus#archive-layouts"'));
assert(linksOn("/work/orpheus").some((a) => a.href === "/craft#internationalisation"));
const archiveStudy = pages.get("/work/orpheus");
assert(archiveStudy.includes('id="archive-layouts"'));
assert(!archiveStudy.includes('id="decisions"'));
assert.doesNotMatch(archiveStudy + section, /\breload(?:ed|s|ing)?\b/i);
for (const path of ["/work/orpheus", "/craft", "/decisions"]) {
  assert.doesNotMatch(pages.get(path), /without losing your place|photo (?:you picked )?stays open/i, path);
}
assert(archiveStudy.includes("<figcaption>Layout studies for Archimedes Digital.</figcaption>"));
assert(archiveStudy.includes('lang="ar" dir="rtl"') && archiveStudy.includes("كنوز دير سانت كاترين"));
assert(archiveStudy.includes("/fit/sinai-gallery.webp") && archiveStudy.includes("/fit/sinai-gallery-rtl.webp"));
assert.equal(attrs(archiveStudy, "span").filter(s => s.class === "dk-sinai-strip").length, 9,
  "Each language needs three direction-aware collections");
assert(archiveStudy.includes('id="red-monastery-tour"'));
const tour = linksOn("/work/orpheus").find(a => a.class === "dk-closeup-link");
assert.equal(tour?.href, "https://www.360cities.net/image/red-monastery-sohag-egypt/vr");
assert.equal(tour.target, "_blank");
assert(tour.rel.includes("noopener") && tour.rel.includes("noreferrer"));
assert(linksOn("/work/orpheus").some(a => a.href === "/images/portfolio/orpheus/red-monastery.avif"
  && a["aria-haspopup"] === "dialog" && a.class === "dk-view-design"));
assert(!(archiveStudy + section).includes("/images/portfolio/orpheus/internationalisation.avif"), "Uncorrected Arabic in study");
const pdfs = new Set();
async function overviewLinks(bytes) {
  const pdf = await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 1);
  const links = pdf.getPage(0).node.Annots().asArray().map((entry) =>
    pdf.context.lookup(entry).lookup(PDFName.of("A")).lookup(PDFName.of("URI")).decodeText(),
  );
  return links.filter((href) => !href.startsWith("mailto:"));
}
for (const [path, suffix, film, sheetFilm = film] of sheets) {
  const name = "Damir-Kotoric" + (suffix ? "-" + suffix : "") + ".pdf";
  const expected = "/working-together/" + name;
  const links = linksOn(path);
  if (path !== automation) assert(links.some(a => a.href === "#pricing"), path + " missing price link");
  assert.equal(attrs(pages.get(path), "section").filter(a => a.id === "pricing").length, 1, path);
  if (path === "/mvp-development") {
    const mvp = pages.get(path);
    assert(mvp.includes("/images/portfolio/beamy/beamy.mp4") && mvp.includes("beamy.en.vtt"));
    assert(!mvp.includes("dk-listening") && !mvp.includes('data-film-play="undo-audiobook-skips"'));
    assert.equal(mvp.match(/aria-label="Sample Slack channel, waitlist"/g)?.length, 3);
  } else {
    assert(
      links.some((a) => a["data-film-play"] === film),
      "Missing video for " + path,
    );
    assert(pages.get(path).includes("Watch video"), "Missing video label on " + path);
    const article = film === "redesign" ? "/work#selected" : "/decisions/" + film;
    // Rankdat carries the current selection through to the article's chart.
    const params = film === "percentage-points" ? "?countries=Indonesia%2CNew+Zealand" : "";
    assert(links.some((a) => a.href === article + params), "Missing article on " + path);
  }
  if (!pdfs.has(name)) {
    const response = await get(expected);
    assert(response.headers.get("content-type")?.startsWith("application/pdf"));
    const pdf = Buffer.from(await response.arrayBuffer());
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    const original = await readFile("public" + expected);
    if (live) assert(pdf.equals(original), "The launch PDF changed on " + path);
    const originalLinks = await overviewLinks(original);
    const urls = await overviewLinks(pdf);
    for (const href of originalLinks) assert.equal(new URL(href).origin, base, name);
    const origin = live ? base : host;
    assert.deepEqual(urls, originalLinks.map((href) => href.replace(base, origin)), name);
    for (const href of new Set(urls)) {
      const link = new URL(href);
      // Already distributed service PDFs need to keep working after the Work move.
      if (link.pathname.startsWith("/portfolio/") || link.pathname === "/decisions/testing-the-pay-button") {
        const redirect = await get(link.pathname, 308);
        link.pathname = new URL(redirect.headers.get("location"), host).pathname;
      }
      const { pathname, hash } = link;
      assert(pages.has(pathname), name + " links to a missing page " + pathname);
      if (hash) assert(pages.get(pathname).includes('id="' + hash.slice(1) + '"'), href);
    }
    const movies = urls.filter((href) => /#(film|reel)$/.test(href));
    assert.equal(movies.length, sheetFilm ? 2 : 1, name + " video links");
    const watch = sheetFilm ? "/decisions/" + sheetFilm : "/";
    assert(movies.every((href) => new URL(href).pathname === watch), name + " film destination");
    assert(linksOn(sheetFilm ? articlePath(sheetFilm) : watch).some((a) => a["data-film-play"] === (sheetFilm ?? "reel")), name + " film player");
    pdfs.add(name);
  }
}
assert(linksOn("/").some((a) => a.href === "/services/week-one"));
const week = pages.get("/services/week-one");
assert(!pages.get("/services").includes('class="dk-price-options"'));
for (const path of ["/services", "/services/week-one"]) {
  assert(!linksOn(path).some(a => a.href?.startsWith("/working-together/")));
}
const project = week.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replaceAll("<!-- -->", "")
  .match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
assert.doesNotMatch(project, /week two|two weeks|checkout|booking\.com|record label|undertow|low tide/i);
assert.deepEqual(
  Array.from(project.matchAll(/class="dk-channel-day"><span>([^<]+)<\/span>/g), m => m[1]),
  ["Monday, 3 May", "Wednesday, 5 May", "Friday, 7 May"],
);
for (const area of ["Quote audit", "Design a Tarn cabin", "Ask Tarn", "Tarn sales inbox"]) {
  assert(project.includes('aria-label="' + area + '"'), "Missing sample tool " + area);
}
assert.equal(attrs(project, "div").filter(el => el.class === "tn-audit-row").length, 6);
assert.equal(attrs(project, "input").filter(i => i.type === "checkbox").length, 3);
assert.equal(attrs(project, "input").filter(i => i.type === "range").length, 3);
assert(project.includes("12 of 12 passed") && project.includes("Process 9 enquiries"));
assert(project.includes("$183,800") && project.includes("3 of 6 differ"));
const rateCard = "/media/week/tarn-rates.pdf";
assert(linksOn("/services/week-one").some(a => a.href === rateCard));
assert.equal((await PDFDocument.load(await (await get(rateCard)).arrayBuffer())).getPageCount(), 1);
const quotes = tsRequire("../src/app/services/week-one/quoting.ts", import.meta.url);
const photos = tsRequire("../src/app/services/week-one/regions.ts", import.meta.url);
const { plan } = tsRequire("../src/app/services/week-one/plan.ts", import.meta.url);
assert(project.includes("3D model") && project.includes("Floor plan"));
for (const model of quotes.models) {
  assert.equal((await get(photos.withOptions(model))).headers.get("content-type"), "image/avif");
  assert.deepEqual(photos.layers(model).map(l => l.option), quotes.options);
  const plans = new Set();
  for (let mask = 0; mask < 8; mask++) {
    const upgrades = quotes.options.filter((_, i) => mask & (1 << i));
    plans.add(plan({ ...quotes.initial, model, upgrades }).src);
  }
  assert.equal(plans.size, 8);
  for (const small of [false, true]) {
    const photo = quotes.modelPhoto(model, small);
    assert.equal((await get(photo)).headers.get("content-type"), small ? "image/webp" : "image/avif");
    if (small) assert(attrs(project, "img").some(img => img.src === photo));
  }
}
assert.deepEqual(quotes.audit(40).map(row => row.difference), [4800, 4000, -2000, 0, 0, 0]);
const ownCabin = quotes.enquiry(quotes.initial);
const cases = [ownCabin, ...quotes.sample];
const batch = quotes.processBatch(cases, 40);
assert.deepEqual(batch.map(row => row.state), ["ready", "ready", "access", "budget", "ready", "access", "ready", "access", "duplicate"]);
assert.equal(batch[0].price.total, 183800);
const { answer } = tsRequire("../src/app/services/week-one/answers.ts", import.meta.url);
const fullBay = { ...ownCabin, model: "bay", upgrades: quotes.options, access: "unknown" };
const inclusions = answer("What's included?", fullBay, 40).text;
assert.match(inclusions, /kitchen.*2\.4 m deck.*solar.*battery.*rainwater/);
assert.doesNotMatch(inclusions, /1\.2 m deck/);
assert.match(answer("What's included?", { ...ownCabin, upgrades: [] }, 40).text, /1\.2 m deck/);
const keepSolar = answer("How much is the solar package without the tank?", fullBay, 40);
assert.deepEqual(keepSolar.change.upgrades, ["deck", "solar"]);
assert.match(keepSolar.text, /\$281,000 before delivery/);
const swap = answer("Remove the tank and add solar", { ...ownCabin, upgrades: ["deck", "tank"] }, 40);
assert.deepEqual(swap.change.upgrades, ["deck", "solar"]);
assert.match(swap.text, /\$199,800 including delivery/);
assert.equal(answer("Keep solar but drop the tank", { ...ownCabin, ...swap.change }, 40).change, undefined);
assert.match(answer("How much is delivery?", ownCabin, 40).text, /\$2,800/);
assert.match(answer("How much is delivery?", ownCabin, 45).text, /\$3,150/);
assert.match(answer("How much with solar?", ownCabin, 40).text, /\$199,800/);
assert.match(answer("Can a truck get in?", cases[2], 40).text, /photo/);
assert.match(answer("How much is delivery 305 km away?", ownCabin, 40).text, /site address/);
assert.match(answer("Do you offer a warranty?", ownCabin, 40).text, /call/);
assert.match(answer("How big is the deck?", ownCabin, 40).text, /12 m/);
assert.match(answer("How much would I save without the extended deck?", ownCabin, 40).text, /save \$12,000/);
assert.match(answer("What’s the battery capacity?", ownCabin, 40).text, /confirm capacity/);
assert.match(answer("Is this a final quote?", ownCabin, 40).text, /rough estimate/);
assert.equal(answer("How much for two bedrooms?", ownCabin, 40).change.model, "bay");
const jo = answer("Can I keep both bedrooms on a $260,000 budget?", cases[3], 40);
assert.deepEqual(jo.change, { model: "bay", upgrades: ["tank"] });
assert.equal(quotes.estimate({ ...cases[3], ...jo.change }, 40).total, 258900);
assert.match(batch[0].reply, /rough estimate/);
assert.match(batch[0].reply, /email a final quote/);
for (const row of batch) {
  assert.equal(quotes.advance(row, 40, "send"), row);
  if (row.state !== "ready") assert.equal(quotes.advance(row, 40, "call"), row);
  if (row.state === "duplicate") assert.equal(quotes.advance(row, 40, "followUp"), row);
}
const review = quotes.advance(batch[0], 40, "call");
assert.equal(review.quote, "review");
assert.equal(quotes.advance(review, 40, "back").quote, undefined);
const edited = quotes.advance(review, 40, "edit", "Thanks for confirming the gate width.");
assert.match(quotes.emailBody(edited), /gate width/);
const complete = quotes.advance(edited, 40, "send");
assert.equal(complete.quote, "sent");
assert.match(quotes.emailBody(complete), /\$183,800/);
assert.match(quotes.emailBody(complete), /gate width/);
assert.equal(quotes.advance(complete, 40, "send"), complete);
assert.equal(quotes.advance(complete, 40, "edit", "changed"), complete);
assert.match(quotes.salesRows([complete]), /Quote sent/);
const waiting = quotes.advance(batch[2], 40, "followUp");
assert.equal(quotes.advance(waiting, 40, "followUp"), waiting);
assert.equal(quotes.advance(waiting, 40, "access").price.total, 185800);
assert.equal(quotes.advance(batch[7], 40, "access"), batch[7]);
assert.equal(quotes.advance(batch[3], 40, "agree").price.total, 258900);
assert.equal(batch[3].price.over, 14900);
assert(batch[3].reply.includes("$258,900"));
const revised = new URL(batch[3].alternative.path, base);
assert.equal(revised.hash, "#planner");
assert(!revised.href.includes("Martin"));
const saved = quotes.savedDesign(revised.searchParams);
assert.deepEqual(saved.design.upgrades, ["tank"]);
assert.equal(saved.design.model, "bay");
assert.equal(quotes.estimate(saved.design, saved.rate).total, 258900);
assert.equal(quotes.savedDesign(new URLSearchParams("cabin=bay&budget=60000&rate=-4&km=-1")).design, quotes.initial);
assert(!quotes.processBatch([{ ...ownCabin, budget: 100000 }], 40)[0].alternative);
const changedRate = quotes.processBatch(cases, 70)[3];
const cheaper = quotes.savedDesign(new URL(changedRate.alternative.path, base).searchParams);
assert.equal(cheaper.rate, 70);
assert.equal(quotes.estimate(cheaper.design, cheaper.rate).total, 253200);
assert.equal(batch.filter(row => row.reply).length, 8);
assert.equal(quotes.salesRows(batch).trim().split("\r\n").length, 10);
assert.equal(quotes.processBatch(cases, 45)[0].price.total, 184150);
assert.equal(quotes.processBatch([{ ...cases[2], access: "clear" }], 40)[0].price.total, 185800);
assert.deepEqual([50, 51, 300, 301].map(km => quotes.estimate({ ...ownCabin, km }, 40).freight), [0, 40, 10000, null]);
assert.deepEqual(quotes.processBatch([
  cases[3], { ...cases[3], upgrades: [...cases[3].upgrades].reverse() }, { ...cases[3], budget: 274900 },
], 40).map(row => row.state), ["budget", "duplicate", "ready"]);
assert(linksOn("/product-redesign").some(a => a.href === "/craft/testing-the-pay-button"));
assert(linksOn("/craft/testing-the-pay-button").some(a => a.href === "/product-redesign#example"));
for (const id of ["audit", "prototype", "planner", "chat", "research", "system", "build", "handover"]) {
  assert(week.includes('id="' + id + '"'), "Missing sample stage " + id);
  if (["audit", "prototype", "build"].includes(id)) {
    for (const from of ["/", "/services", "/about", "/craft"]) {
      assert(
        linksOn(from).some((a) => a.href === "/services/week-one#" + id),
        "Missing link from " + from + " to " + id,
      );
    }
  }
}
const home = pages.get("/");
const hero = home.split('class="dk-intro-copy"')[1]?.split("</section>")[0];
assert(hero?.includes("apps for the web, iOS and Android."), "Missing core platforms in the hero");
assert.equal(attrs(hero, "span").filter((el) => el.class?.includes("dk-float-label")).length, 4,
  "Each product link needs a badge above the portrait");
assert.match(hero, /<a [^>]*href="\/contact"[^>]*>Hire me\s*</);
assert(home.includes('id="work-with-me"') && home.includes("monthly retainer"));
const strip = home.split('class="dk-clients"')[1]?.split("</nav>")[0];
assert(strip, "Missing project logos");
const logoLinks = attrs(strip, "a");
assert.equal(new Set(logoLinks.map((a) => a.href)).size, 8);
for (const link of logoLinks) {
  assert(link["aria-label"] && link.href.startsWith("/work/") && pages.has(link.href),
    "Logo must link to a published project: " + link.href);
}
assert.doesNotMatch(pages.get("/about"), /toptal\.com/i);
const aboutIntro = pages.get("/about").split("dk-about-intro")[1].split('class="dk-actions"')[0];
assert.deepEqual(attrs(aboutIntro, "a").map(a => a.href), [
  "/mvp-development", "/product-redesign", "/ai-integration-services",
]);
const contact = pages.get("/contact");
assert.doesNotMatch(contact, /href="\/working-together\//);
const email = live ? "mail@damirkotoric.com" : "hi@damirkotoric.com";
assert(home.includes(`aria-label="Copy email address ${email}"`));
assert(contact.includes(`href="mailto:${email}"`));
assert.match(contact, /<\/form>[\s\S]*class="dk-contact-or">or<\/span>[\s\S]*class="dk-direct">[\s\S]*Email me:/);
assert(contact.includes("monthly retainer"));
assert.match(contact, /<button [^>]*type="submit"[^>]*>Send message/);
assert.doesNotMatch(contact, /Review brief|Copy brief|Review or copy your brief/);
assert.equal(contact.includes("Private preview. Nothing is sent."), !live);
assert.equal(contact.includes("You’ll get a copy by email."), live);
const platforms = pages.get("/services").split('id="platforms"')[1]?.split("</section>")[0];
assert(platforms, "Missing design platforms on Services");
for (const platform of ["Web", "iOS", "Android", "macOS", "iPadOS", "tvOS", "watchOS", "CarPlay"]) {
  assert(platforms.includes(">" + platform + "</li>"), "Missing platform " + platform);
}
// This image must be usable before hydration and if video playback never resumes.
const portrait = attrs(home, "img").find((img) => img.src === "/images/damir.avif");
assert.equal(portrait?.alt, "Damir Kotorić", "The hero needs a standalone portrait");
assert.equal(portrait.loading, "eager");
assert.equal(portrait.fetchPriority, "high");
for (const path of ["/", "/about"]) {
  const page = pages.get(path);
  const figures = attrs(page, "svg").filter((svg) => svg.class === "dk-outcome-figure");
  assert.deepEqual(figures.map((svg) => svg["aria-label"]), ["€35M", "70%", "$2M"]);
  assert(!attrs(page, "html")[0].class.includes("scroll-smooth"), "Back must restore immediately");
  const lights = attrs(page, "radialGradient").map((gradient) => gradient.id);
  assert.equal(new Set(lights).size, lights.length, "Overlapping gradients on " + path);
}
assert(!pages.get("/about").includes('id="toolbelt"'), "Toolbelt belongs on Craft");
const tools = pages.get("/craft").split('id="toolbelt"')[1]?.split("</details>")[0];
assert(tools && tools.includes("<summary>"), "Missing Toolbelt on Craft");
assert(!tools.split("</summary>")[0].includes("tool-figma"), "Check the featured tools");
assert.equal((tools.match(/<li>/g) || []).length, 44);
for (const icon of new Set(attrs(tools, "img").map((img) => img.src))) {
  assert(icon.startsWith("/images/tools/"));
  const response = await get(icon);
  assert(response.headers.get("content-type")?.startsWith("image/"));
  await response.body?.cancel();
}
for (const path of ["/work", "/ai-integration-services"]) {
  const page = pages.get(path);
  const card = page.split('id="work-beyondwords"')[1]?.split("</a>")[0];
  assert(card?.includes('class="dk-beyondwords-art"') && card.includes('class="dk-cover-info"'));
}
const brokerIntro = pages.get("/work/brokerengine").split('class="dk-wrap dk-study"')[1].split('<section class="dk-chapter">')[0];
assert.match(brokerIntro, /class="dk-project-meta".*<figure class="dk-comparison".*<\/figure>\s*<aside class="dk-era"/s);
assert.equal(attrs(brokerIntro, "aside").filter(a => a.class === "dk-era").length, 1);
const brokerStudy = pages.get("/work/brokerengine");
assert(!brokerIntro.includes("dk-deal-cards"));
assert.doesNotMatch(brokerStudy, /three[ -]year/i);
assert.match(brokerStudy.replace(/<[^>]*>/g, ""), /Which deal needs me next.*Easy to miss.*What’s due on that deal/s);
assert.match(brokerStudy, /dk-deal-cards.*dk-comparison-stage/s);
assert.equal(attrs(brokerStudy, "input").filter((input) => input.type === "range").length, 2);
assert(!brokerStudy.includes("Compare deal cards") && !brokerStudy.includes("Design Overhaul"));
for (const [path, page] of pages) {
  assert.doesNotMatch(page, /aria-label="(?:Show full size|Fit to window|Zoom in|Zoom out)"/, path);
  if (!path.startsWith("/work/")) continue;
  assert(!page.includes("dk-appendix"), "Unsorted gallery on " + path);
  for (const sheet of page.split('class="dk-detail dk-project-screens"').slice(1)) {
    assert(!sheet.split("</dialog>")[0].includes("<dialog"), "Nested viewer on " + path);
  }
  assert.equal(attrs(page, "button").filter(b => b.class === "dk-more-screens").length,
    attrs(page, "dialog").filter(d => d.class?.includes("dk-project-screens")).length, path);
}
assert(!pages.get("/work").includes('data-film-play="reel"'));
assert(!paths.some(path => path.startsWith("/portfolio")));
let archiveCount = 0;
for (const path of paths.filter(path => path === "/work" || path.startsWith("/work/"))) {
  const legacy = path.replace("/work", "/portfolio");
  const redirect = await get(legacy, 308);
  assert.equal(new URL(redirect.headers.get("location"), host).pathname, path);
  if (path === "/work") continue;
  const archive = await readFile("public/old" + legacy + ".html", "utf8");
  const study = pages.get(path).split('aria-label="Next project"')[0];
  assert(!study.includes("Next project ·"));
  assert(!study.match(/<a class="dk-enlarge"[^>]*><img[^>]+class="dk-full-image"/));
  const proof = study
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replaceAll("%2F", "/");
  const media = new Set();
  for (const tag of ["img", "video", "source", "iframe", "a"]) {
    for (const item of attrs(archive, tag)) {
      for (const ref of [item.src, item.poster, item.href].filter(Boolean)) {
        const url = new URL(ref, base);
        if (url.pathname.startsWith("/images/portfolio/")) {
          media.add(url.pathname.replace(/^\/images\/portfolio\/([^/]+)\/([^/]+)\.gif$/, "/media/work/$1-$2.mp4"));
        } else if (url.hostname.endsWith("youtube.com")) {
          media.add(url.searchParams.get("v") || url.pathname.split("/").at(-1));
        }
      }
    }
  }
  for (const file of media) {
    // The original type was backwards. The rebuilt comparison uses both
    // photographic grids from that board and typesets its captions in HTML.
    if (file === "/images/portfolio/orpheus/internationalisation.avif") {
      for (const asset of ["header", "gallery", "gallery-rtl", "icons", "books", "murals"]) {
        const src = "/fit/sinai-" + asset + ".webp";
        assert(proof.includes(src), "Missing Orpheus study detail " + src);
        assert((await get(src)).headers.get("content-type")?.startsWith("image/"));
      }
    } else {
      assert(proof.includes(file), "Missing archived media on " + path + " " + file);
    }
  }
  archiveCount += media.size;
}
console.log("Checked " + archiveCount + " archived media references and the Work redirects.");
const queensland = pages.get("/work/gsq-open-data-portal");
assert(attrs(queensland, "a").some(a => a.class === "dk-project-film" && a.href.endsWith("Q_6VEOBCUGU")));
assert(!queensland.includes("<iframe"));
assert(attrs(queensland, "img").some(img => decodeURIComponent(img.src).includes("/gsq/dataset.avif")));
assert.equal(attrs(brokerStudy, "figure").filter(f => f.class === "dk-closeup").length, 3);
for (const [path, page] of pages) {
  if (!path.startsWith("/work/") || path === "/work/beyondwords") continue;
  const intro = page.split('class="dk-wrap dk-study"')[1]?.split('<section class="dk-chapter">')[0];
  assert(intro?.includes('<aside class="dk-era"'), "Missing context below the hero on " + path);
}
const filterStory = pages.get("/work/brokerengine");
for (const file of ["pipeline", "filter-before", "filter-after", "tasks-filters-open", "deals-filters-open"]) {
  assert(filterStory.includes("/brokerengine/" + file + ".avif"), "Missing filter design " + file);
}
const envato = pages.get("/work/envato");
const sprintCard = pages.get("/work").split('id="work-envato"')[1]?.split("</a>")[0];
assert(sprintCard?.includes("/envato/sprint-ideas-") && sprintCard.includes('href="/work/envato"'));
assert(!sprintCard.includes("<video") && !pages.get("/work").includes("/media/selected/envato."));
for (const path of ["/work/envato", "/work/nametag", "/decisions/three-platforms-two-variants"]) {
  assert(pages.get(path).includes('<aside class="dk-era"'), "Missing historical context on " + path);
}
const envatoIntro = envato.split('class="dk-wrap dk-study"')[1]?.split("</header>")[0];
assert(envatoIntro?.includes("30+ apps") && envatoIntro.includes("Envato Market API"));
assert(envatoIntro.includes("Layers") && !envato.includes("By Friday we had a working prototype"));
const diagram = pages.get("/decisions/three-platforms-two-variants").split('class="dk-connection"')[1]?.split("</section>")[0];
assert(diagram, "Missing the Nametag platform diagram");
assert.deepEqual(attrs(diagram, "button").map(button => button["aria-pressed"]), ["true", "false", "false"]);
const [cover, apiDemo] = attrs(envato, "a").filter((a) => a.class === "dk-project-film");
assert.equal(apiDemo?.href, "https://www.youtube.com/watch?v=CembsWLRlIs");
assert(envato.includes('src="/media/work/envato-api.jpg"'));
assert((await get("/media/work/envato-api.jpg")).headers.get("content-type")?.startsWith("image/jpeg"));
assert.equal(cover?.href, "https://www.youtube.com/watch?v=V431PtS6Wfw");
assert.equal(attrs(envato, "a").filter((a) => a.href === cover.href).length, 1);
assert(envato.includes('src="/fit/portfolio/envato/_og-1200.webp"') && !envato.includes("<iframe"));
for (const path of ["/", "/work"]) {
  const page = pages.get(path);
  const beamy = page.split('id="work-beamy"')[1]?.split("</a>")[0];
  assert(beamy?.includes('href="/products/beamy"'), "Missing Beamy link on " + path);
  assert(beamy.includes("beamy-mac-library-") && beamy.includes("beamy-iphone-player-"));
  assert(!beamy.includes("<video"), "Beamy should show both devices on " + path);
}
for (const product of ["donotstay", "stylespin", "harvard"]) {
  const src = "/media/selected/" + product + ".mp4";
  assert(home.includes('data-src="' + src + '"'), "Missing work preview " + product);
  const clip = await get(src);
  assert(clip.headers.get("content-type")?.startsWith("video/mp4"), "Missing clip " + src);
  await clip.body?.cancel();
}
assert(pages.get("/decisions/undo-audiobook-skips").includes('id="try"'));
console.log("Checked the sample project, work previews, " + sheets.filter(([, , film]) => film).length + " service films and " + pdfs.size + " PDFs.");
const cardsOn = (path) =>
  linksOn(path)
    .filter((a) => a.class?.split(/\s+/).includes("dk-decision-card"))
    .map((a) => a.href);
const decisions = cardsOn("/decisions");
const filmCards = linksOn("/decisions").filter(a => a.class === "dk-decision-card" && a.href.startsWith("/decisions/"));
assert.equal(filmCards.length, registry.essays.length);
for (const card of filmCards) {
  assert.equal(card["data-film-play"], card.href.split("/").pop(), "Film cards should open the player directly");
  assert(!card["data-detail"], "Avoid an intermediate detail dialog");
}
const lazyVideo = pages.get("/craft").split('id="performance"')[1]?.split("</section>")[0];
assert(lazyVideo?.includes('data-film-play="undo-audiobook-skips"'));
assert(!lazyVideo.includes("<video") && lazyVideo.includes('loading="lazy"'));
assert(!attrs(pages.get("/craft"), "link").some((link) =>
  link.rel === "preload" && link.href?.includes("/films/undo-audiobook-skips/") && link.href.includes(".mp4")
), "The Craft video should only load on play");
const releaseNotes = linksOn("/craft").find(a => a.href === "https://getbeamy.app/changelog/bookmarks");
assert.equal(releaseNotes?.target, "_blank");
assert(releaseNotes.rel.includes("noopener"));
assert(!pages.get("/craft").includes('aria-roledescription="carousel"'));
assert(pages.get("/decisions").includes('aria-label="Filter by project"'));
for (const [from, to] of [["/", "/craft"], ["/craft", "/decisions"], ["/decisions", "/craft"]]) {
  const main = pages.get(from).split("<main")[1].split("</main>")[0];
  assert(attrs(main, "a").some(a => a.href === to), "Missing link from " + from + " to " + to);
}
assert.equal((pages.get("/craft").match(/<dd>100<\/dd>/g) || []).length, 4);
const essays = paths.filter((p) => p.startsWith("/decisions/"));
for (const path of [...essays, ...researchPaths, "/craft"]) {
  const slug = path === "/craft" ? archiveFilm : path.split("/").pop();
  const file = "/films/" + slug + "/transcript.txt";
  if (path === "/craft") {
    assert((await readFile("public" + file, "utf8")).trimEnd().endsWith("damirkotoric.com" + filmPath(slug)));
  } else {
    const link = linksOn(path).find(a => a.href === file);
    assert.equal(link?.download, slug + ".txt", path);
  }
  const response = await get(file);
  assert.equal(response.headers.get("Content-Disposition"), `inline; filename="${slug}.txt"`, file);
  assert.equal(await response.text(), await readFile("public" + file, "utf8"), file);
}
const projectPaths = paths.filter((p) => /^\/(?:products|work)\//.test(p));
const indexLinks = linksOn("/work").filter(a => a.class === "dk-project-link");
assert.deepEqual(indexLinks.map(a => a.href).sort(), [...projectPaths].sort(), "Each project and product should appear once in the Work index");
const nextProjects = new Map();
for (const path of projectPaths) {
  const html = pages.get(path);
  const cards = html.match(/<nav\b[^>]*aria-label="Next project"[^>]*>.*?<\/nav>/gs) ?? [];
  assert.equal(cards.length, 1, "One next project on " + path);
  assert(!html.includes('class="dk-invite"') && !html.includes(">How I work</span>"), path);
  const links = attrs(cards[0], "a");
  assert.equal(links.length, 1);
  const target = links[0].href;
  assert(target.startsWith("/work/") && pages.has(target) && target !== path, path);
  assert(attrs(cards[0], "img").some(image => image.src), "Missing project artwork on " + path);
  nextProjects.set(path, target);
}
assert.equal(nextProjects.get("/work/envato"), "/work/beyondwords");
assert.equal(nextProjects.get("/products/beamy"), "/work/oracy");
const visited = new Set();
let current = "/work/booking-com";
while (!visited.has(current)) {
  visited.add(current);
  current = nextProjects.get(current);
  assert(current);
}
assert.equal(current, "/work/booking-com");
assert.equal(visited.size, projectPaths.filter(path => path.startsWith("/work/")).length);
const notes = decisions.filter((p) => p.includes("#decision-"));
const unique = new Set(decisions);
assert.equal(unique.size, decisions.length, "Duplicate decision cards");
assert(unique.has("/products/beamy#decision-watch-bookmark"));
assert(pages.get("/craft").includes('id="watch-bookmark"'));
for (const path of ["/craft", "/products/beamy"]) {
  const watch = pages.get(path);
  assert(watch.includes('aria-label="Watch position"'), path);
  assert(!watch.includes("Hold the cover or"), path);
}
assert.equal(unique.size, registry.decisionList.length, "Decision index and registry disagree");
assert.equal(essays.length, registry.essays.length, "Standalone decisions missing from sitemap");
assert.equal(essays.length + notes.length, decisions.length);
assert(pages.get("/").includes('id="decisions"'));
assert(cardsOn("/").length >= 3 && cardsOn("/").every((p) => unique.has(p)));
assert(unique.has("/decisions/undo-audiobook-skips"));
assert(linksOn("/").some((a) => a["data-film-play"] === "undo-audiobook-skips"));
assert(!home.includes("Why two seconds?"));
let decisionCount = 0;
for (const path of projectPaths) {
  const html = pages.get(path);
  const inline = attrs(html, "section").filter((a) => a.id?.startsWith("decision-"));
  const intro = path === "/products/beamy" ? ["decision-listening-without-an-account"] : [];
  assert.deepEqual(inline.map(a => a.id), intro, "Unexpected introductory decision on " + path);
  const decisionsInProject = [...inline, ...attrs(html, "article").filter((a) => a.id?.startsWith("decision-"))];
  const expected = registry.decisionsForProject(path.split("/").pop());
  assert.deepEqual(
    decisionsInProject.map((d) => d.id),
    [...intro, ...expected.map(d => "decision-" + d.slug).filter(id => !intro.includes(id))],
    "Wrong decisions on " + path,
  );
  assert.equal(html.includes('id="decisions"'), expected.length > 0, "Unexpected decisions section on " + path);
  if (path.startsWith("/work/")) {
    const jump = html.replaceAll("<!-- -->", "").match(/href="#decisions">([0-9]+) design decisions?\b/);
    assert.equal(Number(jump?.[1] ?? 0), expected.length, "Wrong decision count on " + path);
  }
  for (const { original } of expected) {
    if (original) assert(linksOn(path).some((a) => a.href === original), "Missing original " + original);
  }
  decisionCount += decisionsInProject.length;
  const shown = html.replace(/<details\b[^>]*>.*?<\/details>/gs, "");
  for (const d of decisionsInProject) {
    assert(shown.includes('id="' + d.id + '"'), "Decision hidden behind disclosure on " + path);
    const url = "/decisions/" + d.id.slice("decision-".length);
    if (unique.has(url)) {
      assert(pages.has(url) && linksOn(path).some((a) => a.href === url), "Missing detail link on " + path);
      assert(
        linksOn(url).some((a) => a.href === path),
        "Missing project link on " + url,
      );
    } else {
      assert(unique.has(path + "#" + d.id), "Unlisted note " + d.id + " on " + path);
      assert(!pages.has(url), "Duplicate note page " + url);
    }
  }
}
assert.equal(decisionCount, unique.size, "Decision rows and cards disagree");
const beamyStory = pages.get("/products/beamy");
const beamyWords = beamyStory.replace(/<[^>]+>/g, "");
const privacyIntro = beamyWords.indexOf("No Beamy account. No Beamy server.");
assert(privacyIntro > 0 && privacyIntro < beamyWords.indexOf("I chose iCloud"), "Introduce the account and hosting decisions before explaining them");
assert(beamyStory.indexOf('id="decision-listening-without-an-account"') < beamyStory.indexOf('id="demo"'));
assert(linksOn("/products/beamy").some(a => a.href === "https://apps.apple.com/app/id6825644259" && a.target === "_blank"));
assert(pages.get("/work/nametag").includes("/nametag/claim-box.avif"), "Keep the original claim states in the project");
assert(!pages.get("/work/nametag").includes("dk-claim-messages"));
assert(pages.get("/products/stylespin").includes("What I’d change today") && pages.get("/products/stylespin").includes('class="dk-outfit"'));
assert.deepEqual(cardsOn("/work").slice(0, 3), decisions.slice(0, 3));
assert(!pages.get("/decisions").includes('aria-roledescription="carousel"'));
for (const [note, src] of [["tune-an-idea", "ideaverse-finetune"], ["buying-and-receiving", "dashboard-1"]]) {
  const art = pages.get("/decisions").split('data-note="' + note + '"')[1]?.split("</a>")[0] || "";
  const crops = attrs(art, "img");
  assert.equal(crops.length, 2);
  assert(crops.every((i) => i.width && i.height && i.src.includes(src)), "Missing preview or lazy-loading dimensions " + note);
}
for (const path of essays) {
  assert(unique.has(path), "Missing from decision index " + path);
  assert(
    linksOn(path).some((a) => a.href === "/decisions"),
    "No way back to index from " + path,
  );
  assert(
    cardsOn(path).length > 0 && cardsOn(path).every((h) => h !== path && unique.has(h)),
    "Bad related decision on " + path,
  );
}
for (const href of notes) {
  const [path, id] = href.split("#");
  assert(pages.get(path)?.includes('id="' + id + '"'), "Broken short note " + href);
}
const badDecision = await get("/decisions/not-a-decision", 404);
await badDecision.body?.cancel();
console.log(
  "Checked " +
    essays.length +
    " articles and " +
    notes.length +
    " notes across " +
    projectPaths.length +
    " projects.",
);
for (const path of ["/links", "/details", "/og-image", "/og-image/kaboom"]) {
  assert(!paths.includes(path));
  assert(
    attrs(await (await get(path)).text(), "meta").some(
      (m) => m.name === "robots" && /noindex/i.test(m.content),
    ),
  );
}
const posts = ["/blog/checkout-usability-test", "/blog/audiobook-undo"];
for (const path of posts) {
  // The public repository omits unpublished manuscripts altogether.
  const mdx = await readFile("content" + path + ".mdx", "utf8").catch((error) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (mdx !== null && !/^draft:\s*true\s*$/m.test(mdx)) continue;
  assert(!paths.includes(path));
  const r = await get(path, live || mdx === null ? 404 : 200);
  await r.body?.cancel();
}
const card = await (await get("/links/damir-kotoric.vcf")).text();
assert(card.includes("FN:Damir Kotorić") && card.includes(`EMAIL;TYPE=INTERNET:${email}`));
assert(
  card.split("\r\n").every((line) => Buffer.byteLength(line) <= 75),
  "vCard folding must respect bytes",
);
const unfolded = card.replaceAll("\r\n ", "");
assert(unfolded.includes("TITLE:Product Designer"));
assert(unfolded.includes("PHOTO;ENCODING=b;TYPE=JPEG:/9j/"));
const notFound = await get("/no-such-portfolio-route-for-smoke-test", 404);
await notFound.body?.cancel();
console.log(
  "Checked " +
    paths.length +
    " public URLs, " +
    images.size +
    " share images, private routes, draft visibility, the contact card and 404 handling in " +
    (live ? "live" : "preview") +
    " mode.",
);
