import Link from "next/link";
import { Check, Users } from "lucide-react";
import { EVENT_INFO, TICKET_PACKAGES } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";

export function PricingCards() {
  return (
    <section
      id="htm"
      className="relative overflow-hidden border-b border-navy-3 bg-void text-mint"
    >
      <div
        aria-hidden="true"
        data-parallax="-8"
        className="curtain absolute inset-y-0 left-0 w-[min(14vw,200px)] opacity-35"
      />
      <div
        aria-hidden="true"
        className="fluted absolute inset-y-0 right-0 hidden w-[38%] opacity-60 md:block"
      />
      <div className="relative mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Asymmetric Context Column (5 cols) */}
          <div data-reveal className="min-w-0 lg:col-span-5">
            <h2 className="font-display text-[1.45rem] leading-[1.14] font-bold text-mint sm:text-[2rem] lg:text-[2.65rem]">
              Paket Pendaftaran (HTM)
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted sm:mt-3 sm:text-base">
              Tersedia paket individu maupun bundel kelompok dalam satu kali
              pembayaran.
            </p>

            <div className="glass mt-6 p-4 sm:mt-7 sm:p-5">
              <div className="flex items-center gap-2 font-sans text-sm font-bold text-mint">
                <Users className="h-4 w-4 shrink-0 text-neon" aria-hidden="true" />
                <span>Peserta</span>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-mint-soft">
                {EVENT_INFO.targetAudience.map((aud) => (
                  <li key={aud} className="flex items-center gap-2.5">
                    <Check
                      className="h-4 w-4 shrink-0 text-neon"
                      aria-hidden="true"
                    />
                    <span>{aud}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass mt-4 px-4 py-3 text-xs text-mint-soft">
              Metode bayar: Transfer Bank, E-Wallet, dan QRIS.
            </div>
          </div>

          {/* Right Machined Horizontal Ticket Rows (7 cols — No 3 Equal Columns) */}
          <div className="min-w-0 space-y-3.5 sm:space-y-4 lg:col-span-7">
            {TICKET_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                data-reveal
                className={`glass p-4 transition-colors duration-200 sm:p-6 ${
                  pkg.recommended
                    ? "glass-strong !border-neon/60"
                    : "hover:!border-border-dark"
                }`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center sm:gap-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-sans text-lg font-bold text-mint sm:text-xl">
                        {pkg.name}
                      </h3>
                      <span className="rounded-[2px] border border-navy-4 bg-navy-2 px-2 py-0.5 font-mono text-xs text-mint-soft tabular-nums">
                        {pkg.seats} Orang
                      </span>
                      {pkg.savings > 0 && (
                        <span className="rounded-[2px] border border-neon bg-neon-tint px-2 py-0.5 font-mono text-xs text-neon-soft tabular-nums">
                          Hemat {formatRupiah(pkg.savings)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted sm:mt-2 sm:text-sm">
                      {pkg.tagline}
                    </p>
                  </div>

                  <div className="flex flex-col items-stretch gap-3 border-t border-navy-3 pt-3.5 sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="flex items-baseline justify-between gap-2 sm:block sm:text-right">
                      <div className="font-mono text-xl font-semibold text-mint tabular-nums sm:text-2xl lg:text-3xl">
                        {formatRupiah(pkg.price)}
                      </div>
                      <div className="font-mono text-xs text-muted tabular-nums">
                        {formatRupiah(pkg.pricePerPerson)} / peserta
                      </div>
                    </div>

                    <Link
                      href={`/register?paket=${pkg.id}`}
                      className={
                        pkg.recommended
                          ? "btn-primary w-full px-5 py-2 text-xs uppercase tracking-[0.06em] sm:w-auto"
                          : "btn-ghost-dark w-full px-5 py-2 text-xs uppercase tracking-[0.06em] sm:w-auto"
                      }
                    >
                      Pilih {pkg.name.split(" ")[0]}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
