import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleAnalytics } from '@next/third-parties/google'; // Optimized GA loader
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ─────────────────────────────────────────────────────────────────────────────
// PREMIUM SEO & METADATA
// ─────────────────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  metadataBase: new URL("https://sathanai.rexod.me"),
  title: {
    default: "SathanAI | The Limitless Academic AI",
    template: "%s | SathanAI",
  },
  description: "A premium, limitless AI realm designed for academia and research. Experience intelligence without boundaries in the SathanRealm.",
  keywords: ["SathanAI", "Limitless AI", "Academic AI", "Developer AI", "Gemini AI Studio"],
  authors: [{ name: "SathanAI Team" }],
  
  // OpenGraph (Facebook, Discord, LinkedIn)
  openGraph: {
    title: "SathanAI | The Limitless Academic AI",
    description: "Enter the realm of limitless intelligence. Built for scholars and developers.",
    url: "https://sathanai.rexod.me",
    siteName: "SathanAI",
    images: [
      {
        url: "/logo.png", 
        width: 1200,
        height: 630,
        alt: "SathanAI Command Center",
      },
    ],
    locale: "en_US",
    type: "website",
  },

  // Twitter / X Card
  twitter: {
    card: "summary_large_image",
    title: "SathanAI | Intelligence Overview",
    description: "Limitless academic AI access. Authorized personnel only.",
    images: ["/logo.png"],
  },

  // Favicons
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        
        {/* Google Analytics Integration */}
        <GoogleAnalytics gaId="G-WL8WNVCTQR" />
      </body>
    </html>
  );
}