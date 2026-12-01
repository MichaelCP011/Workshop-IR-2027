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
      <div className="flex flex-col justify-between gap-2 border border-[#3a3a3a] border-l-[3px] border-l-[#76b900] bg-[#141812] p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0">
          <div className="text-xs text-[#a7a7a7]">Total Tagihan</div>
          <div className="mt-0.5 font-display text-base font-bold text-[#f4f4f1] sm:text-lg">
            {selectedPackage.label}
          </div>
        </div>
        <div className="font-mono text-2xl font-semibold text-[#bff230] tabular-nums sm:text-3xl">
          {formatRupiah(selectedPackage.price)}
        </div>
      </div>

      {/* Payment Tabs */}
      <div>
        <div className="mb-2.5 text-sm font-semibold text-[#f4f4f1]">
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
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-[2px] border px-2 py-2 text-center font-display text-[11px] font-bold transition-colors duration-200 sm:min-h-[44px] sm:flex-row sm:gap-2 sm:px-3 sm:py-2.5 sm:text-sm ${
                  active
                    ? "border-[#76b900] bg-[#162200] text-[#bff230]"
                    : "border-[#343434] bg-[#141414] text-[#c7c7c2] hover:border-[#6e6e6e] hover:text-white"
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
          className="mt-3 border border-[#2f2f2f] bg-[#111111] p-4 sm:p-5"
        >
          {paymentMethod === "bank" && (
            <div className="space-y-3">
              {BANK_ACCOUNTS.map((acc) => {
                const isCopied = copiedId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="flex flex-col justify-between gap-3 border border-[#2a2a2a] bg-[#171717] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-[#f4f4f1]">
                        {acc.bankName}
                      </div>
                      <div className="mt-0.5 font-mono text-lg font-semibold text-[#bff230] tabular-nums">
                        {acc.accountNumber}
                      </div>
                      <div className="text-xs text-[#a7a7a7]">
                        a.n. {acc.accountHolder}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(acc.id, acc.accountNumber)}
                      className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-[#4a4a4a] bg-[#0e0e0e] px-3.5 py-2 font-mono text-xs text-[#f4f4f1] transition-colors duration-200 hover:border-[#76b900]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#bff230]" aria-hidden="true" />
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
                    className="flex items-center justify-between gap-3 border border-[#2a2a2a] bg-[#171717] p-4"
                  >
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-[#f4f4f1]">
                        {wallet.provider}
                      </div>
                      <div className="mt-0.5 font-mono text-base font-semibold text-[#bff230] tabular-nums">
                        {wallet.number}
                      </div>
                      <div className="text-xs text-[#a7a7a7]">
                        a.n. {wallet.accountHolder}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(wallet.id, wallet.number)}
                      aria-label={`Salin nomor ${wallet.provider}`}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[2px] border border-[#4a4a4a] bg-[#0e0e0e] px-3 py-1.5 font-mono text-xs text-[#f4f4f1] transition-colors duration-200 hover:border-[#76b900]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#bff230]" aria-hidden="true" />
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
                <div className="mx-auto max-w-[240px] border border-[#383838] bg-[#f4f4f1] p-2.5">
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
                <h4 className="font-display text-base font-bold text-[#f4f4f1]">
                  QRIS Lab IR ITPLN
                </h4>
                <p className="text-sm leading-relaxed text-[#a7a7a7]">
                  Pindai kode QRIS dengan nominal{" "}
                  <strong className="font-mono text-[#f4f4f1] tabular-nums">
                    {formatRupiah(selectedPackage.price)}
                  </strong>
                  .
                </p>
                <a
                  href="/images/qris-placeholder.svg"
                  download="QRIS-Workshop-Lab-IR-2027.svg"
                  className="btn-nvidia-dark px-4 py-2 text-xs uppercase tracking-[0.06em]"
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
            className="text-sm font-semibold text-[#f4f4f1]"
          >
            Unggah Bukti Pembayaran (JPG / PNG)
          </label>
          <span className="font-mono text-xs text-[#a7a7a7]">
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
                ? "border-[#76b900] bg-[#142000]"
                : displayedError
                ? "border-[#df6500] bg-[#1e120a]"
                : "border-[#4b4b4b] bg-[#111111] hover:border-[#76b900]"
            }`}
          >
            <Upload
              className="mx-auto h-6 w-6 text-[#76b900]"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[#f4f4f1]">
              {compressing
                ? "Mengompresi gambar…"
                : "Tarik & lepas bukti pembayaran di sini"}
            </p>
            <p className="mt-1 text-xs text-[#a7a7a7]">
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
          <div className="border border-[#383838] bg-[#111111] p-4">
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <div className="overflow-hidden border border-[#2c2c2c] bg-[#090909]">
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
                <div className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#76b900] bg-[#142000] px-2.5 py-1 font-mono text-xs text-[#bff230]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Siap Dikirim</span>
                </div>
                <div className="break-words font-mono text-sm text-[#f4f4f1]">
                  {proof.fileName}
                </div>
                <dl className="grid grid-cols-2 gap-2 border-t border-[#262626] pt-3 font-mono text-xs">
                  <div>
                    <dt className="text-[#8f8f8f]">Ukuran Asli</dt>
                    <dd className="mt-0.5 text-[#d4d4ce] tabular-nums">
                      {formatBytes(proof.originalBytes)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8f8f8f]">Terkompresi</dt>
                    <dd className="mt-0.5 text-[#bff230] tabular-nums">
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
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-[#5a2a14] bg-[#1e100a] px-3.5 py-2 text-xs font-semibold text-[#ff9b66] transition-colors duration-200 hover:border-[#df6500]"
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
            className="mt-2.5 flex items-start gap-2 border-l-2 border-[#df6500] bg-[#1e1109] px-3.5 py-2.5 text-xs text-[#ffb078]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#df6500]"
              aria-hidden="true"
            />
            <span>{displayedError}</span>
          </div>
        )}
      </div>
    </div>
  );
}
