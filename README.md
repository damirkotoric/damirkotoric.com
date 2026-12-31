# Damir Kotorić · Product Designer & Engineer

Source for [damirkotoric.com](https://damirkotoric.com/). Changes to `master` deploy automatically.

## Review locally

Use Node.js 22 or 24, Corepack and the version of pnpm pinned in package.json. Install FFmpeg for ffprobe if you are changing portfolio videos. Start a terminal in this folder.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm run lint
corepack pnpm run typecheck
corepack pnpm check:forms
corepack pnpm check:assistant
corepack pnpm check:films
corepack pnpm build
corepack pnpm exec next start --hostname 127.0.0.1 --port 3000
```

Open [the homepage](http://127.0.0.1:3000/) and [Design decisions](http://127.0.0.1:3000/decisions). In a second terminal run `corepack pnpm check:preview`. Supply `PREVIEW_PORT` if you chose a different port. For editing, use `corepack pnpm dev --hostname 127.0.0.1` in place of the build and start commands.

No credentials are needed for review. The contact form simulates a submission locally, without sending any form data. The preview disables server delivery, subscriptions, broadcasts, analytics and indexing. Following an external link, using a mail client or scanning the contact QR takes you outside the preview. Canonical metadata and the QR use the public hostname. Keep the proposal private, including drafts and the separate launch kit.

## Page delivery

The public pages are generated as complete HTML during the production build. A direct visit, refresh or search crawler receives headings, copy and ordinary links. The mobile navigation also works with scripting disabled. Run `corepack pnpm check:preview` against the local production server to verify the prerender manifest and the HTML of every sitemap page before releasing.

After hydration, Next can reuse the smaller server-generated navigation payload and shared assets. `src/components/route-link.tsx` prepares important links as they come into view. The larger logo and project lists wait for a pointer, keyboard focus or touch. Save Data and reported 2G connections skip speculative route requests. No speculative route request starts a film. When adding a link, use the `nearby` prop for a likely next step. Keep media, downloads, external destinations and local fragments as regular anchors.

## Editing the work

- The site uses Next.js App Router, React, TypeScript and Tailwind. The practice components are in `src/components/practice`. The styles live in `src/app/practice.css` `src/app/decisions.css` and `src/app/cinema.css`.
- Contact details and verified links live in `src/data/socials.ts`. Check availability, pricing, working arrangements and the trial terms wherever quoted before changing the offer.
- The service overview PDFs in `public/working-together` stay available at their original addresses for people who already have the links. The site no longer advertises the downloads. Check those historical links and commercial terms when updating the offer.
- A preview-only rewrite points the PDF links at the current local preview, including film fragments. Download a fresh copy when you switch ports. Keep the filenames and film mapping in `src/data/overviews.ts` in sync with the public masters. Test with `corepack pnpm check:preview`.
- The [process automation page](http://127.0.0.1:3000/business-process-automation-services) uses the freight example and twelve more scenarios from `src/data/workflows.ts`. Keep their IDs stable for links such as [ecommerce returns](http://127.0.0.1:3000/business-process-automation-services#ecommerce). Estimates multiply monthly volume by minutes saved per case and hourly cost divided by 60. They value staff time before fees and running costs. Keep assumptions separate from Damir’s personal timing of DoNotStay. The calculator runs locally.
- The header, inline Ask AI panel and Contact share one in-memory session during site navigation. A reload clears it. The tab holds the last 30 exchanges, a calculator snapshot, up to 6 allowlisted page labels and 12 service hints. Visits influence suggestions. Maintenance advice depends on who handles failures and what an interruption means. Never infer that from labour savings alone.
- The local English embedding model loads on demand to match reviewed answers in `src/data/answers.ts`. The session and local follow-ups live in `assistant-session.tsx`, `src/lib/assistant-visit.ts`, `src/lib/assistant.ts` and `src/lib/maintenance.ts`. Switching to Ask Damir lets someone review and edit one question. This form never submits a transcript. Both enquiry types are simulated in preview mode.
- On the live site both chat views save chats automatically and show a notice linking to /privacy. The recorder queues masked questions and replies only, excluding drafts and prompts launched from outside the chat. Logs are sent on close, when the tab is hidden, after 30 seconds idle or at the batch size limit. Delivery is best effort, with one idempotent retry. No delivery in previews.
- Search the verified inbox for “AI chat transcript”. A random per-conversation code groups batches and part numbers show order. The site masks common identifiers (including likely phone numbers and long IDs) before transmission and validates the result server-side. Prices, percentages and durations can appear in questions and replies. Free text can still identify someone. Copies follow inbox and Resend retention settings. Keep /privacy current with any changes.
- To refresh the model, see `public/assistant/NOTICE.txt` for the source revision and licence. Run `node scripts/prepare-assistant.mjs /path/to/model` with the pinned tokenizer and weights. The script checks both hashes. Normal builds use the committed compact copy. Check answers and the fallback with `corepack pnpm check:assistant`.
- Original work and captions live in `src/lib/portfolio-data.tsx`. Project summaries, featured chapters and the extra gallery notes use `src/data/projects.ts`, `chapters.ts` and `project-gallery.ts`. Product examples use `products.ts`. Keep the original captions with their images.
- Add one entry to `src/data/decisions.ts` and a corresponding 840 × 560 JPEG in `public/images/decisions/`. Give the decision a stable slug, a project key and an existing topic. A short `note` appears directly on its project with a permanent fragment link. The collection and project both use the same entry.
- For a standalone decision, omit `note`. Add the story and related links in `src/data/decision-stories.ts`, a worked example in `src/app/decisions/[slug]/page.tsx`, and a 1200 × 630 JPEG at `public/images/share/decision-<slug>.jpg`. Check the original evidence and clearly identify illustrations. The sitemap and links update from the data. Update the expected counts in `scripts/verify-preview.mjs` with intentional additions or removals.
- The featured homepage selection is in `HomeDecisions` in `src/components/practice/decisions.tsx`. Keep related work, evidence and final outcomes visible before the optional gallery.
- The listening demo and its film use a short extract from the LibriVox recording of *The Great Gatsby* read by Kara Shallenberg. The demo scales down the jump to fit the sample. The two-second lead-in matches Beamy. Recheck media rights for your distribution territories.
- The four product tours have chapter links, visible descriptions and matching video sitemap entries. Beamy has English captions and a single continuous reading from [Chapter IV of The Great Gatsby](https://archive.org/details/greatgatsby_2101_librivox) by Kara Shallenberg for LibriVox. The other three tours are silent. Their files live in each product’s folder in `public/images/portfolio`. Update timelines in `src/data/tours.ts`. The original publication dates can differ. Only use a verified date for each of `TOUR_BEAMY_PUBLISHED_AT`, `TOUR_DONOTSTAY_PUBLISHED_AT`, `TOUR_RANKDAT_PUBLISHED_AT` and `TOUR_STYLESPIN_PUBLISHED_AT`. Use an ISO timestamp with a time zone and leave unknown values unset. DoNotStay uses an illustrated, anonymised example. Check reuse rights for the short published review excerpt and existing recordings before release. These chapters open paused at addresses such as `/products/beamy?t=7#tour`.
- On StyleSpin, the comparison uses the product’s flat lay and generated still. Its silent five-second clip is the opening of the product’s own `flatlay-1.mp4`, with the soundtrack removed. It only loads on request. Check rights to the still and moving examples before launch. To replace any input, recheck the paired crops and the observations in `src/components/practice/outfit-check.tsx` and the decision note.
- The sitemap lists one landscape master on the canonical page for each film. It uses the same titles, posters, durations and release metadata as the page. The showreel, product redesign film, Orpheus internationalisation example and 12 decision films live in `public/films/<slug>/`. Each has a landscape MP4, a separate 4:5 edit for phones and social, two covers, a hover preview strip, captions and a text version. Edit `src/data/films.ts` for titles, chapter times and programme order. Captions, the text track and `src/data/film-text.json` should stay in sync. Deep links open paused at `/#reel`, `/product-redesign#film`, `/craft#internationalisation-video` and `/decisions/<slug>#film`. To set the structured data upload date, supply the real publication time as an ISO 8601 `FILMS_PUBLISHED_AT` value at the first public build and keep that original date on later builds. An unreleased preview omits it.
- Portfolio originals are under `public/images/portfolio`. Run `corepack pnpm gen:images` after changing artwork. The same step runs before a build and prepares the hero, cover and thumbnail sizes in `public/fit/`. Use `src/lib/art.ts` to tune the sizes and `scripts/prepare-art.ts` to change encoding settings. The cache lives under `node_modules/.cache`. Keep full-resolution assets for the native download and zoom, and use a smaller image or video poster for inline display.
- MDX posts are in `content/blog`. Leave unapproved pieces marked `draft: true`. Public posts need their own share image and two to six highlights. Publishing may make the post eligible for the newsletter. Review that workflow separately before enabling it.

## Production handoff

Before releasing, review the commercial terms, credits, recipient, contact delivery, redirects and media permissions. Keep the launch kit and any private data outside this repository and the site's public directory.

Production deployments are live by default. Other builds are private by default. Use `NEXT_PUBLIC_SITE_MODE=live` only for a local release check with no credentials. A Vercel preview deployment stays in preview mode even if it inherits that value. Never set `NEXT_PUBLIC_EFFECTIVE_SITE_MODE` directly. Rebuild when changing modes. Set secrets only in the hosting provider. Contact delivery uses `RESEND_API_KEY`, and the existing Vercel newsletter cron also uses `CRON_SECRET`. Check the verified sender and segment settings before enabling either.

The live contact form sends the enquiry to Damir in one step. Once Resend accepts it, the sender gets a separate plain-text copy of their answers. Only Damir’s email includes the referral source. If the copy fails, the page confirms the enquiry and tells the sender that the copy failed.

Both the brief and Ask Damir send an empty `website` field. Filled traps return success without sending mail. Valid attempts share a rolling limit of three per hour per IP before either email is sent. The fourth gets HTTP 429 and a Retry-After header. AI chat transcripts are separate. Vercel supplies the client IP and stores timestamps under a hashed key in its regional Runtime Cache. Each worker also keeps a bounded fallback. The limit is best effort across concurrent workers and cache outages. Only trust the IP header behind a proxy that overwrites it.

`corepack pnpm check:forms` uses a local mock. `PREVIEW_PORT=3000 node scripts/verify-preview.mjs --live` reads only from a running local build configured for the production mode. Neither check verifies inbox delivery. Test that separately with authorisation.

The previous signed Wallet card is unlinked. Reissue it separately if needed. Never add signing keys or certificates to source control. The contact page previously redirected to the homepage, so check for cached permanent redirects on existing devices.
