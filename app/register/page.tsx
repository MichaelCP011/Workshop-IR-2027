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
        <div className="h-16 animate-pulse border border-navy-3 bg-navy-1" />
        <div className="h-80 animate-pulse border border-navy-3 bg-navy-1" />
      </div>
      <div className="h-60 animate-pulse border border-navy-3 bg-navy-1 lg:col-span-4" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-void text-mint">
      <Navbar activePath="/register" />

      <main id="konten-utama" className="flex-1">
        <div className="border-b border-navy-3 bg-navy-1">
          <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12">
            <h1 className="font-sans text-[2rem] leading-[1.1] font-bold tracking-[-0.02em] text-mint sm:text-[2.75rem] lg:text-[3.5rem]">
              Pendaftaran Workshop 2027
            </h1>
            <p className="mt-2 max-w-[56ch] text-sm text-muted sm:text-base">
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
