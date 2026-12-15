import { jsPDF } from "jspdf";
import { EVENT_INFO, PRODI_OPTIONS } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";

export interface ReceiptParticipant {
  nama: string;
  prodi: string;
  instansiLain?: string;
  nim?: string;
  email: string;
  whatsapp: string;
}

export interface RegistrationReceipt {
  regId: string;
  timestamp: string;
  paketLabel: string;
  totalBayar: number;
  hargaNormal?: number;
  metodeBayar: string;
  referralAslab: string;
  picNama: string;
  picEmail: string;
  picWa: string;
  detailPeserta: string;
  participants: ReceiptParticipant[];
  status: string;
  mode: "live" | "demo";
  message?: string;
}

export function downloadRegistrationReceiptPdf(receipt: RegistrationReceipt): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  // Header navy (#092d3d) dengan garis & kotak sudut hijau neon (#6feb35)
  doc.setFillColor(9, 45, 61);
  doc.rect(0, 0, pageWidth, 40, "F");

  doc.setFillColor(111, 235, 53);
  doc.rect(0, 40, pageWidth, 1.8, "F");
  doc.rect(margin, 10, 4, 4, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("NOTA BUKTI PENDAFTARAN & PEMBAYARAN", margin + 7, 13.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(198, 223, 222);
  doc.text(EVENT_INFO.name, margin, 23);
  doc.text(
    `${EVENT_INFO.themeTitle} — "${EVENT_INFO.themeQuote}"`,
    margin,
    29
  );
  doc.setFontSize(8.5);
  doc.setTextColor(159, 194, 197);
  doc.text(
    `${EVENT_INFO.organizer}, ${EVENT_INFO.faculty}, ${EVENT_INFO.university}`,
    margin,
    35
  );

  let y = 51;

  // Registration ID & Status Strip (#f7f7f7)
  doc.setFillColor(247, 247, 247);
  doc.setDrawColor(204, 204, 204);
  doc.setLineWidth(0.35);
  doc.rect(margin, y, contentWidth, 22, "FD");

  doc.setFillColor(111, 235, 53);
  doc.rect(margin, y, 2, 22, "F");

  doc.setTextColor(117, 117, 117);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("ID PENDAFTARAN", margin + 6, y + 6.5);
  doc.text("WAKTU TERCATAT", margin + 72, y + 6.5);
  doc.text("STATUS VERIFIKASI", margin + 128, y + 6.5);

  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(receipt.regId, margin + 6, y + 15.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(receipt.timestamp, margin + 72, y + 15);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(35, 117, 28);
  doc.text(receipt.status, margin + 128, y + 15);

  y += 30;

  // Section 1: Rincian Transaksi
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Rincian Pembayaran", margin, y);
  y += 3;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  const totalDisplay =
    receipt.hargaNormal && receipt.hargaNormal > receipt.totalBayar
      ? `${formatRupiah(receipt.totalBayar)} (Harga Normal ${formatRupiah(receipt.hargaNormal)})`
      : formatRupiah(receipt.totalBayar);

  const paymentRows: [string, string][] = [
    ["Paket Pendaftaran", receipt.paketLabel],
    ["Total Pembayaran", totalDisplay],
    ["Metode Pembayaran", receipt.metodeBayar],
    ["Sumber / Kode Referral", receipt.referralAslab],
    ["Peserta 1", `${receipt.picNama} (${receipt.picWa})`],
    ["Email Peserta 1", receipt.picEmail],
  ];

  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.25);

  paymentRows.forEach(([label, val], idx) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(100, 100, 100);
    doc.text(label, margin, y);

    doc.setFont("helvetica", idx === 1 ? "bold" : "normal");
    doc.setTextColor(0, 0, 0);
    const wrapped = doc.splitTextToSize(val, contentWidth - 52) as string[];
    doc.text(wrapped, margin + 52, y);

    const rowH = Math.max(7, wrapped.length * 4.8 + 2);
    doc.line(margin, y + rowH - 3.5, margin + contentWidth, y + rowH - 3.5);
    y += rowH;
  });

  y += 7;

  // Section 2: Daftar Peserta (One Row per Participant)
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`Daftar Peserta (${receipt.participants.length} Orang)`, margin, y);
  y += 3.5;

  // Table header
  const colNo = margin;
  const colNama = margin + 10;
  const colProdi = margin + 62;
  const colNim = margin + 114;
  const colEmail = margin + 137;

  doc.setFillColor(247, 247, 247);
  doc.setDrawColor(204, 204, 204);
  doc.setLineWidth(0.3);
  doc.rect(margin, y, contentWidth, 8, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text("NO", colNo + 2, y + 5.2);
  doc.text("NAMA LENGKAP", colNama, y + 5.2);
  doc.text("PRODI / INSTANSI", colProdi, y + 5.2);
  doc.text("NIM", colNim, y + 5.2);
  doc.text("EMAIL", colEmail, y + 5.2);

  y += 8;

  receipt.participants.forEach((p, idx) => {
    const prodiMeta = PRODI_OPTIONS.find((opt) => opt.value === p.prodi);
    const prodiDisplay = prodiMeta?.isItpln
      ? p.prodi.replace(" (ITPLN)", "")
      : p.instansiLain || "Umum";
    const nimDisplay = p.nim?.trim() || "-";

    const nameLines = doc.splitTextToSize(p.nama, 49) as string[];
    const prodiLines = doc.splitTextToSize(prodiDisplay, 49) as string[];
    const emailLines = doc.splitTextToSize(p.email, contentWidth - 139) as string[];
    const maxLines = Math.max(nameLines.length, prodiLines.length, emailLines.length);
    const rowHeight = Math.max(9, maxLines * 4.5 + 4);

    doc.setDrawColor(204, 204, 204);
    doc.setFillColor(255, 255, 255);
    doc.rect(margin, y, contentWidth, rowHeight, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(0, 0, 0);
    doc.text(String(idx + 1), colNo + 2.5, y + 5.5);

    doc.setFont("helvetica", "bold");
    doc.text(nameLines, colNama, y + 5.5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(40, 40, 40);
    doc.text(prodiLines, colProdi, y + 5.5);
    doc.text(nimDisplay, colNim, y + 5.5);
    doc.text(emailLines, colEmail, y + 5.5);

    y += rowHeight;
  });

  y += 10;

  // Section 3: Jadwal Pelaksanaan
  doc.setFillColor(247, 247, 247);
  doc.setDrawColor(204, 204, 204);
  doc.rect(margin, y, contentWidth, 21, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);
  doc.text("Informasi Pelaksanaan", margin + 5, y + 6.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(40, 40, 40);
  doc.text(
    `Hari / Tanggal : Minggu, 10 Januari 2027   |   Waktu : ${EVENT_INFO.timeRange}`,
    margin + 5,
    y + 12.5
  );
  doc.text(
    `Platform : ${EVENT_INFO.platform}   |   Pemateri : Irfan Chairur Rachman, S.Kom. (PLN Icon Plus)`,
    margin + 5,
    y + 17.5
  );

  // Formal Footer
  const footerY = 276;
  doc.setDrawColor(204, 204, 204);
  doc.line(margin, footerY - 6, margin + contentWidth, footerY - 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(110, 110, 110);
  doc.text(
    "Dokumen ini diterbitkan otomatis sebagai bukti pendaftaran resmi Workshop Lab IR 2027.",
    margin,
    footerY
  );
  doc.text(
    `Verifikasi pembayaran dilakukan maksimal 1x24 jam. Humas: ${EVENT_INFO.humas.contacts
      .map((contact) => `${contact.name} (${contact.phoneDisplay})`)
      .join(" / ")}.`,
    margin,
    footerY + 4.5
  );

  doc.save(`Bukti-Pendaftaran-${receipt.regId}.pdf`);
}
