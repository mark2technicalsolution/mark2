import type { Metadata } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import { INDEXING_ENABLED } from "@/lib/seo/config";
import { SEO_CONFIG } from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const siteUrl = SEO_CONFIG.siteUrl;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: SEO_CONFIG.siteName,
  creator: SEO_CONFIG.siteName,
  publisher: SEO_CONFIG.siteName,
  title: {
    default: SEO_CONFIG.defaultTitle,
    template: SEO_CONFIG.titleTemplate,
  },
  description: SEO_CONFIG.defaultDescription,
  keywords: [
    SEO_CONFIG.siteName,
    "ERP software",
    "product engineering agency",
    "custom software development",
    "web application development",
    "mobile app development",
    "enterprise ERP solutions",
    "cloud architecture",
    "Next.js engineering",
    "React Native development",
    "AI automation systems",
    "SaaS development agency",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: SEO_CONFIG.siteName,
    title: SEO_CONFIG.defaultTitle,
    description:
      SEO_CONFIG.defaultDescription,
    images: [
      {
        url: `${siteUrl}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: SEO_CONFIG.defaultTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_CONFIG.defaultTitle,
    description:
      SEO_CONFIG.defaultDescription,
    images: [`${siteUrl}/twitter-image`],
  },
  robots: {
    index: INDEXING_ENABLED,
    follow: INDEXING_ENABLED,
    googleBot: {
      index: INDEXING_ENABLED,
      follow: INDEXING_ENABLED,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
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
      lang="en-IN"
      className={`${inter.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
