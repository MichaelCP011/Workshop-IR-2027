"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  Users,
} from "lucide-react";
import {
  ASLAB_ROSTER,
  EVENT_INFO,
  MATAKULIAH_REFERRALS,
  PRODI_OPTIONS,
  REFERRAL_CATEGORIES,
  TICKET_PACKAGES,
  calculatePackagePricing,
  getPackageById,
  type PackageId,
  type PaymentMethodId,
  type ReferralCategoryId,
} from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import {
  downloadRegistrationReceiptPdf,
  type RegistrationReceipt,
} from "@/lib/generateReceiptPdf";
import type { CompressedImageResult } from "@/lib/imageCompress";
import { PaymentUpload } from "./PaymentUpload";
import { Select } from "./Select";

export interface ParticipantDraft {
  nama: string;
  prodi: string;
  instansiLain: string;
  nim: string;
  email: string;
  whatsapp: string;
}

const RECEIPT_STORAGE_KEY = "wsir27_last_receipt";

function createEmptyParticipant(): ParticipantDraft {
  return {
    nama: "",
    prodi: PRODI_OPTIONS[0].value,
    instansiLain: "",
    nim: "",
    email: "",
    whatsapp: "",
  };
}

function resizeParticipants(
  current: ParticipantDraft[],
  targetCount: number
): ParticipantDraft[] {
  const next = current.slice(0, targetCount);
  while (next.length < targetCount) {
    next.push(createEmptyParticipant());
  }
  return next;
}

const STEPS = [
  { number: 1, title: "Pilih Paket" },
  { number: 2, title: "Data Peserta" },
  { number: 3, title: "Pembayaran" },
] as const;

