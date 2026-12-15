export type PackageId = "single" | "bestie" | "sirkel";
export type PaymentMethodId = "bank" | "qris";
export type ReferralCategoryId =
  | "aslab_23"
  | "aslab_24"
  | "matakuliah"
  | "medsos"
  | "lainnya";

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
}

export interface MatakuliahReferralOption {
  code: string;
  label: string;
  pricePerSeat?: number;
}

export interface PackagePricing {
  originalPrice: number;
  finalPrice: number;
  discountAmount: number;
  hasDiscount: boolean;
  discountLabel: string | null;
  pricePerSeat: number | null;
}

export type ZoomRoleId = "peserta";

export interface ZoomBackgroundItem {
  id: ZoomRoleId;
  role: string;
  title: string;
  description: string;
  imagePath: string;
  downloadFileName: string;
  namingFormat: string;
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
    email: "lab.ir@itpln.ac.id",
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
    name: "Paket Bestie",
    label: "Bestie (3 Orang)",
    seats: 3,
    price: 100000,
    savings: 5000,
    tagline: "Satu transaksi untuk 3 peserta melalui 1 PIC.",
  },
  {
    id: "sirkel",
    name: "Paket Sirkel",
    label: "Sirkel (5 Orang)",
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
    question: "Bagaimana pendaftaran paket Bestie dan Sirkel?",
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
  { id: "matakuliah", label: "Matakuliah" },
  { id: "medsos", label: "Media Sosial" },
  { id: "lainnya", label: "Lainnya" },
];

export const MATAKULIAH_REFERRALS: MatakuliahReferralOption[] = [
  { code: "APSI-AI", label: "APSI-AI", pricePerSeat: 10000 },
  { code: "Pemrograman Mobile", label: "Pemrograman Mobile" },
  { code: "Pembelajaran Mesin", label: "Pembelajaran Mesin" },
  { code: "Pengantar Big Data", label: "Pengantar Big Data" },
];

export const ASLAB_ROSTER: Record<"aslab_23" | "aslab_24", AslabOption[]> = {
  aslab_23: [
    { code: "IR27-RAM" },
    { code: "IR27-JAH" },
    { code: "IR27-PTR" },
    { code: "IR27-BIN" },
    { code: "IR27-ZAH" },
    { code: "IR27-SUC" },
    { code: "IR27-HIL" },
    { code: "IR27-DAN" },
    { code: "IR27-ZUL" },
  ],
  aslab_24: [
    { code: "IR27-JEN" },
    { code: "IR27-AZK" },
    { code: "IR27-JEP" },
    { code: "IR27-DAV" },
    { code: "IR27-ATH" },
    { code: "IR27-AIS" },
    { code: "IR27-ALE" },
    { code: "IR27-KAM" },
  ],
};

export const BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "seabank",
    bankName: "SeaBank",
    accountNumber: "9016 8668 1357",
    accountHolder: "Hilda Maghfira Genansi (Bendahara Lab IR)",
  },
];

/**
 * Konfigurasi halaman tersembunyi /zoom.
 * Isi `joinUrl`, `meetingId`, dan `passcode` ketika tautan Zoom resmi sudah tersedia.
 * Biarkan kosong ("") untuk menampilkan status placeholder "Menyusul".
 */
export const ZOOM_ROOM = {
  joinUrl: "https://us05web.zoom.us/j/85459100922?pwd=Sz9EbgyYvWCGmG5Ms0FcBCOFY3Heag.1",
  meetingId: "854 5910 0922",
  passcode: "Sz9EbgyYvWCGmG5Ms0FcBCOFY3Heag",
  openGate: "08.00 WIB",
  dateLabel: "Minggu, 10 Januari 2027",
  timeRange: EVENT_INFO.timeRange,
  note: "Tautan Zoom Meetings sedang dipersiapkan panitia dan akan diaktifkan di halaman ini menjelang pelaksanaan.",
} as const;

/**
 * Lokasi file Virtual Background Zoom (PNG 1920x1080):
 * - public/images/zoom-bg/bg-pemateri.png
 * - public/images/zoom-bg/bg-guest.png
 * - public/images/zoom-bg/bg-peserta.png
 */
export const ZOOM_BACKGROUNDS: ZoomBackgroundItem[] = [
  {
    id: "peserta",
    role: "Peserta",
    title: "Background Peserta",
    description: "Digunakan seluruh peserta workshop selama sesi berlangsung dan dokumentasi.",
    imagePath: "/images/zoom-bg/bg-peserta.png",
    downloadFileName: "BG-Peserta-Workshop.png",
    namingFormat: "Peserta_Nama Lengkap",
  },
];

export function getPackageById(id: string | null | undefined): TicketPackage {
  return TICKET_PACKAGES.find((pkg) => pkg.id === id) ?? TICKET_PACKAGES[0];
}

export function getMatakuliahReferral(
  code: string | null | undefined
): MatakuliahReferralOption | undefined {
  if (!code) return undefined;
  const normalized = code.trim().toLowerCase();
  return MATAKULIAH_REFERRALS.find(
    (item) => item.code.toLowerCase() === normalized
  );
}

export function calculatePackagePricing(
  pkg: TicketPackage,
  referralCode?: string | null
): PackagePricing {
  const mk = getMatakuliahReferral(referralCode);
  if (mk && typeof mk.pricePerSeat === "number") {
    const finalPrice = mk.pricePerSeat * pkg.seats;
    const discountAmount = Math.max(0, pkg.price - finalPrice);
    return {
      originalPrice: pkg.price,
      finalPrice,
      discountAmount,
      hasDiscount: discountAmount > 0,
      discountLabel: `Referral ${mk.label}`,
      pricePerSeat: mk.pricePerSeat,
    };
  }

  return {
    originalPrice: pkg.price,
    finalPrice: pkg.price,
    discountAmount: 0,
    hasDiscount: false,
    discountLabel: null,
    pricePerSeat: null,
  };
}

export function buildWhatsappUrl(
  message: string,
  whatsappNumber: string = EVENT_INFO.humas.contacts[0].whatsappNumber
): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
