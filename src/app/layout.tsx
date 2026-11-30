import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider } from "@/components/theme-provider";
import { ContactFormProvider } from "@/components/contact-form/contact-form-provider";
import { FULL_NAME, ROLE, SITE_DESCRIPTION, SITE_URL } from "@/data/socials";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const generalSans = localFont({
  src: [
    {
      path: "./fonts/GeneralSans-Variable.woff2",
      style: "normal",
      weight: "200 700",
    },
    {
      path: "./fonts/GeneralSans-VariableItalic.woff2",
      style: "italic",
      weight: "200 700",
    },
  ],
  variable: "--font-general-sans",
  display: "swap",
});

const title = `${FULL_NAME} • ${ROLE}`;

export const metadata: Metadata = {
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
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: `${FULL_NAME} - ${ROLE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE_DESCRIPTION,
    images: ["/images/og.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className="scroll-smooth overflow-x-clip">
      <body className={`${inter.variable} ${generalSans.variable} antialiased overflow-x-clip`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-background focus:text-foreground focus:rounded-md focus:outline-ring"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <ContactFormProvider>
            <main id="main-content">{children}</main>
          </ContactFormProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