export function RegistrationForm() {
  const searchParams = useSearchParams();
  const initialPkg = getPackageById(searchParams.get("paket"));

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [packageId, setPackageId] = useState<PackageId>(initialPkg.id);
  const [participants, setParticipants] = useState<ParticipantDraft[]>(() =>
    resizeParticipants([], initialPkg.seats)
  );

  // Cascading referral: Aslab IR 23 | Aslab IR 24 | Matakuliah | Media Sosial | Lainnya
  const [referralCategory, setReferralCategory] =
    useState<ReferralCategoryId>("aslab_23");
  const [selectedAslabCode, setSelectedAslabCode] = useState<string>("");
  const [selectedMatakuliahCode, setSelectedMatakuliahCode] = useState<string>("");
  const [otherReferralText, setOtherReferralText] = useState<string>("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("qris");
  const [proof, setProof] = useState<CompressedImageResult | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<RegistrationReceipt | null>(null);
  const [copiedRegId, setCopiedRegId] = useState(false);

  const selectedPackage = useMemo(
    () => getPackageById(packageId),
    [packageId]
  );

  useEffect(() => {
    const param = searchParams.get("paket");
    if (param === "single" || param === "bestie" || param === "sirkel") {
      const pkg = getPackageById(param);
      setPackageId(pkg.id);
      setParticipants((prev) => resizeParticipants(prev, pkg.seats));
    }
  }, [searchParams]);

  const isDirty = useMemo(() => {
    if (receipt) return false;
    return (
      participants.some(
        (p) =>
          p.nama.trim() !== "" ||
          p.email.trim() !== "" ||
          p.whatsapp.trim() !== ""
      ) || proof !== null
    );
  }, [participants, proof, receipt]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleSelectPackage = (nextId: PackageId) => {
    const pkg = getPackageById(nextId);
    setPackageId(pkg.id);
    setParticipants((prev) => resizeParticipants(prev, pkg.seats));
    setFieldErrors({});

    const url = new URL(window.location.href);
    url.searchParams.set("paket", pkg.id);
    window.history.replaceState({}, "", url.toString());
  };

  const handleCategoryChange = (next: ReferralCategoryId) => {
    setReferralCategory(next);
    setSelectedAslabCode("");
    setSelectedMatakuliahCode("");
    setOtherReferralText("");
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy.aslabCode;
      delete copy.matakuliahCode;
      return copy;
    });
  };

  const updateParticipant = (
    index: number,
    field: keyof ParticipantDraft,
    value: string
  ) => {
    setParticipants((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
    const errorKey = `p_${index}_${field}`;
    if (fieldErrors[errorKey]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[errorKey];
        return copy;
      });
    }
  };

  const isAslabCategory =
    referralCategory === "aslab_23" || referralCategory === "aslab_24";
  const isMatakuliahCategory = referralCategory === "matakuliah";

  const activeAslabList = isAslabCategory ? ASLAB_ROSTER[referralCategory] : [];

  const activeReferralCode = isMatakuliahCategory
    ? selectedMatakuliahCode
    : isAslabCategory
    ? selectedAslabCode
    : "";

  const selectedPricing = useMemo(
    () => calculatePackagePricing(selectedPackage, activeReferralCode),
    [selectedPackage, activeReferralCode]
  );

  const resolvedReferral = useMemo(() => {
    if (isAslabCategory) {
      const found = activeAslabList.find((a) => a.code === selectedAslabCode);
      const groupLabel =
        referralCategory === "aslab_23" ? "Aslab IR 23" : "Aslab IR 24";
      return found
        ? `${groupLabel} — ${found.code}`
        : groupLabel;
    }
    if (isMatakuliahCategory) {
      const found = MATAKULIAH_REFERRALS.find(
        (m) => m.code === selectedMatakuliahCode
      );
      return found ? `Matakuliah — ${found.label}` : "Matakuliah";
    }
    if (referralCategory === "medsos") return "Media Sosial";
    return otherReferralText.trim() || "Lainnya";
  }, [
    isAslabCategory,
    isMatakuliahCategory,
    activeAslabList,
    selectedAslabCode,
    selectedMatakuliahCode,
    referralCategory,
    otherReferralText,
  ]);

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^(?:\+?62|0)8[0-9]{7,12}$/;

    participants.forEach((p, idx) => {
      const prodiMeta = PRODI_OPTIONS.find((opt) => opt.value === p.prodi);
      if (p.nama.trim().length < 3) {
        errors[`p_${idx}_nama`] = "Isi nama lengkap minimal 3 karakter.";
      }
      if (prodiMeta?.isItpln && p.nim.trim().length < 5) {
        errors[`p_${idx}_nim`] = "NIM wajib diisi bagi mahasiswa ITPLN.";
      }
      if (!prodiMeta?.isItpln && p.instansiLain.trim().length < 2) {
        errors[`p_${idx}_instansiLain`] = "Isi asal instansi atau kampus.";
      }
      if (!emailRegex.test(p.email.trim())) {
        errors[`p_${idx}_email`] = "Masukkan alamat email yang valid.";
      }
      const cleanWa = p.whatsapp.replace(/[\s-]/g, "");
      if (!phoneRegex.test(cleanWa)) {
        errors[`p_${idx}_whatsapp`] = "Masukkan nomor WhatsApp yang valid.";
      }
    });

    if (isAslabCategory && !selectedAslabCode) {
      errors["aslabCode"] = "Pilih kode referral Aslab terkait.";
    }

    if (isMatakuliahCategory && !selectedMatakuliahCode) {
      errors["matakuliahCode"] = "Pilih kode referral matakuliah terkait.";
    }

    setFieldErrors(errors);

    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      const el = document.getElementById(`field-${firstKey}`);
      el?.focus();
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  };

  const handleContinueFromStep2 = () => {
    if (validateStep2()) {
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    if (!validateStep2()) {
      setStep(2);
      return;
    }

    if (!proof) {
      setFieldErrors((prev) => ({
        ...prev,
        proof: "Unggah bukti pembayaran sebelum mengirim pendaftaran.",
      }));
      const trigger = document.getElementById("payment-proof-trigger");
      trigger?.focus();
      trigger?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId,
          paymentMethod,
          referralCategory,
          referralCode: activeReferralCode,
          referralAslab: resolvedReferral,
          participants: participants.map((p) => ({
            nama: p.nama.trim(),
            prodi: p.prodi,
            instansiLain: p.instansiLain.trim(),
            nim: p.nim.trim(),
            email: p.email.trim(),
            whatsapp: p.whatsapp.replace(/[\s-]/g, ""),
          })),
          proof: {
            base64: proof.base64,
            mimeType: proof.mimeType,
            fileName: proof.fileName,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(
          data.error || "Gagal menyimpan pendaftaran. Coba kirim ulang."
        );
      }

      const savedReceipt: RegistrationReceipt = data.receipt;
      setReceipt(savedReceipt);
      try {
        sessionStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(savedReceipt));
      } catch {
        // Ignore storage quota errors
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat mengirim data. Silakan coba kembali."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRegId = async (regId: string) => {
    try {
      await navigator.clipboard.writeText(regId);
      setCopiedRegId(true);
      window.setTimeout(() => setCopiedRegId(false), 2400);
    } catch {
      setCopiedRegId(false);
    }
  };

  // Confirmation View: Per-Row Participant List + Download PDF Receipt CTA
  if (receipt) {
    return (
      <div className="mx-auto max-w-[820px]">
        <div className="border border-navy-4 border-t-2 border-t-neon bg-navy-1 p-4 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-navy-3 pb-5 sm:pb-6">
            <div className="flex min-w-0 items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-neon-soft sm:h-7 sm:w-7"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h2 className="font-sans text-xl font-bold text-mint sm:text-2xl">
                  Pendaftaran Berhasil
                </h2>
                <p className="mt-1 text-xs text-muted sm:text-sm">
                  Unduh nota bukti pendaftaran di bawah ini sebagai arsip resmi.
                </p>
              </div>
            </div>
            <span className="rounded-[2px] border border-teal bg-navy-1 px-3 py-1 font-sans text-xs font-medium text-mint">
              Status: {receipt.status}
            </span>
          </div>

          {receipt.mode === "demo" && receipt.message && (
            <div className="mt-5 border-l-2 border-teal bg-navy-1 px-4 py-3 text-xs leading-relaxed text-mint-soft">
              <strong className="font-semibold text-mint">
                Mode Pratinjau:
              </strong>{" "}
              {receipt.message}
            </div>
          )}

          {/* Unique Registration ID Box */}
          <div className="mt-6 flex flex-col justify-between gap-4 border border-navy-4 bg-neon-tint p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="min-w-0">
              <div className="text-xs text-muted">ID Pendaftaran</div>
              <div
                translate="no"
                className="mt-1 break-all font-sans text-2xl font-semibold tracking-tight text-neon-soft tabular-nums sm:text-3xl"
              >
                {receipt.regId}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopyRegId(receipt.regId)}
              className="btn-ghost-dark w-full px-4 py-2 text-xs uppercase tracking-[0.06em] sm:w-auto"
            >
              {copiedRegId ? (
                <>
                  <Check className="h-4 w-4 text-neon-soft" aria-hidden="true" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Salin ID</span>
                </>
              )}
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            {copiedRegId ? `ID Pendaftaran ${receipt.regId} tersalin.` : ""}
          </span>

          {/* Transaction Metadata */}
          <dl className="mt-6 divide-y divide-navy-2 border-y border-navy-2 text-sm">
            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3">
              <dt className="text-muted">Paket &amp; Total</dt>
              <dd className="font-semibold text-mint sm:col-span-2">
                {receipt.paketLabel} —{" "}
                {receipt.hargaNormal && receipt.hargaNormal > receipt.totalBayar && (
                  <span className="mr-1.5 font-sans text-xs font-normal text-muted line-through tabular-nums">
                    {formatRupiah(receipt.hargaNormal)}
                  </span>
                )}
                <span className="font-sans text-neon-soft tabular-nums">
                  {formatRupiah(receipt.totalBayar)}
                </span>{" "}
                ({receipt.metodeBayar})
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3">
              <dt className="text-muted">Peserta 1</dt>
              <dd className="text-mint sm:col-span-2">
                <div className="font-semibold">{receipt.picNama}</div>
                <div className="mt-0.5 text-xs text-mint-soft">
                  {receipt.picEmail} (
                  <span className="font-sans tabular-nums">{receipt.picWa}</span>)
                </div>
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3">
              <dt className="text-muted">Sumber / Referral</dt>
              <dd className="text-mint-soft sm:col-span-2">
                {receipt.referralAslab}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3">
              <dt className="text-muted">Waktu Tercatat</dt>
              <dd className="font-sans text-xs text-mint-soft tabular-nums sm:col-span-2">
                {receipt.timestamp}
              </dd>
            </div>
          </dl>

          {/* Daftar Peserta — Structured Row per Participant */}
          <div className="mt-6">
            <h3 className="font-sans text-sm font-bold text-mint">
              Daftar Peserta ({receipt.participants.length} Orang)
            </h3>
            <ol className="mt-2.5 divide-y divide-navy-3 border border-navy-3 bg-navy-2">
              {receipt.participants.map((p, index) => {
                const prodiMeta = PRODI_OPTIONS.find(
                  (opt) => opt.value === p.prodi
                );
                const prodiLabel = prodiMeta?.isItpln
                  ? p.prodi
                  : p.instansiLain || "Umum";
                return (
                  <li
                    key={`${p.email}-${index}`}
                    className="grid grid-cols-1 gap-1 px-4 py-3 text-sm sm:grid-cols-12 sm:items-center sm:gap-3"
                  >
                    <div className="flex items-baseline gap-2.5 sm:col-span-5">
                      <span className="font-sans text-xs text-neon-soft tabular-nums">
                        {index + 1}.
                      </span>
                      <span className="font-semibold text-mint">
                        {p.nama}
                      </span>
                    </div>
                    <div className="text-xs text-mint-soft sm:col-span-4">
                      {prodiLabel}
                      {p.nim ? (
                        <span className="font-sans text-muted">
                          {" "}
                          — {p.nim}
                        </span>
                      ) : null}
                    </div>
                    <div className="truncate font-sans text-xs text-muted sm:col-span-3 sm:text-right">
                      {p.email}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Primary Action: Download PDF Receipt */}
          <div className="mt-7">
            <button
              type="button"
              onClick={() => downloadRegistrationReceiptPdf(receipt)}
              className="btn-primary w-full px-6 py-3.5 text-sm sm:w-auto"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Bukti Pendaftaran (PDF)</span>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-navy-2 pt-5 text-xs text-muted">
            <Link
              href="/"
              className="underline underline-offset-4 hover:text-white"
            >
              Kembali ke Beranda
            </Link>
            <button
              type="button"
              onClick={() => {
                setReceipt(null);
                setProof(null);
                setParticipants(resizeParticipants([], selectedPackage.seats));
                setStep(1);
              }}
              className="underline underline-offset-4 hover:text-white"
            >
              Daftarkan Peserta Lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Main Form Column (8 cols) */}
      <div className="min-w-0 lg:col-span-8">
        {/* Sequential Step Bar */}
        <nav aria-label="Tahapan pendaftaran" className="mb-6 sm:mb-7">
          <ol className="grid grid-cols-3 gap-1.5 sm:gap-2">
            {STEPS.map((item) => {
              const isCurrent = step === item.number;
              const isDone = step > item.number;
              const canClick = item.number < step;
              return (
                <li key={item.number} className="min-w-0">
                  <button
                    type="button"
                    disabled={!canClick}
                    onClick={() => canClick && setStep(item.number)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`w-full border px-2 py-2.5 text-left transition-colors duration-200 sm:px-3 sm:py-3 ${
                      isCurrent
                        ? "border-neon bg-neon-tint text-mint"
                        : isDone
                        ? "border-neon-ink bg-navy-1 text-mint-soft hover:border-neon"
                        : "cursor-default border-navy-3 bg-navy-1 text-muted-dim"
                    }`}
                  >
                    <div className="flex items-center justify-between font-sans text-[10px] sm:text-xs">
                      <span
                        className={
                          isCurrent || isDone ? "text-neon-soft" : "text-muted-dim"
                        }
                      >
                        Langkah {item.number}
                      </span>
                      {isDone && (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-neon-soft"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="mt-0.5 truncate font-sans text-[11px] font-bold sm:mt-1 sm:text-sm">
                      {item.title}
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <form onSubmit={handleSubmit} noValidate>
          {/* STEP 1: Pilih Paket */}
          {step === 1 && (
            <section className="border border-navy-3 border-t-2 border-t-neon bg-navy-1 p-4 sm:p-7">
              <h2 className="font-sans text-lg font-bold text-mint sm:text-xl">
                Pilih Paket Pendaftaran
              </h2>

              <fieldset className="mt-4 space-y-3 sm:mt-5">
                <legend className="sr-only">Pilihan Paket HTM</legend>
                {TICKET_PACKAGES.map((pkg) => {
                  const selected = packageId === pkg.id;
                  const pkgPricing = calculatePackagePricing(
                    pkg,
                    activeReferralCode
                  );
                  return (
                    <label
                      key={pkg.id}
                      className={`block cursor-pointer border p-4 transition-colors duration-200 sm:p-5 ${
                        selected
                          ? "border-neon bg-neon-tint"
                          : "border-navy-3 bg-navy-2 hover:border-border-dark"
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
                        <div className="flex min-w-0 items-start gap-3">
                          <input
                            type="radio"
                            name="paket"
                            value={pkg.id}
                            checked={selected}
                            onChange={() => handleSelectPackage(pkg.id)}
                            className="mt-1 h-4 w-4 shrink-0 accent-neon"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-sans text-base font-bold text-mint sm:text-lg">
                                {pkg.name}
                              </span>
                              <span className="rounded-[2px] border border-navy-4 bg-navy-2 px-2 py-0.5 font-sans text-xs text-mint-soft tabular-nums">
                                {pkg.seats} Peserta
                              </span>
                              {pkgPricing.hasDiscount ? (
                                <span className="rounded-[2px] border border-neon bg-neon-tint px-2 py-0.5 font-sans text-xs text-neon-soft tabular-nums">
                                  {pkgPricing.discountLabel} · Hemat{" "}
                                  {formatRupiah(pkgPricing.discountAmount)}
                                </span>
                              ) : (
                                pkg.savings > 0 && (
                                  <span className="rounded-[2px] border border-neon bg-neon-tint px-2 py-0.5 font-sans text-xs text-neon-soft tabular-nums">
                                    Hemat {formatRupiah(pkg.savings)}
                                  </span>
                                )
                              )}
                            </div>
                            <p className="mt-1 text-xs text-muted">
                              {pkg.tagline}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-start pl-7 sm:items-end sm:pl-0 sm:text-right">
                          {pkgPricing.hasDiscount && (
                            <div className="font-sans text-xs text-muted line-through tabular-nums sm:text-sm">
                              {formatRupiah(pkgPricing.originalPrice)}
                            </div>
                          )}
                          <div
                            className={`font-sans text-xl font-semibold tabular-nums sm:text-2xl ${
                              pkgPricing.hasDiscount
                                ? "text-neon-soft"
                                : "text-mint"
                            }`}
                          >
                            {formatRupiah(pkgPricing.finalPrice)}
                          </div>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </fieldset>

              <div className="mt-6 flex justify-end border-t border-navy-3 pt-5 sm:mt-7">
                <button
                  type="button"
                  onClick={() => {
                    setStep(2);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="btn-primary w-full px-6 py-3 text-sm sm:w-auto"
                >
                  Lanjut ({selectedPackage.seats} Peserta)
                </button>
              </div>
            </section>
          )}

          {/* STEP 2: Data Peserta & Cascading Referral */}
          {step === 2 && (
            <section className="space-y-5 sm:space-y-6">
              {participants.map((participant, idx) => {
                const prodiMeta = PRODI_OPTIONS.find(
                  (opt) => opt.value === participant.prodi
                );
                const isPic = idx === 0;
                return (
                  <fieldset
                    key={idx}
                    className="min-w-0 border border-navy-3 border-t-2 border-t-neon bg-navy-1 p-4 sm:p-6"
                  >
                    <legend className="sr-only">Peserta {idx + 1}</legend>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-navy-2 pb-3 sm:mb-5 sm:pb-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-sans text-xs font-semibold text-neon-soft">
                          {idx + 1}/{selectedPackage.seats}
                        </span>
                        <h3 className="font-sans text-base font-bold text-mint">
                          {`Peserta ${idx + 1}`}
                        </h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Nama */}
                      <div className="min-w-0 sm:col-span-2">
                        <label
                          htmlFor={`field-p_${idx}_nama`}
                          className="mb-1.5 block text-xs font-semibold text-mint-soft"
                        >
                          Nama Lengkap (E-Sertifikat)
                        </label>
                        <input
                          id={`field-p_${idx}_nama`}
                          name={`participant_${idx}_nama`}
                          type="text"
                          autoComplete={isPic ? "name" : "off"}
                          value={participant.nama}
                          onChange={(e) =>
                            updateParticipant(idx, "nama", e.target.value)
                          }
                          placeholder="Budi Santoso…"
                          className="w-full rounded-[10px] border border-navy-4 bg-navy-1 px-3.5 py-2.5 text-base text-mint placeholder:text-muted-dim focus:border-neon sm:text-sm"
                        />
                        {fieldErrors[`p_${idx}_nama`] && (
                          <p className="mt-1.5 text-xs text-alert-soft">
                            {fieldErrors[`p_${idx}_nama`]}
                          </p>
                        )}
                      </div>

                      {/* Prodi */}
                      <div className="min-w-0">
                        <label
                          htmlFor={`field-p_${idx}_prodi`}
                          className="mb-1.5 block text-xs font-semibold text-mint-soft"
                        >
                          Program Studi / Kategori
                        </label>
                        <Select
                          id={`field-p_${idx}_prodi`}
                          name={`participant_${idx}_prodi`}
                          value={participant.prodi}
                          onChange={(value) =>
                            updateParticipant(idx, "prodi", value)
                          }
                          options={PRODI_OPTIONS.map((opt) => ({
                            value: opt.value,
                            label: opt.value,
                          }))}
                        />
                      </div>

                      {/* NIM */}
                      <div className="min-w-0">
                        <label
                          htmlFor={`field-p_${idx}_nim`}
                          className="mb-1.5 block text-xs font-semibold text-mint-soft"
                        >
                          NIM {prodiMeta?.isItpln ? "" : "(Opsional)"}
                        </label>
                        <input
                          id={`field-p_${idx}_nim`}
                          name={`participant_${idx}_nim`}
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          spellCheck={false}
                          value={participant.nim}
                          onChange={(e) =>
                            updateParticipant(idx, "nim", e.target.value)
                          }
                          placeholder={
                            prodiMeta?.isItpln ? "202331042…" : "Opsional…"
                          }
                          className="w-full rounded-[10px] border border-navy-4 bg-navy-1 px-3.5 py-2.5 font-sans text-base text-mint placeholder:font-sans placeholder:text-muted-dim focus:border-neon sm:text-sm"
                        />
                        {fieldErrors[`p_${idx}_nim`] && (
                          <p className="mt-1.5 text-xs text-alert-soft">
                            {fieldErrors[`p_${idx}_nim`]}
                          </p>
                        )}
                      </div>

                      {/* Instansi Lain */}
                      {!prodiMeta?.isItpln && (
                        <div className="min-w-0 sm:col-span-2">
                          <label
                            htmlFor={`field-p_${idx}_instansiLain`}
                            className="mb-1.5 block text-xs font-semibold text-mint-soft"
                          >
                            Asal Instansi / Kampus
                          </label>
                          <input
                            id={`field-p_${idx}_instansiLain`}
                            name={`participant_${idx}_instansiLain`}
                            type="text"
                            autoComplete="organization"
                            value={participant.instansiLain}
                            onChange={(e) =>
                              updateParticipant(idx, "instansiLain", e.target.value)
                            }
                            placeholder="Nama kampus atau instansi…"
                            className="w-full rounded-[10px] border border-navy-4 bg-navy-1 px-3.5 py-2.5 text-base text-mint placeholder:text-muted-dim focus:border-neon sm:text-sm"
                          />
                          {fieldErrors[`p_${idx}_instansiLain`] && (
                            <p className="mt-1.5 text-xs text-alert-soft">
                              {fieldErrors[`p_${idx}_instansiLain`]}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Email */}
                      <div className="min-w-0">
                        <label
                          htmlFor={`field-p_${idx}_email`}
                          className="mb-1.5 block text-xs font-semibold text-mint-soft"
                        >
                          Email Aktif
                        </label>
                        <input
                          id={`field-p_${idx}_email`}
                          name={`participant_${idx}_email`}
                          type="email"
                          autoComplete={isPic ? "email" : "off"}
                          spellCheck={false}
                          value={participant.email}
                          onChange={(e) =>
                            updateParticipant(idx, "email", e.target.value)
                          }
                          placeholder="nama@gmail.com…"
                          className="w-full rounded-[10px] border border-navy-4 bg-navy-1 px-3.5 py-2.5 text-base text-mint placeholder:text-muted-dim focus:border-neon sm:text-sm"
                        />
                        {fieldErrors[`p_${idx}_email`] && (
                          <p className="mt-1.5 text-xs text-alert-soft">
                            {fieldErrors[`p_${idx}_email`]}
                          </p>
                        )}
                      </div>

                      {/* WhatsApp */}
                      <div className="min-w-0">
                        <label
                          htmlFor={`field-p_${idx}_whatsapp`}
                          className="mb-1.5 block text-xs font-semibold text-mint-soft"
                        >
                          Nomor WhatsApp
                        </label>
                        <input
                          id={`field-p_${idx}_whatsapp`}
                          name={`participant_${idx}_whatsapp`}
                          type="tel"
                          inputMode="tel"
                          autoComplete={isPic ? "tel" : "off"}
                          spellCheck={false}
                          value={participant.whatsapp}
                          onChange={(e) =>
                            updateParticipant(idx, "whatsapp", e.target.value)
                          }
                          placeholder="081234567890…"
                          className="w-full rounded-[10px] border border-navy-4 bg-navy-1 px-3.5 py-2.5 font-sans text-base text-mint placeholder:font-sans placeholder:text-muted-dim focus:border-neon sm:text-sm"
                        />
                        {fieldErrors[`p_${idx}_whatsapp`] && (
                          <p className="mt-1.5 text-xs text-alert-soft">
                            {fieldErrors[`p_${idx}_whatsapp`]}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>
                );
              })}

              {/* Simplified Cascading Referral Card */}
              <div className="min-w-0 border border-navy-3 bg-navy-1 p-4 sm:p-6">
                <h3 className="font-sans text-base font-bold text-mint">
                  Sumber Informasi / Kode Referral
                </h3>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label
                      htmlFor="field-referralCategory"
                      className="mb-1.5 block text-xs font-semibold text-mint-soft"
                    >
                      Sumber Informasi
                    </label>
                    <Select
                      id="field-referralCategory"
                      name="referral_category"
                      value={referralCategory}
                      onChange={(value) =>
                        handleCategoryChange(value as ReferralCategoryId)
                      }
                      options={REFERRAL_CATEGORIES.map((cat) => ({
                        value: cat.id,
                        label: cat.label,
                      }))}
                    />
                  </div>

                  {isAslabCategory && (
                    <div className="min-w-0">
                      <label
                        htmlFor="field-aslabCode"
                        className="mb-1.5 block text-xs font-semibold text-mint-soft"
                      >
                        Kode Referral{" "}
                        {referralCategory === "aslab_23"
                          ? "Aslab IR 23"
                          : "Aslab IR 24"}
                      </label>
                      <Select
                        id="field-aslabCode"
                        name="aslab_code"
                        value={selectedAslabCode}
                        onChange={(value) => {
                          setSelectedAslabCode(value);
                          if (fieldErrors.aslabCode) {
                            setFieldErrors((prev) => {
                              const copy = { ...prev };
                              delete copy.aslabCode;
                              return copy;
                            });
                          }
                        }}
                        options={[
                          { value: "", label: "Pilih kode referral…" },
                          ...activeAslabList.map((aslab) => ({
                            value: aslab.code,
                            label: aslab.code,
                          })),
                        ]}
                      />
                      {fieldErrors.aslabCode && (
                        <p className="mt-1.5 text-xs text-alert-soft">
                          {fieldErrors.aslabCode}
                        </p>
                      )}
                    </div>
                  )}

                  {isMatakuliahCategory && (
                    <div className="min-w-0">
                      <label
                        htmlFor="field-matakuliahCode"
                        className="mb-1.5 block text-xs font-semibold text-mint-soft"
                      >
                        Kode Referral Matakuliah
                      </label>
                      <Select
                        id="field-matakuliahCode"
                        name="matakuliah_code"
                        value={selectedMatakuliahCode}
                        onChange={(value) => {
                          setSelectedMatakuliahCode(value);
                          if (fieldErrors.matakuliahCode) {
                            setFieldErrors((prev) => {
                              const copy = { ...prev };
                              delete copy.matakuliahCode;
                              return copy;
                            });
                          }
                        }}
                        options={[
                          { value: "", label: "Pilih kode referral matakuliah…" },
                          ...MATAKULIAH_REFERRALS.map((mk) => ({
                            value: mk.code,
                            label: mk.label,
                          })),
                        ]}
                      />
                      {fieldErrors.matakuliahCode && (
                        <p className="mt-1.5 text-xs text-alert-soft">
                          {fieldErrors.matakuliahCode}
                        </p>
                      )}
                    </div>
                  )}

                  {referralCategory === "lainnya" && (
                    <div className="min-w-0">
                      <label
                        htmlFor="field-otherReferral"
                        className="mb-1.5 block text-xs font-semibold text-mint-soft"
                      >
                        Keterangan (Opsional)
                      </label>
                      <input
                        id="field-otherReferral"
                        name="other_referral"
                        type="text"
                        autoComplete="off"
                        value={otherReferralText}
                        onChange={(e) => setOtherReferralText(e.target.value)}
                        placeholder="Teman, dosen, atau lainnya…"
                        className="w-full rounded-[10px] border border-navy-4 bg-navy-1 px-3.5 py-2.5 text-base text-mint placeholder:text-muted-dim focus:border-neon sm:text-sm"
                      />
                    </div>
                  )}

                  {selectedPricing.hasDiscount &&
                    selectedPricing.pricePerSeat !== null && (
                      <div className="flex flex-wrap items-center justify-between gap-2 border border-neon/60 bg-neon-tint px-4 py-3 text-xs sm:col-span-2">
                        <div className="text-mint">
                          <strong className="font-semibold text-neon-soft">
                            Diskon {selectedPricing.discountLabel} aktif!
                          </strong>{" "}
                          Tarif khusus{" "}
                          <span className="font-semibold tabular-nums">
                            {formatRupiah(selectedPricing.pricePerSeat)}/orang
                          </span>{" "}
                          ({selectedPackage.seats} peserta).
                        </div>
                        <div className="flex items-baseline gap-2 font-sans tabular-nums">
                          <span className="text-muted line-through">
                            {formatRupiah(selectedPricing.originalPrice)}
                          </span>
                          <span className="text-sm font-bold text-neon-soft">
                            {formatRupiah(selectedPricing.finalPrice)}
                          </span>
                        </div>
                      </div>
                    )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-ghost-dark w-full px-5 py-3 text-sm sm:w-auto"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleContinueFromStep2}
                  className="btn-primary w-full px-6 py-3 text-sm sm:w-auto"
                >
                  Lanjut ke Pembayaran
                </button>
              </div>
            </section>
          )}

          {/* STEP 3: Pembayaran & Bukti */}
          {step === 3 && (
            <section className="min-w-0 border border-navy-3 border-t-2 border-t-neon bg-navy-1 p-4 sm:p-7">
              <PaymentUpload
                selectedPackage={selectedPackage}
                pricing={selectedPricing}
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
                proof={proof}
                onProofChange={(nextProof) => {
                  setProof(nextProof);
                  if (fieldErrors.proof) {
                    setFieldErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.proof;
                      return copy;
                    });
                  }
                }}
                proofError={fieldErrors.proof}
              />

              {submitError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 border border-alert bg-alert-tint p-4 text-sm text-alert-soft"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-alert"
                    aria-hidden="true"
                  />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-navy-3 pt-5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setStep(2)}
                  className="btn-ghost-dark w-full px-5 py-3 text-sm sm:w-auto"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full px-7 py-3 text-sm sm:w-auto"
                >
                  {submitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Mengirim…</span>
                    </>
                  ) : (
                    <span>Kirim Pendaftaran</span>
                  )}
                </button>
              </div>
            </section>
          )}
        </form>
      </div>

      {/* Right Sticky Summary Rail (4 cols) */}
      <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-4">
        <div className="border border-navy-3 border-t-2 border-t-neon bg-navy-1 p-5 sm:p-6">
          <div className="flex items-center gap-2 font-sans text-sm font-bold text-mint">
            <Users className="h-4 w-4 text-neon" aria-hidden="true" />
            <span>Ringkasan</span>
          </div>

          <dl className="mt-4 divide-y divide-navy-2 border-y border-navy-2 text-sm">
            <div className="flex items-center justify-between gap-2 py-3">
              <dt className="text-muted">Paket</dt>
              <dd className="font-semibold text-mint">
                {selectedPackage.label}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-3">
              <dt className="text-muted">Total Bayar</dt>
              <dd className="text-right">
                {selectedPricing.hasDiscount && (
                  <div className="font-sans text-xs text-muted line-through tabular-nums">
                    {formatRupiah(selectedPricing.originalPrice)}
                  </div>
                )}
                <div className="font-sans text-lg font-semibold text-neon-soft tabular-nums">
                  {formatRupiah(selectedPricing.finalPrice)}
                </div>
              </dd>
            </div>
            {selectedPricing.hasDiscount &&
              selectedPricing.pricePerSeat !== null && (
                <div className="flex items-center justify-between gap-2 py-3">
                  <dt className="text-muted">Diskon</dt>
                  <dd className="text-right text-xs font-semibold text-neon-soft">
                    {selectedPricing.discountLabel}
                    <span className="block font-sans font-normal text-mint-soft tabular-nums">
                      {formatRupiah(selectedPricing.pricePerSeat)}/orang
                    </span>
                  </dd>
                </div>
              )}
            <div className="flex items-center justify-between gap-2 py-3">
              <dt className="text-muted">Pelaksanaan</dt>
              <dd className="text-right text-xs text-mint-soft">
                Minggu, 10 Jan 2027
                <span className="block font-sans text-muted tabular-nums">
                  {EVENT_INFO.timeRange}
                </span>
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            Verifikasi bukti bayar dilakukan Bendahara Lab IR maksimal 1x24 jam.
          </p>
        </div>
      </aside>
    </div>
  );
}
