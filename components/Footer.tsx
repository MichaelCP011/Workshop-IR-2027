import Link from "next/link";
import { EVENT_INFO, buildWhatsappUrl } from "@/lib/constants";

export function Footer() {
  const humasLinks = EVENT_INFO.humas.contacts.map((contact) => ({
    ...contact,
    href: buildWhatsappUrl(
      `Halo ${contact.name}, saya membutuhkan informasi mengenai ${EVENT_INFO.name}.`,
      contact.whatsappNumber
    ),
  }));

  return (
    <footer className="bg-void text-mint">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 border-b border-navy-3 pb-8 sm:gap-10 sm:pb-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="block h-7 w-[3px] bg-neon" />
              <div>
                <div translate="no" className="font-sans text-lg font-bold text-mint">
                  {EVENT_INFO.organizer}
                </div>
                <div className="text-xs text-muted">
                  {EVENT_INFO.faculty} — {EVENT_INFO.university}
                </div>
              </div>
            </div>

            <p className="mt-4 max-w-[48ch] text-sm text-muted">
              Minggu, 10 Januari 2027 {EVENT_INFO.timeRange}
              <br />({EVENT_INFO.platform}).
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-muted">
              Navigasi
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <Link href="/#fasilitas" className="text-mint-soft transition-colors duration-200 hover:text-neon-soft">
                  Fasilitas
                </Link>
              </li>
              <li>
                <Link href="/#pemateri" className="text-mint-soft transition-colors duration-200 hover:text-neon-soft">
                  Pemateri
                </Link>
              </li>
              <li>
                <Link href="/#rundown" className="text-mint-soft transition-colors duration-200 hover:text-neon-soft">
                  Rundown
                </Link>
              </li>
              <li>
                <Link href="/#htm" className="text-mint-soft transition-colors duration-200 hover:text-neon-soft">
                  Paket HTM
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="text-mint-soft transition-colors duration-200 hover:text-neon-soft">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-muted">
              Pendaftaran
            </h2>
            <div className="mt-3.5 space-y-3">
              <Link
                href="/register"
                className="btn-primary w-full px-4 py-2 text-xs uppercase tracking-[0.06em]"
              >
                Buka Formulir Daftar
              </Link>
              {humasLinks.map((contact) => (
                <a
                  key={contact.id}
                  href={contact.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-mint-soft transition-colors duration-200 hover:text-neon-soft"
                >
                  Humas: {contact.name} ({contact.phoneDisplay})
                </a>
              ))}
              <a
                href={`mailto:${EVENT_INFO.humas.email}`}
                className="block text-sm text-mint-soft transition-colors duration-200 hover:text-neon-soft"
              >
                {EVENT_INFO.humas.email}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-muted-dim sm:flex-row sm:items-center">
          <p>© 2027 {EVENT_INFO.organizer}, {EVENT_INFO.faculty} — {EVENT_INFO.university}.</p>
          <p className="font-sans text-muted">Workshop Lab IR 2027</p>
        </div>
      </div>
    </footer>
  );
}
