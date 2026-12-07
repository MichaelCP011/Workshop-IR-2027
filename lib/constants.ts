export type PackageId = "single" | "bestie" | "circle";
export type PaymentMethodId = "bank" | "qris";
export type ReferralCategoryId = "aslab_23" | "aslab_24" | "medsos" | "lainnya";

export interface TicketPackage {
  id: PackageId;
  name: string;
  label: string;
  seats: number;
  price: number;
  savings: number;
  tagline: string;
  recommended?: boolean;
}

export interface RundownItem {
  id: string;
  time: string;
  duration: string;
  title: string;
  tag?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface AslabOption {
  code: string;
  name: string;
}

export const EVENT_INFO = {
  shortName: "Lab IR ITPLN",
  name: "Workshop Laboratorium Information Retrieval 2027",
  codePrefix: "WSIR27",
  themeTitle: "Sentiment Analysis with NLP",
  themeQuote: "Teaching Machines to READ Between the Lines",
  themeSubtitle: "Bedah Opini, Emosi, dan Tren Media Sosial",
  organizer: "Laboratorium Information Retrieval",
  faculty: "Fakultas Telematika Energi (FTEN)",
  university: "Institut Teknologi PLN (ITPLN)",
  dateIso: "2027-01-10T08:00:00+07:00",
  timeRange: "08.00 – 15.06 WIB",
  platform: "Online via Zoom Meetings",
  targetAudience: [
    "S1 Teknik Informatika (ITPLN)",
    "S1 Sistem Informasi (ITPLN)",
    "S1 Sains Data (ITPLN)",
    "Umum",
  ],
  humas: {
    role: "Humas Workshop Lab IR 2027",
    email: "ir.lab@itpln.ac.id",
    contacts: [
      { id: "aisyah", name: "Aisyah", phoneDisplay: "0812-6859-5079", whatsappNumber: "6281268595079" },
      { id: "azka", name: "Azka", phoneDisplay: "0815-4879-7406", whatsappNumber: "6281548797406" },
    ],
  },
} as const;

export const ABOUT_WORKSHOP = {
  headline: "Mengajari mesin membaca yang tersirat dari opini media sosial",
  summary:
    "Workshop Laboratorium Information Retrieval ITPLN ini memadukan teori dan praktikum langsung tentang Sentiment Analysis dengan Natural Language Processing (NLP): bagaimana komputer memahami opini, emosi, dan tren dari teks media sosial yang informal, penuh singkatan, dan kadang sarkastik.",
  facts: [
    { label: "Tanggal", value: "Minggu, 10 Januari 2027" },
    { label: "Format", value: "Online via Zoom Meetings" },
    { label: "Sesi inti", value: "Teori 90 mnt + Praktikum 120 mnt" },
  ],
  learn: [
    {
      title: "Dasar NLP & Sentiment Analysis",
      detail: "Cara mesin memproses dan mengklasifikasikan opini serta emosi dari teks.",
    },
    {
      title: "Tantangan teks media sosial",
      detail: "Bahasa gaul, singkatan, emoji, negasi, hingga sarkasme.",
    },
    {
      title: "Text preprocessing",
      detail: "Case folding, tokenisasi, stopword, dan stemming dengan Sastrawi.",
    },
    {
      title: "Praktik Python di Google Colab",
      detail: "Mengolah komentar media sosial langsung, didampingi asisten lab.",
    },
  ],
} as const;

export const SPEAKER_INFO = {
  name: "Irfan Chairur Rachman, S.Kom.",
  role: "AI Engineer",
  organization: "PLN Icon Plus",
  photoPath: "/images/pemateri.webp",
  summary:
    "Praktisi riset dan standarisasi di PLN Icon Plus yang berfokus pada pengolahan data teks, pemrosesan bahasa alami, serta penerapan sistem cerdas di lingkungan industri.",
} as const;

export const TICKET_PACKAGES: TicketPackage[] = [
  {
    id: "single",
    name: "Single",
    label: "Single (1 Orang)",
    seats: 1,
    price: 35000,
    savings: 0,
    tagline: "Pendaftaran individu dengan seluruh fasilitas peserta.",
  },
  {
    id: "bestie",
    name: "Bestie",
    label: "Bestie (3 Orang)",
    seats: 3,
    price: 100000,
    savings: 5000,
    tagline: "Satu transaksi untuk 3 peserta melalui 1 PIC.",
  },
  {
    id: "circle",
    name: "Circle",
    label: "Circle (5 Orang)",
    seats: 5,
    price: 150000,
    savings: 25000,
    tagline: "Tarif terhemat untuk 5 peserta dalam 1 transaksi.",
    recommended: true,
  },
];

export const PARTICIPANT_BENEFITS = [
  {
    title: "Praktikum Google Colab",
    detail: "Hands-on Python & Sastrawi langsung di browser tanpa instalasi lokal.",
  },
  {
    title: "Modul & Dataset",
    detail: "Notebook praktikum dan korpus media sosial untuk latihan mandiri.",
  },
  {
    title: "E-Sertifikat Resmi",
    detail: "Diterbitkan atas nama lengkap peserta yang terverifikasi.",
  },
  {
    title: "Doorprize 3 Kategori",
    detail: "Pemenang Quiz, Peserta Terbaik, dan Best Story.",
  },
] as const;

export const RUNDOWN_ITEMS: RundownItem[] = [
  {
    id: "registrasi",
    time: "08.00 – 09.00 WIB",
    duration: "60 mnt",
    title: "Registrasi Zoom & Pembukaan",
  },
  {
    id: "teori",
    time: "09.00 – 10.30 WIB",
    duration: "90 mnt",
    title: "Sesi Teori: Sentiment Analysis & NLP",
    tag: "Inti",
  },
  {
    id: "diskusi-ishoma",
    time: "10.30 – 12.30 WIB",
    duration: "120 mnt",
    title: "Tanya Jawab & ISHOMA",
  },
  {
    id: "praktikum",
    time: "12.30 – 14.30 WIB",
    duration: "120 mnt",
    title: "Praktikum Hands-On Google Colab",
    tag: "Inti",
  },
  {
    id: "penutupan",
    time: "14.30 – 15.06 WIB",
    duration: "36 mnt",
    title: "Quiz, Pengumuman Doorprize, & Penutupan",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "pemula",
    question: "Apakah pemula boleh mengikuti workshop ini?",
    answer:
      "Boleh. Materi disusun bertahap dari pengantar teori NLP hingga praktikum terpandu.",
  },
  {
    id: "install",
    question: "Apakah harus menginstall Python di laptop?",
    answer:
      "Tidak perlu. Seluruh praktikum menggunakan Google Colab melalui browser dengan akun Google aktif.",
  },
  {
    id: "bundle",
    question: "Bagaimana pendaftaran paket Bestie dan Circle?",
    answer:
      "Cukup satu perwakilan (PIC) mengisi data seluruh anggota dan melakukan satu kali pembayaran.",
  },
  {
    id: "umum",
    question: "Apakah peserta di luar ITPLN dapat mendaftar?",
    answer:
      "Ya, terbuka untuk mahasiswa ITPLN maupun peserta umum. Kolom NIM bersifat opsional bagi peserta umum.",
  },
  {
    id: "verifikasi",
    question: "Bagaimana verifikasi dan pembagian tautan Zoom?",
    answer:
      "Panitia memverifikasi bukti bayar maksimal 1x24 jam. Tautan Zoom dikirim ke email dan WhatsApp PIC sebelum pelaksanaan.",
  },
];

export const PRODI_OPTIONS = [
  { value: "S1 Teknik Informatika (ITPLN)", short: "TI", isItpln: true },
  { value: "S1 Sistem Informasi (ITPLN)", short: "SI", isItpln: true },
  { value: "S1 Sains Data (ITPLN)", short: "DS", isItpln: true },
  { value: "Umum / Instansi Lain", short: "Umum", isItpln: false },
] as const;

export const REFERRAL_CATEGORIES: { id: ReferralCategoryId; label: string }[] = [
  { id: "aslab_23", label: "Aslab IR 23" },
  { id: "aslab_24", label: "Aslab IR 24" },
  { id: "medsos", label: "Media Sosial" },
  { id: "lainnya", label: "Lainnya" },
];

export const ASLAB_ROSTER: Record<"aslab_23" | "aslab_24", AslabOption[]> = {
  aslab_23: [
    { code: "IR23-01", name: "Michael Christia Putra" },
    { code: "IR23-02", name: "Zahra Aulia" },
    { code: "IR23-03", name: "Aslab IR 23 — Kode 03" },
    { code: "IR23-04", name: "Aslab IR 23 — Kode 04" },
    { code: "IR23-05", name: "Aslab IR 23 — Kode 05" },
  ],
  aslab_24: [
    { code: "IR24-01", name: "Aslab IR 24 — Kode 01" },
    { code: "IR24-02", name: "Aslab IR 24 — Kode 02" },
    { code: "IR24-03", name: "Aslab IR 24 — Kode 03" },
    { code: "IR24-04", name: "Aslab IR 24 — Kode 04" },
    { code: "IR24-05", name: "Aslab IR 24 — Kode 05" },
  ],
};

export const BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "seabank",
    bankName: "SeaBank",
    // TODO: ganti dengan nomor rekening SeaBank asli (saat ini DUMMY).
    accountNumber: "0000 0000 0000",
    accountHolder: "Hilda Maghfira Genansi (Bendahara Lab IR)",
  },
];

export function getPackageById(id: string | null | undefined): TicketPackage {
  return TICKET_PACKAGES.find((pkg) => pkg.id === id) ?? TICKET_PACKAGES[0];
}

export function buildWhatsappUrl(
  message: string,
  whatsappNumber: string = EVENT_INFO.humas.contacts[0].whatsappNumber
): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
