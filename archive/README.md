# Pre-redesign snapshot

The public pages come from commit 31d5dc4a42ed9bc185c8001773d5253bfd3f061f,
the parent of the redesign. Keep the snapshot separate from the current app.
The original API routes, feeds, analytics, verification tags and form handlers
are excluded. The contact button opens email. The newsletter and waitlist
are inactive. Inter is served locally and the theme has its own storage key.

The production build exports this app to public/old before building the
current site. For local development, run pnpm gen:archive once before pnpm dev.
Unchanged media use the main public directory. Before replacing or removing
a shared file, preserve the original under archive/public and prefix its
references here with /old.

The main Next config resolves the clean paths and sets X-Robots-Tag. Keep
/old out of navigation, feeds, the sitemap and robots.txt so crawlers can
read the noindex response. This is an unlisted public archive.
