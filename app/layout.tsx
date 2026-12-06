import type { Metadata, Viewport } from "next";
import { Lexend, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Motion } from "@/components/Motion";

// Steelfish (judul) dimuat lewat @font-face di globals.css — file di public/fonts.
const lexend = Lexend({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-lexend",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#092d3d",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Workshop Lab IR 2027 — Sentiment Analysis with NLP",
  description:
    "Workshop Laboratorium Information Retrieval 2027: Teaching Machines to READ Between the Lines. Minggu, 10 Januari 2027 pukul 08.00–15.06 WIB via Zoom Meetings.",
  keywords: [
    "Workshop Lab IR 2027",
    "Sentiment Analysis",
    "NLP",
    "Sastrawi",
    "Google Colab",
    "ITPLN",
  ],
  openGraph: {
    title: "Workshop Lab IR 2027 — Sentiment Analysis with NLP",
    description:
      "Bedah Opini, Emosi, dan Tren Media Sosial bersama Irfan Chairur Rachman, S.Kom. (PLN Icon Plus). Minggu, 10 Januari 2027 via Zoom Meetings.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${lexend.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-[100dvh] bg-void text-mint antialiased selection:bg-neon selection:text-void">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[500] focus:border-2 focus:border-neon focus:bg-void focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:font-bold focus:text-white"
        >
          Langsung ke konten utama
        </a>
        {children}
        <Motion />
      </body>
    </html>
  );
}
