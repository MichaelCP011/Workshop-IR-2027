import { NextResponse } from "next/server";
import {
  EVENT_INFO,
  PRODI_OPTIONS,
  calculatePackagePricing,
  getMatakuliahReferral,
  getPackageById,
  type PackageId,
  type PaymentMethodId,
  type ReferralCategoryId,
} from "@/lib/constants";

interface ParticipantPayload {
  nama: string;
  prodi: string;
  instansiLain?: string;
  nim?: string;
  email: string;
  whatsapp: string;
}

interface RegisterPayload {
  packageId: PackageId;
  paymentMethod: PaymentMethodId;
  referralCategory?: ReferralCategoryId;
  referralCode?: string;
  referralAslab: string;
  participants: ParticipantPayload[];
  proof: {
    base64: string;
    mimeType: string;
    fileName: string;
  };
}

const VALID_PACKAGES = new Set<PackageId>(["single", "bestie", "sirkel"]);
const PAYMENT_LABELS: Record<PaymentMethodId, string> = {
  bank: "Transfer Bank",
  qris: "QRIS",
};

function generateRegistrationId(): string {
  const now = new Date();
  const timePart = String(now.getTime()).slice(-3);
  const randPart = String(Math.floor(10 + Math.random() * 90));
  return `${EVENT_INFO.codePrefix}-${timePart}${randPart}`.slice(0, 11);
}

function formatWibTimestamp(date: Date): string {
  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  return `${formatter.format(date)} WIB`;
}

