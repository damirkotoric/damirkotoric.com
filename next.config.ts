import type { NextConfig } from "next";

// Only the production branch goes live automatically. An inherited "live"
// override must never enable email or indexing in a branch preview.
const live = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === "production" && process.env.NEXT_PUBLIC_SITE_MODE !== "preview"
  : process.env.NEXT_PUBLIC_SITE_MODE === "live";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_EFFECTIVE_SITE_MODE: live ? "live" : "preview" },
  // The newsletter routes read the posts at request time, so the files have to
  // ship with those functions. Pages don't need this: they are built ahead.
  outputFileTracingIncludes: {
    "/api/newsletter/**": ["./content/blog/**/*"],
    "/api/preview-overview/**": ["./public/working-together/*.pdf"],
  },
  images: {
    // Keep the native AVIF originals. Use the faster encoder for resized copies.
    formats: ["image/webp"],
  },
  devIndicators: false,
  poweredByHeader: false,
  async rewrites() {
    // In a private build the linked films only exist on the preview itself.
    // Keep the actual launch PDFs static and identical to the files on disk.
    return {
      beforeFiles: live ? [] : [
        { source: "/working-together/:file.pdf", destination: "/api/preview-overview/:file.pdf" },
      ],
      // Resolve clean URLs only after checking the archive's static assets.
      afterFiles: [
        { source: "/old", destination: "/old/index.html" },
        { source: "/old/:page", destination: "/old/:page.html" },
        { source: "/old/:section/:page", destination: "/old/:section/:page.html" },
      ],
      fallback: [],
    };
  },
  async headers() {
    return [
      ...(!live
        ? [
            {
              source: "/:path*",
              headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
            },
          ]
        : []),
      {
        // Allow crawlers to read the exclusion on the actual response.
        source: "/old/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/:file*.pkpass",
        headers: [{ key: "Content-Type", value: "application/vnd.apple.pkpass" }],
      },
      {
        // Vercel's filename takes precedence over the download attribute.
        // Keep direct links readable and downloads easy to identify.
        source: "/films/:slug([a-z0-9-]+)/transcript.txt",
        headers: [{ key: "Content-Disposition", value: 'inline; filename=":slug.txt"' }],
      },
      {
        source: "/media/week/release-checklist.txt",
        headers: [{ key: "Content-Disposition", value: 'inline; filename="Low-Tide-release-checklist.txt"' }],
      },
    ];
  },
  async redirects() {
    return [
      // The two studies keep their original film and exercise fragments.
      {
        source: "/decisions/:study(testing-the-pay-button|tree-test-or-first-click)",
        destination: "/craft/:study",
        permanent: true,
      },
      {
        source: "/decisions/filters-in-a-busy-workflow",
        destination: "/work/brokerengine#task-board",
        permanent: true,
      },
      {
        source: "/decisions/semantic-colours",
        destination: "/work/beyondwords#design-system",
        permanent: true,
      },
      {
        source: "/decisions/after-the-last-entry",
        destination: "/work/resell-calendar#raffles",
        permanent: true,
      },
      {
        // Preserve the original fragment so Craft can resolve old shared film and gallery links.
        source: "/decisions/right-to-left-layouts",
        destination: "/craft?example=internationalisation",
        permanent: true,
      },
      {
        source: "/ai-development-services",
        destination: "/ai-integration-services",
        permanent: true,
      },
      {
        source: "/portfolio/twipsum",
        destination: "/work",
        permanent: true,
      },
      {
        source: "/mobile-app-design",
        destination: "/mvp-development",
        permanent: true,
      },
      {
        source: "/mvp",
        destination: "/mvp-development",
        permanent: true,
      },
      {
        source: "/portfolio/designing-the-payment-ux-at-booking-com",
        destination: "/work/booking-com",
        permanent: true,
      },
      {
        source: "/portfolio/ai-design-generator",
        destination: "/work/creative-ai",
        permanent: true,
      },
      {
        source: "/portfolio/ideaverse",
        destination: "/work/creative-ai",
        permanent: true,
      },
      {
        source: "/portfolio/boston-north-end-public-art",
        destination: "/work/boston-north-end",
        permanent: true,
      },
      {
        source: "/portfolio/design-sprint-at-envato",
        destination: "/work/envato",
        permanent: true,
      },
      {
        source: "/portfolio/giza-ar",
        destination: "/work/harvard",
        permanent: true,
      },
      {
        source: "/portfolio/parthenon-ar-app",
        destination: "/work/harvard",
        permanent: true,
      },
      {
        source: "/portfolio/historic-blenheim-ar",
        destination: "/work/harvard",
        permanent: true,
      },
      {
        source: "/portfolio/new-alexandria",
        destination: "/work/harvard",
        permanent: true,
      },
      {
        source: "/portfolio/tripureshwor-web-360-tour",
        destination: "/work/orpheus",
        permanent: true,
      },
      { source: "/portfolio/:path*", destination: "/work/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
