import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteAnalytics } from "@/components/practice/track";
import { AssistantProvider } from "@/components/practice/assistant";
import { ThemeProvider } from "@/components/theme-provider";
import { describeShareImage } from "@/lib/share-images";
import { isPreview } from "@/lib/preview";
import "./practice.css";
import "./decisions.css";
import "./cinema.css";
import "./signature.css";
import "./details.css";
import { FULL_NAME, SITE_DESCRIPTION, SITE_URL } from "@/data/socials";

const inter = localFont({
  src: "./fonts/Inter-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});

const generalSans = localFont({
  src: [
    {
      path: "./fonts/GeneralSans-Variable.woff2",
      style: "normal",
      weight: "200 700",
    },
  ],
  variable: "--font-general-sans",
  display: "swap",
});

const title = `${FULL_NAME} — Product Designer Who Builds`;

const portrait = "/images/share/home.jpg";
const portraitAlt = describeShareImage(portrait, title);

export const metadata: Metadata = {
  robots: isPreview ? { index: false, follow: false } : undefined,
  metadataBase: new URL(SITE_URL),
  title,
  description: SITE_DESCRIPTION,
  openGraph: {
    title,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: FULL_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: portrait,
        width: 1200,
        height: 630,
        alt: portraitAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE_DESCRIPTION,
    creator: "@damirkotoric",
    images: [{ url: portrait, alt: portraitAlt }],
  },
  // Proves ownership of the site to Bing Webmaster Tools and ChatGPT's Business Hub; removing either drops that verification.
  verification: {
    other: {
      "msvalidate.01": "19635FE71C0CF61D02E6F8C91D9F119B",
      "business-profile-verification": "k2-b51lLsPoArok92c-5XCn9t6y_W4F7ZAUSIpEQlnI",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${generalSans.variable} overflow-x-clip`}
    >
      <body className="antialiased overflow-x-clip">
        {!isPreview && <SiteAnalytics />}
        <ThemeProvider>
          <AssistantProvider>{children}</AssistantProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
