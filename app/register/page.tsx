import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { RegistrationForm } from "@/components/RegistrationForm";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Pendaftaran — Workshop Lab IR 2027",
  description:
    "Formulir pendaftaran Workshop Laboratorium Information Retrieval 2027: Sentiment Analysis with NLP.",
};

function FormSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12" aria-busy="true">
      <div className="space-y-4 lg:col-span-8">
        <div className="h-16 animate-pulse border border-[#262626] bg-[#141414]" />
        <div className="h-80 animate-pulse border border-[#262626] bg-[#141414]" />
      </div>
      <div className="h-60 animate-pulse border border-[#262626] bg-[#141414] lg:col-span-4" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-void text-[#f4f4f1]">
      <Navbar activePath="/register" />

      <main id="konten-utama" className="flex-1">
        <div className="border-b border-[#262626] bg-[#0b0b0b]">
          <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12">
            <h1 className="font-display text-[1.5rem] leading-[1.15] font-bold text-[#f4f4f1] sm:text-[2.15rem] lg:text-[2.65rem]">
              Pendaftaran Workshop 2027
            </h1>
            <p className="mt-2 max-w-[56ch] text-sm text-[#a7a7a7] sm:text-base">
              Lengkapi pemilihan paket, data peserta, dan bukti pembayaran.
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-14">
          <Suspense fallback={<FormSkeleton />}>
            <RegistrationForm />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
