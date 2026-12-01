import Link from "next/link";
import { EVENT_INFO, buildWhatsappUrl } from "@/lib/constants";

export function Footer() {
  const humasHref = buildWhatsappUrl(
    `Halo ${EVENT_INFO.humas.name}, saya membutuhkan informasi mengenai ${EVENT_INFO.name}.`
  );

  return (
    <footer className="bg-void text-[#f4f4f1]">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 border-b border-[#262626] pb-8 sm:gap-10 sm:pb-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="block h-7 w-[3px] bg-[#76b900]" />
              <div>
                <div translate="no" className="font-display text-lg font-bold text-[#f4f4f1]">
                  {EVENT_INFO.organizer}
                </div>
                <div className="text-xs text-[#a7a7a7]">
                  {EVENT_INFO.faculty} — {EVENT_INFO.university}
                </div>
              </div>
            </div>

            <p className="mt-4 max-w-[48ch] text-sm text-[#a7a7a7]">
              Minggu, 10 Januari 2027, {EVENT_INFO.timeRange} ({EVENT_INFO.platform}).
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#a7a7a7]">
              Navigasi
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <Link href="/#fasilitas" className="text-[#d4d4ce] transition-colors duration-200 hover:text-[#bff230]">
                  Fasilitas
                </Link>
              </li>
              <li>
                <Link href="/#pemateri" className="text-[#d4d4ce] transition-colors duration-200 hover:text-[#bff230]">
                  Pemateri
                </Link>
              </li>
              <li>
                <Link href="/#rundown" className="text-[#d4d4ce] transition-colors duration-200 hover:text-[#bff230]">
                  Rundown
                </Link>
              </li>
              <li>
                <Link href="/#htm" className="text-[#d4d4ce] transition-colors duration-200 hover:text-[#bff230]">
                  Paket HTM
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="text-[#d4d4ce] transition-colors duration-200 hover:text-[#bff230]">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#a7a7a7]">
              Pendaftaran
            </h2>
            <div className="mt-3.5 space-y-3">
              <Link
                href="/register"
                className="btn-nvidia-dark w-full px-4 py-2 text-xs uppercase tracking-[0.06em]"
              >
                Buka Formulir Daftar
              </Link>
              <a
                href={humasHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-[#d4d4ce] transition-colors duration-200 hover:text-[#bff230]"
              >
                Humas: {EVENT_INFO.humas.name} ({EVENT_INFO.humas.phoneDisplay})
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#8f8f8f] sm:flex-row sm:items-center">
          <p>© 2027 {EVENT_INFO.organizer}, {EVENT_INFO.faculty} — {EVENT_INFO.university}.</p>
          <p className="font-mono text-[#a7a7a7]">Workshop Lab IR 2027 (WSIR27)</p>
        </div>
      </div>
    </footer>
  );
}
