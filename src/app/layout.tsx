import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { COMPANY_INFO } from "@/lib/company";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { ScrollProgressBar } from "@/components/motion/ScrollProgressBar";
import { QuoteModalProvider } from "@/components/quote/QuoteContext";
import { QuoteModal } from "@/components/quote/QuoteModal";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["500", "700"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://surbhi-construction.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${COMPANY_INFO.name} | ${COMPANY_INFO.tagline}`,
    template: `%s | ${COMPANY_INFO.name}`,
  },
  description:
    "Surbhi Constructions Pvt. Ltd. (Solapur, Maharashtra) — Turnkey residential villas, commercial towers, industrial PEB sheds, structural engineering, and real-time client construction tracking.",
  keywords: [
    "Surbhi Constructions Pvt Ltd",
    "Builders in Solapur",
    "Turnkey construction Maharashtra",
    "Luxury villa construction Solapur",
    "Industrial PEB warehouse contractors",
    "Commercial civil engineering Solapur",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: COMPANY_INFO.name,
    title: `${COMPANY_INFO.name} | ${COMPANY_INFO.tagline}`,
    description:
      "Turnkey residential, commercial, and industrial construction across Solapur & Maharashtra. Get instant estimates or track your site progress live.",
    images: [
      {
        url: "/images/ongoing.jpg",
        width: 1080,
        height: 1440,
        alt: "Surbhi Constructions Pvt. Ltd. Architectural Villa",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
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
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-surface text-slate-800 antialiased selection:bg-amber-500/20 selection:text-navy-950">
        <SmoothScrollProvider>
          <QuoteModalProvider>
            <ScrollProgressBar />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <FloatingActions />
            <QuoteModal />
          </QuoteModalProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