function summarizeParticipants(participants: ParticipantPayload[]): string {
  return participants
    .map((p, idx) => {
      const prodiMeta = PRODI_OPTIONS.find((opt) => opt.value === p.prodi);
      const tag = prodiMeta?.isItpln
        ? `${prodiMeta.short}${p.nim ? ` - ${p.nim}` : ""}`
        : p.instansiLain || "Umum";
      return `${idx + 1}. ${p.nama} (${tag})`;
    })
    .join(" | ");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<RegisterPayload>;

    if (!body.packageId || !VALID_PACKAGES.has(body.packageId)) {
      return NextResponse.json(
        { ok: false, error: "Paket pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const pkg = getPackageById(body.packageId);

    if (
      !Array.isArray(body.participants) ||
      body.participants.length !== pkg.seats
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: `Paket ${pkg.name} memerlukan tepat ${pkg.seats} data peserta.`,
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    for (let i = 0; i < body.participants.length; i++) {
      const p = body.participants[i];
      if (!p.nama || p.nama.trim().length < 3) {
        return NextResponse.json(
          { ok: false, error: `Nama lengkap Peserta ${i + 1} belum valid.` },
          { status: 400 }
        );
      }
      if (!p.email || !emailRegex.test(p.email.trim())) {
        return NextResponse.json(
          { ok: false, error: `Email Peserta ${i + 1} belum valid.` },
          { status: 400 }
        );
      }
      if (!p.whatsapp || p.whatsapp.trim().length < 9) {
        return NextResponse.json(
          { ok: false, error: `Nomor WhatsApp Peserta ${i + 1} belum valid.` },
          { status: 400 }
        );
      }
    }

    if (!body.paymentMethod || !(body.paymentMethod in PAYMENT_LABELS)) {
      return NextResponse.json(
        { ok: false, error: "Metode pembayaran tidak dikenali." },
        { status: 400 }
      );
    }

    if (!body.proof?.base64 || body.proof.base64.length < 100) {
      return NextResponse.json(
        { ok: false, error: "Bukti pembayaran wajib diunggah." },
        { status: 400 }
      );
    }

    const estimatedBytes = Math.ceil((body.proof.base64.length * 3) / 4);
    if (estimatedBytes > 450 * 1024) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Ukuran gambar bukti bayar melebihi batas (maks. 450 KB). Unggah ulang file.",
        },
        { status: 413 }
      );
    }

    const regId = generateRegistrationId();
    const timestamp = formatWibTimestamp(new Date());
    const cleanParticipants: ParticipantPayload[] = body.participants.map((p) => ({
      nama: p.nama.trim(),
      prodi: p.prodi,
      instansiLain: p.instansiLain?.trim() || "",
      nim: p.nim?.trim() || "",
      email: p.email.trim(),
      whatsapp: p.whatsapp.trim(),
    }));
    const pic = cleanParticipants[0];
    const metodeLabel = PAYMENT_LABELS[body.paymentMethod];
    const detailPeserta = summarizeParticipants(cleanParticipants);
    const referralAslab = (body.referralAslab || "Lainnya").trim();

    let effectiveReferralCode = body.referralCode?.trim() || "";
    if (!effectiveReferralCode && referralAslab.startsWith("Matakuliah — ")) {
      effectiveReferralCode = referralAslab.slice("Matakuliah — ".length).trim();
    }

    if (
      body.referralCategory === "matakuliah" &&
      !getMatakuliahReferral(effectiveReferralCode)
    ) {
      return NextResponse.json(
        { ok: false, error: "Kode referral matakuliah tidak valid." },
        { status: 400 }
      );
    }

    const pricing = calculatePackagePricing(pkg, effectiveReferralCode);

    const gasWebhookUrl = process.env.GAS_WEBHOOK_URL?.trim();

    if (gasWebhookUrl) {
      const gasPayload = {
        timestamp,
        regId,
        paket: pkg.label,
        jumlahPeserta: pkg.seats,
        totalBayar: pricing.finalPrice,
        metodeBayar: metodeLabel,
        referralAslab,
        picNama: pic.nama,
        picWa: pic.whatsapp,
        picEmail: pic.email,
        detailPeserta,
        participants: cleanParticipants,
        buktiBase64: body.proof.base64,
        buktiMimeType: body.proof.mimeType || "image/jpeg",
        buktiFileName: `${regId}_${body.proof.fileName || "bukti_bayar.jpg"}`,
      };

      const gasResponse = await fetch(gasWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(gasPayload),
        redirect: "follow",
      });

      const gasRawText = await gasResponse.text();
      let gasData: { ok?: boolean; error?: string } | null = null;
      try {
        gasData = JSON.parse(gasRawText) as { ok?: boolean; error?: string };
      } catch {
        gasData = null;
      }

      if (!gasResponse.ok || !gasData?.ok) {
        console.error("[/api/register] GAS webhook failed:", {
          status: gasResponse.status,
          bodyPreview: gasRawText.slice(0, 300),
        });
        return NextResponse.json(
          {
            ok: false,
            error: gasData?.error
              ? `Gagal menyimpan ke Google Sheets: ${gasData.error}`
              : "Server Google Sheets menolak permintaan. Pastikan Web App Apps Script di-deploy dengan akses 'Anyone'.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        receipt: {
          regId,
          timestamp,
          paketLabel: pkg.label,
          totalBayar: pricing.finalPrice,
          hargaNormal: pricing.originalPrice,
          metodeBayar: metodeLabel,
          referralAslab,
          picNama: pic.nama,
          picEmail: pic.email,
          picWa: pic.whatsapp,
          detailPeserta,
          participants: cleanParticipants,
          status: "PENDING",
          mode: "live",
        },
      });
    }

    return NextResponse.json({
      ok: true,
      receipt: {
        regId,
        timestamp,
        paketLabel: pkg.label,
        totalBayar: pricing.finalPrice,
        hargaNormal: pricing.originalPrice,
        metodeBayar: metodeLabel,
        referralAslab,
        picNama: pic.nama,
        picEmail: pic.email,
        picWa: pic.whatsapp,
        detailPeserta,
        participants: cleanParticipants,
        status: "PENDING",
        mode: "demo",
        message:
          "GAS_WEBHOOK_URL belum dikonfigurasi. Data divalidasi secara lokal untuk pratinjau.",
      },
    });
  } catch (error) {
    console.error("[/api/register] error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Terjadi kendala saat memproses pendaftaran. Coba kembali.",
      },
      { status: 500 }
    );
  }
}
