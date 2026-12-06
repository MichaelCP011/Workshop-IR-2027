"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Building2,
  Check,
  Copy,
  Download,
  QrCode,
  RefreshCw,
  Trash2,
  Upload,
  Wallet,
} from "lucide-react";
import {
  BANK_ACCOUNTS,
  EWALLET_ACCOUNTS,
  type PaymentMethodId,
  type TicketPackage,
} from "@/lib/constants";
import { formatBytes, formatRupiah } from "@/lib/format";
import {
  compressPaymentProof,
  type CompressedImageResult,
} from "@/lib/imageCompress";

interface PaymentUploadProps {
  selectedPackage: TicketPackage;
  paymentMethod: PaymentMethodId;
  onPaymentMethodChange: (method: PaymentMethodId) => void;
  proof: CompressedImageResult | null;
  onProofChange: (proof: CompressedImageResult | null) => void;
  proofError?: string;
}

const PAYMENT_TABS: {
  id: PaymentMethodId;
  label: string;
  icon: typeof Building2;
}[] = [
  { id: "bank", label: "Transfer Bank", icon: Building2 },
  { id: "ewallet", label: "E-Wallet", icon: Wallet },
  { id: "qris", label: "QRIS", icon: QrCode },
];

export function PaymentUpload({
  selectedPackage,
  paymentMethod,
  onPaymentMethodChange,
  proof,
  onProofChange,
  proofError,
}: PaymentUploadProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, ""));
      setCopiedId(id);
      window.setTimeout(
        () => setCopiedId((curr) => (curr === id ? null : curr)),
        2400
      );
    } catch {
      setCopiedId(null);
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setLocalError(null);
    setCompressing(true);
    try {
      const result = await compressPaymentProof(file);
      onProofChange(result);
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : "File gambar tidak valid. Pilih format JPG atau PNG."
      );
    } finally {
      setCompressing(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = (idx + 1) % PAYMENT_TABS.length;
      onPaymentMethodChange(PAYMENT_TABS[next].id);
      tabRefs.current[next]?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const prev = (idx - 1 + PAYMENT_TABS.length) % PAYMENT_TABS.length;
      onPaymentMethodChange(PAYMENT_TABS[prev].id);
      tabRefs.current[prev]?.focus();
    }
  };

  const displayedError = localError || proofError;

  return (
    <div className="space-y-6">
      {/* Total Tagihan */}
      <div className="flex flex-col justify-between gap-2 border border-navy-4 border-l-[3px] border-l-neon bg-neon-tint p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0">
          <div className="text-xs text-muted">Total Tagihan</div>
          <div className="mt-0.5 font-sans text-base font-bold text-mint sm:text-lg">
            {selectedPackage.label}
          </div>
        </div>
        <div className="font-mono text-2xl font-semibold text-neon-soft tabular-nums sm:text-3xl">
          {formatRupiah(selectedPackage.price)}
        </div>
      </div>

      {/* Payment Tabs */}
      <div>
        <div className="mb-2.5 text-sm font-semibold text-mint">
          Metode Pembayaran
        </div>
        <div
          role="tablist"
          aria-label="Metode pembayaran"
          className="grid grid-cols-3 gap-1.5 sm:gap-2"
        >
          {PAYMENT_TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const active = paymentMethod === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`pay-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls="pay-method-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => onPaymentMethodChange(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-[2px] border px-2 py-2 text-center font-sans text-[11px] font-bold transition-colors duration-200 sm:min-h-[44px] sm:flex-row sm:gap-2 sm:px-3 sm:py-2.5 sm:text-sm ${
                  active
                    ? "border-neon bg-neon-tint text-neon-soft"
                    : "border-navy-3 bg-navy-1 text-mint-soft hover:border-muted-dim hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="leading-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          id="pay-method-panel"
          role="tabpanel"
          aria-labelledby={`pay-tab-${paymentMethod}`}
          className="mt-3 border border-navy-3 bg-navy-1 p-4 sm:p-5"
        >
          {paymentMethod === "bank" && (
            <div className="space-y-3">
              {BANK_ACCOUNTS.map((acc) => {
                const isCopied = copiedId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="flex flex-col justify-between gap-3 border border-navy-3 bg-navy-2 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="font-sans text-sm font-bold text-mint">
                        {acc.bankName}
                      </div>
                      <div className="mt-0.5 font-mono text-lg font-semibold text-neon-soft tabular-nums">
                        {acc.accountNumber}
                      </div>
                      <div className="text-xs text-muted">
                        a.n. {acc.accountHolder}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(acc.id, acc.accountNumber)}
                      className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-border-dark bg-navy-1 px-3.5 py-2 font-mono text-xs text-mint transition-colors duration-200 hover:border-neon"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-neon-soft" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin Nomor</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {paymentMethod === "ewallet" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {EWALLET_ACCOUNTS.map((wallet) => {
                const isCopied = copiedId === wallet.id;
                return (
                  <div
                    key={wallet.id}
                    className="flex items-center justify-between gap-3 border border-navy-3 bg-navy-2 p-4"
                  >
                    <div className="min-w-0">
                      <div className="font-sans text-sm font-bold text-mint">
                        {wallet.provider}
                      </div>
                      <div className="mt-0.5 font-mono text-base font-semibold text-neon-soft tabular-nums">
                        {wallet.number}
                      </div>
                      <div className="text-xs text-muted">
                        a.n. {wallet.accountHolder}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(wallet.id, wallet.number)}
                      aria-label={`Salin nomor ${wallet.provider}`}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[2px] border border-border-dark bg-navy-1 px-3 py-1.5 font-mono text-xs text-mint transition-colors duration-200 hover:border-neon"
                    >
                      {isCopied ? (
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
                  </div>
                );
              })}
            </div>
          )}

          {paymentMethod === "qris" && (
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <div className="mx-auto max-w-[240px] border border-navy-4 bg-mint p-2.5">
                  <img
                    src="/images/qris-placeholder.svg"
                    alt="Kode QRIS Pembayaran Workshop Lab IR 2027"
                    width={240}
                    height={286}
                    className="h-auto w-full"
                  />
                </div>
              </div>
              <div className="space-y-3 sm:col-span-7">
                <h4 className="font-sans text-base font-bold text-mint">
                  QRIS Lab IR ITPLN
                </h4>
                <p className="text-sm leading-relaxed text-muted">
                  Pindai kode QRIS dengan nominal{" "}
                  <strong className="font-mono text-mint tabular-nums">
                    {formatRupiah(selectedPackage.price)}
                  </strong>
                  .
                </p>
                <a
                  href="/images/qris-placeholder.svg"
                  download="QRIS-Workshop-Lab-IR-2027.svg"
                  className="btn-primary px-4 py-2 text-xs uppercase tracking-[0.06em]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download QRIS</span>
                </a>
              </div>
            </div>
          )}

          <span className="sr-only" aria-live="polite">
            {copiedId ? "Nomor pembayaran tersalin." : ""}
          </span>
        </div>
      </div>

      {/* Upload Bukti Pembayaran */}
      <div>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <label
            htmlFor="payment-proof-input"
            className="text-sm font-semibold text-mint"
          >
            Unggah Bukti Pembayaran (JPG / PNG)
          </label>
          <span className="font-mono text-xs text-muted">
            Kompresi otomatis &lt; 300&nbsp;KB
          </span>
        </div>

        <input
          ref={fileInputRef}
          id="payment-proof-input"
          name="payment_proof"
          type="file"
          accept="image/jpeg,image/png,.jpg,.jpeg,.png"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
          className="sr-only"
        />

        {!proof ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border border-dashed p-7 text-center transition-colors duration-200 ${
              isDragging
                ? "border-neon bg-neon-tint"
                : displayedError
                ? "border-alert bg-alert-tint"
                : "border-border-dark bg-navy-1 hover:border-neon"
            }`}
          >
            <Upload
              className="mx-auto h-6 w-6 text-neon"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-mint">
              {compressing
                ? "Mengompresi gambar…"
                : "Tarik & lepas bukti pembayaran di sini"}
            </p>
            <p className="mt-1 text-xs text-muted">
              Format JPG, JPEG, atau PNG.
            </p>
            <div className="mt-4">
              <button
                id="payment-proof-trigger"
                type="button"
                disabled={compressing}
                onClick={() => fileInputRef.current?.click()}
                className="btn-ghost-dark px-4 py-2 text-xs uppercase tracking-[0.06em]"
              >
                {compressing ? "Memproses…" : "Pilih File"}
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-navy-4 bg-navy-1 p-4">
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <div className="overflow-hidden border border-navy-3 bg-navy-1">
                  <img
                    src={proof.dataUrl}
                    alt="Pratinjau bukti pembayaran"
                    width={proof.width}
                    height={proof.height}
                    className="max-h-56 w-full object-contain"
                  />
                </div>
              </div>
              <div className="space-y-3 sm:col-span-7">
                <div className="inline-flex items-center gap-1.5 rounded-[2px] border border-neon bg-neon-tint px-2.5 py-1 font-mono text-xs text-neon-soft">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Siap Dikirim</span>
                </div>
                <div className="break-words font-mono text-sm text-mint">
                  {proof.fileName}
                </div>
                <dl className="grid grid-cols-2 gap-2 border-t border-navy-3 pt-3 font-mono text-xs">
                  <div>
                    <dt className="text-muted-dim">Ukuran Asli</dt>
                    <dd className="mt-0.5 text-mint-soft tabular-nums">
                      {formatBytes(proof.originalBytes)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-dim">Terkompresi</dt>
                    <dd className="mt-0.5 text-neon-soft tabular-nums">
                      {formatBytes(proof.compressedBytes)}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-ghost-dark px-3.5 py-2 text-xs"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ganti</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onProofChange(null)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-alert/40 bg-alert-tint px-3.5 py-2 text-xs font-semibold text-alert-soft transition-colors duration-200 hover:border-alert"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {displayedError && (
          <div
            role="alert"
            className="mt-2.5 flex items-start gap-2 border-l-2 border-alert bg-alert-tint px-3.5 py-2.5 text-xs text-alert-soft"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-alert"
              aria-hidden="true"
            />
            <span>{displayedError}</span>
          </div>
        )}
      </div>
    </div>
  );
}
