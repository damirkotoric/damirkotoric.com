import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The newsletter routes read the posts at request time, and check each
  // post's share image exists, so those files have to ship with the functions.
  // Pages don't need this: they are built ahead.
  outputFileTracingIncludes: {
    "/api/newsletter/send": ["./content/blog/**/*", "./public/images/blog/**/og.jpg"],
    "/api/newsletter/preview/[slug]": ["./content/blog/**/*", "./public/images/blog/**/og.jpg"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:file*.pkpass",
        headers: [{ key: "Content-Type", value: "application/vnd.apple.pkpass" }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/ai-development-services",
        destination: "/ai-integration-services",
        permanent: true,
      },
      {
        source: "/portfolio/twipsum",
        destination: "/portfolio",
        permanent: true,
      },
      {
        source: "/contact",
        destination: "/",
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
        destination: "/portfolio/booking-com",
        permanent: true,
      },
      {
        source: "/portfolio/ai-design-generator",
        destination: "/portfolio/creative-ai",
        permanent: true,
      },
      {
        source: "/portfolio/ideaverse",
        destination: "/portfolio/creative-ai",
        permanent: true,
      },
      {
        source: "/portfolio/boston-north-end-public-art",
        destination: "/portfolio/boston-north-end",
        permanent: true,
      },
      {
        source: "/portfolio/design-sprint-at-envato",
        destination: "/portfolio/envato",
        permanent: true,
      },
      {
        source: "/portfolio/giza-ar",
        destination: "/portfolio/harvard",
        permanent: true,
      },
      {
        source: "/portfolio/parthenon-ar-app",
        destination: "/portfolio/harvard",
        permanent: true,
      },
      {
        source: "/portfolio/historic-blenheim-ar",
        destination: "/portfolio/harvard",
        permanent: true,
      },
      {
        source: "/portfolio/new-alexandria",
        destination: "/portfolio/harvard",
        permanent: true,
      },
      {
        source: "/portfolio/tripureshwor-web-360-tour",
        destination: "/portfolio/orpheus",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
