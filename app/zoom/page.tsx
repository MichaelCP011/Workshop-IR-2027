import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { ZoomPortal } from "@/components/ZoomPortal";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Akses Zoom & Virtual Background Peserta — Workshop Lab IR 2027",
  description:
    "Halaman akses ruang Zoom Meetings dan unduhan Virtual Background resmi peserta Workshop Laboratorium Information Retrieval 2027.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ZoomPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-void text-mint">
      <Navbar activePath="/zoom" />

      <main id="konten-utama" className="flex-1">
        <ZoomPortal />
      </main>

      <Footer />
    </div>
  );
}
