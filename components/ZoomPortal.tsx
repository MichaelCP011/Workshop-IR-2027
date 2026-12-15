"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Maximize2,
  MessageSquare,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import {
  EVENT_INFO,
  ZOOM_BACKGROUNDS,
  ZOOM_ROOM,
  buildWhatsappUrl,
  type ZoomBackgroundItem,
} from "@/lib/constants";

export function ZoomPortal() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<ZoomBackgroundItem | null>(null);

  const hasJoinLink = ZOOM_ROOM.joinUrl.trim().length > 0;
  const hasMeetingId = ZOOM_ROOM.meetingId.trim().length > 0;
  const hasPasscode = ZOOM_ROOM.passcode.trim().length > 0;
  const isSingleBackground = ZOOM_BACKGROUNDS.length === 1;

  useEffect(() => {
    if (!previewItem) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreviewItem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewItem]);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(
        () => setCopiedKey((curr) => (curr === key ? null : curr)),
        2200
      );
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <>
      {/* Satu kanvas latar menyatu tanpa garis potongan keras antar bagian */}
      <section className="relative overflow-hidden border-b border-navy-3 bg-void text-mint">
        {/* Atmosfer latar belakang menyambung penuh dari atas sampai bawah */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_38%_at_18%_0%,rgba(31,164,177,0.22),transparent_70%),radial-gradient(ellipse_55%_45%_at_85%_75%,rgba(31,164,177,0.14),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          data-parallax="-8"
          className="curtain absolute inset-y-0 left-0 w-[min(14vw,200px)] opacity-30"
        />
        <div
          aria-hidden="true"
          className="fluted absolute inset-y-0 right-0 hidden w-[36%] opacity-45 md:block"
        />

        <div className="relative mx-auto max-w-[1280px] space-y-10 px-4 py-10 sm:space-y-12 sm:px-6 sm:py-14 lg:space-y-16 lg:py-16">
          {/* Bagian 1: Header Halaman */}
          <header data-reveal>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-0.5 w-8 bg-neon" />
              <span className="font-sans text-xs font-semibold tracking-[0.14em] text-neon-soft uppercase">
                Akses Peserta
              </span>
            </div>
            <h1 className="mt-3 font-sans text-[1.9rem] leading-[1.1] font-bold tracking-[-0.02em] text-mint sm:text-[2.65rem] lg:text-[3.25rem]">
              Ruang Zoom &amp; Virtual Background
            </h1>
            <p className="mt-2.5 max-w-[60ch] text-sm text-muted sm:text-base">
              Tautan Zoom Meetings dan virtual background resmi peserta{" "}
              {EVENT_INFO.name}.
            </p>
          </header>

          {/* Bagian 2: Tautan Zoom Meetings & Jadwal Peserta */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left: Main Zoom Link Card (7 cols) */}
            <div
              data-reveal
              className="glass glass-strong min-w-0 p-5 sm:p-7 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mint/10 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-navy-4 bg-navy-2 text-neon">
                    <Video className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-sans text-lg font-bold text-white sm:text-xl">
                      Tautan Zoom Meetings
                    </h2>
                    <p className="text-xs text-muted">
                      Ruang utama {EVENT_INFO.name}
                    </p>
                  </div>
                </div>

                {hasJoinLink ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-neon bg-neon-tint px-3 py-1 font-sans text-xs font-semibold text-neon-soft">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-neon"
                    />
                    <span>Tautan Aktif</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/50 bg-navy-2 px-3 py-1 font-sans text-xs font-semibold text-aqua">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tautan Menyusul</span>
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-mint-soft">
                {hasJoinLink
                  ? "Ruang Zoom telah dibuka. Gunakan format penamaan peserta dan pasang virtual background resmi sebelum bergabung."
                  : ZOOM_ROOM.note}
              </p>

              {/* Meeting ID & Passcode Grid */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 rounded-[14px] border border-navy-4 bg-navy-1/80 px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                      Meeting ID
                    </div>
                    <div
                      translate="no"
                      title={hasMeetingId ? ZOOM_ROOM.meetingId : undefined}
                      className="mt-0.5 truncate font-mono text-sm font-semibold text-white tabular-nums sm:text-base"
                    >
                      {hasMeetingId ? ZOOM_ROOM.meetingId : "Menyusul"}
                    </div>
                  </div>
                  {hasMeetingId && (
                    <button
                      type="button"
                      onClick={() => handleCopy("meetingId", ZOOM_ROOM.meetingId)}
                      aria-label="Salin Meeting ID"
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[10px] border border-navy-4 bg-navy-2 px-3 py-1.5 font-mono text-xs text-mint transition-colors duration-200 hover:border-neon"
                    >
                      {copiedKey === "meetingId" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-neon-soft" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 rounded-[14px] border border-navy-4 bg-navy-1/80 px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                      Passcode
                    </div>
                    <div
                      translate="no"
                      title={hasPasscode ? ZOOM_ROOM.passcode : undefined}
                      className="mt-0.5 truncate font-mono text-sm font-semibold text-white tabular-nums sm:text-base"
                    >
                      {hasPasscode ? ZOOM_ROOM.passcode : "Menyusul"}
                    </div>
                  </div>
                  {hasPasscode && (
                    <button
                      type="button"
                      onClick={() => handleCopy("passcode", ZOOM_ROOM.passcode)}
                      aria-label="Salin Passcode"
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[10px] border border-navy-4 bg-navy-2 px-3 py-1.5 font-mono text-xs text-mint transition-colors duration-200 hover:border-neon"
                    >
                      {copiedKey === "passcode" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-neon-soft" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Action Row */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                {hasJoinLink ? (
                  <>
                    <a
                      href={ZOOM_ROOM.joinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary w-full px-6 py-3 text-sm sm:w-auto"
                    >
                      <span>Gabung Zoom Meetings</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy("joinUrl", ZOOM_ROOM.joinUrl)}
                      className="btn-ghost-dark w-full px-5 py-3 text-sm sm:w-auto"
                    >
                      {copiedKey === "joinUrl" ? (
                        <>
                          <Check className="h-4 w-4 text-neon-soft" aria-hidden="true" />
                          <span>Tautan Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Salin Tautan Zoom</span>
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="btn-primary w-full px-6 py-3 text-sm sm:w-auto"
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>Tautan Zoom Segera Tersedia</span>
                  </button>
                )}
              </div>
              <span className="sr-only" aria-live="polite">
                {copiedKey ? "Informasi berhasil disalin ke papan klip." : ""}
              </span>
            </div>

            {/* Right: Schedule & Naming Convention Card (5 cols) */}
            <div data-reveal className="glass min-w-0 p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-center gap-2 font-sans text-sm font-bold text-white">
                <CalendarDays className="h-4 w-4 text-neon" aria-hidden="true" />
                <span>Jadwal &amp; Format Penamaan</span>
              </div>

              <dl className="mt-4 divide-y divide-mint/10 border-y border-mint/10 text-sm">
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-xs text-muted">Hari / Tanggal</dt>
                  <dd className="text-right font-semibold text-mint">
                    {ZOOM_ROOM.dateLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-xs text-muted">Open Gate</dt>
                  <dd className="font-mono text-xs font-semibold text-neon-soft tabular-nums">
                    {ZOOM_ROOM.openGate}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-xs text-muted">Waktu Acara</dt>
                  <dd className="font-mono text-xs font-semibold text-mint tabular-nums">
                    {ZOOM_ROOM.timeRange}
                  </dd>
                </div>
              </dl>

              <div className="mt-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-mint-soft">
                  <UserCheck className="h-3.5 w-3.5 text-neon" aria-hidden="true" />
                  <span>Format Nama Tampilan Zoom</span>
                </div>
                <ul className="mt-2.5 space-y-2">
                  {ZOOM_BACKGROUNDS.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-[10px] border border-navy-4 bg-navy-1/70 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-muted">{item.role}</span>
                      <span
                        translate="no"
                        className="truncate font-mono text-mint"
                      >
                        {item.namingFormat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-mint/10 pt-3.5 text-xs text-muted">
                <div className="flex items-center gap-1.5 font-semibold text-mint-soft">
                  <MessageSquare className="h-3.5 w-3.5 text-neon" aria-hidden="true" />
                  <span>Kendala masuk ruang Zoom?</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {EVENT_INFO.humas.contacts.map((contact) => (
                    <a
                      key={contact.id}
                      href={buildWhatsappUrl(
                        `Halo ${contact.name}, saya butuh bantuan akses Zoom ${EVENT_INFO.name}.`,
                        contact.whatsappNumber
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-navy-4 bg-navy-2 px-3 py-1 text-xs font-medium text-mint-soft transition-colors duration-200 hover:border-neon hover:text-white"
                    >
                      <span>WA {contact.name}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bagian 3: Virtual Background Zoom Peserta (terpisah rapi di atas latar yang sama) */}
          <div className="border-t border-mint/10 pt-10 sm:pt-12">
            <div
              data-reveal
              className="mb-6 flex flex-col justify-between gap-3 sm:mb-8 sm:flex-row sm:items-end"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-0.5 w-8 bg-neon" />
                  <span className="font-sans text-xs font-semibold tracking-[0.14em] text-neon-soft uppercase">
                    Aset Resmi Zoom
                  </span>
                </div>
                <h2 className="mt-3 font-sans text-[1.65rem] leading-[1.12] font-bold tracking-[-0.02em] text-white sm:text-[2.2rem] lg:text-[2.5rem]">
                  Virtual Background Peserta
                </h2>
                <p className="mt-2 max-w-[58ch] text-sm text-muted sm:text-base">
                  Unduh virtual background resmi berformat PNG untuk digunakan
                  selama sesi workshop dan dokumentasi berlangsung.
                </p>
              </div>
              <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-navy-4 bg-navy-2/80 px-3.5 py-1.5 font-mono text-xs text-mint-soft">
                <ImageIcon className="h-3.5 w-3.5 text-neon" aria-hidden="true" />
                <span>Format PNG, 1920×1080 (16:9)</span>
              </div>
            </div>

            {isSingleBackground ? (
              /* Layout penuh 12 kolom seimbang saat hanya ada 1 background (Peserta) */
              ZOOM_BACKGROUNDS.map((bg) => (
                <article
                  key={bg.id}
                  data-reveal
                  className="glass glass-strong grid grid-cols-1 items-center gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:gap-8"
                >
                  {/* Preview 16:9 Besar (7 cols) */}
                  <div className="min-w-0 lg:col-span-7">
                    <div className="relative overflow-hidden rounded-[14px] border border-navy-4 bg-navy-1">
                      <img
                        src={bg.imagePath}
                        alt={`Pratinjau ${bg.title} Workshop Lab IR 2027`}
                        width={1920}
                        height={1080}
                        loading="lazy"
                        className="aspect-video w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setPreviewItem(bg)}
                        aria-label={`Lihat pratinjau penuh ${bg.title}`}
                        className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-[10px] border border-mint/25 bg-void/85 px-3 py-1.5 text-xs font-semibold text-mint backdrop-blur-sm transition-colors duration-200 hover:border-neon hover:text-white"
                      >
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pratinjau Penuh</span>
                      </button>
                    </div>
                  </div>

                  {/* Detail & Tombol Download PNG (5 cols) */}
                  <div className="flex min-w-0 flex-col justify-between lg:col-span-5">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="inline-block rounded-full border border-neon/60 bg-neon-tint px-3 py-0.5 text-xs font-semibold text-neon-soft">
                          {bg.role}
                        </span>
                        <span className="font-mono text-xs text-muted">
                          {bg.downloadFileName}
                        </span>
                      </div>

                      <h3 className="mt-4 font-sans text-xl font-bold text-white sm:text-2xl">
                        {bg.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-mint-soft">
                        {bg.description}
                      </p>

                      <div className="mt-4 rounded-[12px] border border-navy-4 bg-navy-1/70 px-3.5 py-3 text-xs leading-relaxed text-muted">
                        Cara pasang di Zoom: buka{" "}
                        <span className="font-semibold text-mint">
                          Settings → Background &amp; Effects → Add Image
                        </span>
                        , lalu pilih file PNG yang sudah diunduh.
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                      <a
                        href={bg.imagePath}
                        download={bg.downloadFileName}
                        className="btn-primary w-full px-6 py-3 text-xs uppercase tracking-[0.06em] sm:flex-1"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download PNG</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setPreviewItem(bg)}
                        className="btn-ghost-dark w-full px-4 py-3 text-xs uppercase tracking-[0.06em] sm:w-auto"
                      >
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                        <span>Pratinjau</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              /* Multi-column grid otomatis bila suatu saat ada lebih dari 1 role */
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
                {ZOOM_BACKGROUNDS.map((bg) => (
                  <article
                    key={bg.id}
                    data-reveal
                    className="glass flex min-w-0 flex-col justify-between p-4 transition-colors duration-200 hover:!border-border-dark sm:p-5"
                  >
                    <div>
                      <div className="relative overflow-hidden rounded-[14px] border border-navy-4 bg-navy-1">
                        <img
                          src={bg.imagePath}
                          alt={`Pratinjau ${bg.title} Workshop Lab IR 2027`}
                          width={1920}
                          height={1080}
                          loading="lazy"
                          className="aspect-video w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setPreviewItem(bg)}
                          aria-label={`Lihat pratinjau penuh ${bg.title}`}
                          className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-[10px] border border-mint/25 bg-void/85 px-2.5 py-1.5 text-[11px] font-semibold text-mint backdrop-blur-sm transition-colors duration-200 hover:border-neon hover:text-white"
                        >
                          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pratinjau</span>
                        </button>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className="inline-block rounded-full border border-neon/60 bg-neon-tint px-3 py-0.5 text-xs font-semibold text-neon-soft">
                          {bg.role}
                        </span>
                        <span className="font-mono text-[11px] text-muted">PNG</span>
                      </div>

                      <h3 className="mt-3 font-sans text-lg font-bold text-white">
                        {bg.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
                        {bg.description}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-mint/10 pt-4">
                      <a
                        href={bg.imagePath}
                        download={bg.downloadFileName}
                        className="btn-primary w-full px-4 py-2.5 text-xs uppercase tracking-[0.06em]"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download PNG</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Accessible Fullscreen Lightbox Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="zoom-bg-modal-title"
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-void/90 p-4 backdrop-blur-md overscroll-contain sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass glass-strong w-full max-w-[960px] overflow-hidden p-4 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3 border-b border-mint/10 pb-3.5">
              <div className="min-w-0">
                <h3
                  id="zoom-bg-modal-title"
                  className="truncate font-sans text-base font-bold text-white sm:text-lg"
                >
                  {previewItem.title}
                </h3>
                <p className="font-mono text-xs text-muted">
                  {previewItem.downloadFileName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Tutup pratinjau"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-navy-4 bg-navy-2 text-mint transition-colors duration-200 hover:border-neon hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-[14px] border border-navy-4 bg-navy-1">
              <img
                src={previewItem.imagePath}
                alt={`Pratinjau ukuran penuh ${previewItem.title}`}
                width={1920}
                height={1080}
                className="aspect-video w-full object-contain"
              />
            </div>

            <div className="mt-4 flex flex-col justify-end gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="btn-ghost-dark w-full px-5 py-2.5 text-xs uppercase tracking-[0.06em] sm:w-auto"
              >
                Tutup
              </button>
              <a
                href={previewItem.imagePath}
                download={previewItem.downloadFileName}
                className="btn-primary w-full px-6 py-2.5 text-xs uppercase tracking-[0.06em] sm:w-auto"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PNG</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
