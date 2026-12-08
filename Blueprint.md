# Blueprint & Spesifikasi Sistem: Website Pendaftaran Workshop Lab IR 2027

Dokumen ini merupakan cetak biru teknis, fungsional, dan desain untuk website pendaftaran **Workshop Laboratorium Information Retrieval 2027** dengan arsitektur **Zero-Cost (Rp0/bulan)**. Dokumen ini dapat langsung digunakan sebagai acuan (*PRD / Context*) saat membangun proyek di Antigravity.

---

## 1. Informasi Inti Event (Konten Website)

* **Nama Event:** Workshop Laboratorium Information Retrieval 2027
* **Tema:** *Sentiment Analysis with NLP: "Teaching Machines to READ Between the Lines: Bedah Opini, Emosi, dan Tren Media Sosial"*
* **Penyelenggara:** Laboratorium Information Retrieval, Fakultas Telematika Energi (FTEN), Institut Teknologi PLN (ITPLN)
* **Waktu Pelaksanaan:** Minggu, 10 Januari 2027 | 08.00 – 15.06 WIB
* **Platform:** Online via Zoom Meetings
* **Pemateri:** Irfan Chairur Rachman, S.Kom. *(AI Engineer, PLN Icon Plus)*
* **Target Peserta:** Mahasiswa aktif ITPLN (S1 Teknik Informatika, S1 Sistem Informasi, S1 Sains Data) & Umum.
* **Narahubung (Humas):** Aisyah — `0812-6859-5079` dan Azka — `0815-4879-7406` (WhatsApp) · Email: `ir.lab@itpln.ac.id`
* **Paket Harga (HTM):**
  * **Solo (1 Orang):** Rp 35.000
  * **Trio Bundle (3 Orang):** Rp 100.000 *(Hemat Rp 5.000)*
  * **Squad Bundle (5 Orang):** Rp 150.000 *(Hemat Rp 25.000)*
* **Benefit Peserta:** Ilmu & Praktikum Hands-On Google Colab (Python & Sastrawi), E-Sertifikat, Modul/Dataset, serta kesempatan memenangkan Doorprize (Pemenang Quiz, Peserta Terbaik, & Best Story).

---

## 2. Arsitektur Zero-Cost (Biaya Deploy Rp 0)

Agar website berjalan lancar, cepat, dan gratis sepenuhnya, berikut arsitektur yang direkomendasikan:

| Komponen | Teknologi / Layanan | Biaya | Alasan Pemilihan |
| :--- | :--- | :--- | :--- |
| **Frontend & API** | **Next.js (App Router)** + Tailwind CSS | Gratis | Deploy mudah di **Vercel (Hobby Plan)**, performa cepat, SEO bagus. |
| **Database Tabular** | **Google Sheets** | Gratis | Panitia (Bendahara & Acara) bisa langsung memantau, memfilter, dan memverifikasi pendaftar secara *real-time* tanpa perlu membuat dashboard admin yang rumit. |
| **Penyimpanan Bukti Bayar** | **Base64 $\rightarrow$ Google Drive (via Google Apps Script)** | Gratis (15 GB) | **Solusi Kritis:** Lihat catatan teknis di bawah. |
| **Kompresi Gambar** | HTML5 Canvas (Client-side) | Gratis | Mengompres foto bukti transfer di browser peserta (maks. ~300KB) sebelum dikirim sebagai Base64 agar proses upload cepat dan tidak kena *timeout* di Vercel. |

> ### ⚠️ Catatan Teknis Kritis: Mengapa Tidak Menyimpan Base64 Langsung di Sel Google Sheets?
> Google Sheets memiliki batas maksimal **50.000 karakter per sel**. Foto *screenshot* bukti transfer dari HP jika diubah menjadi Base64 ukurannya bisa mencapai **300.000 – 1.500.000 karakter**, yang akan menyebabkan **error/gagal simpan**.
>
> **Solusi Terbaik (Tetap Pakai Base64 & Tetap Gratis 100%):**
> 1. Browser peserta mengompres gambar bukti bayar menjadi Base64 ringan.
> 2. Next.js API Route mengirim payload JSON (data peserta + string Base64) ke **Google Apps Script (GAS) Web App**.
> 3. GAS melakukan *decode* Base64 tersebut menjadi file `.jpg/.png`, menyimpannya otomatis ke folder **Google Drive Panitia**, lalu menuliskan **Link Google Drive** file tersebut ke dalam sel Google Sheets.
> 4. **Keuntungan:** Database rapi, tidak pernah error batas karakter, dan Bendahara tinggal klik link di Spreadsheet untuk mengecek bukti transfer!

---

## 3. Daftar Fitur Utama

### A. Halaman Publik (Landing Page)
1. **Hero Section:** Judul workshop yang kuat, *countdown timer* menuju 10 Januari 2027, tombol CTA ("Daftar Sekarang"), dan informasi singkat tanggal/platform.
2. **About & Topic Highlights:** Ringkasan masalah (*reading between the lines* pada data media sosial) serta 2 jalur utama: **Sesi Teori (90 Menit)** dan **Sesi Praktikum Hands-On Google Colab (120 Menit)**.
3. **Speaker Spotlight:** Profil Irfan Chairur Rachman, S.Kom. (PLN Icon Plus) beserta kredensialnya.
4. **Interactive Rundown:** Jadwal acara terstruktur dari pukul 08.00 hingga 15.06 WIB (bisa dibuat dalam bentuk *timeline* atau *tabs* Pagi / Siang).
5. **Pricing & Bundle Cards:** Menampilkan 3 paket (Solo, Trio, Squad) dengan tombol langsung memilih paket tersebut yang otomatis mengarahkan ke form pendaftaran dengan paket terpilih.
6. **FAQ & Contact Person:** Pertanyaan umum (misal: *"Apakah pemula boleh ikut?"*, *"Apakah harus install Python di laptop?"* $\rightarrow$ Tidak, pakai Google Colab) + tombol langsung ke WhatsApp Humas (Zahra Aulia).

### B. Sistem Pendaftaran Dinamis (Multi-Step Form)
1. **Pilih Paket:** Solo (1 orang), Trio (3 orang), atau Squad (5 orang).
2. **Input Data Peserta Dinamis:**
   * Jika memilih **Trio**, form otomatis memunculkan 3 blok input peserta (Peserta 1 sebagai Ketua/PIC, Peserta 2, Peserta 3).
   * Field per peserta: Nama Lengkap (untuk E-Sertifikat), NIM (opsional jika Umum), Instansi/Prodi (S1 TI / S1 SI / S1 Sains Data / Umum), Email Aktif, Nomor WhatsApp.
3. **Pelacakan Kuota Aslab (Referral Field):**
   * Dropdown / Input: *"Mengetahui info dari / Kode Aslab"* (berisi daftar nama Aslab IR '23/'24 atau opsi "Media Sosial / Lainnya").
   * **Manfaat:** Memudahkan panitia merekap target wajib 3 peserta per Aslab secara otomatis di Spreadsheet.

### C. Mekanisme Pembayaran & Upload Bukti
1. **Tampilan Total Tagihan:** Otomatis menghitung total sesuai paket (Rp 35.000 / Rp 100.000 / Rp 150.000).
2. **Tab Metode Pembayaran:**
   * **Transfer Bank:** Nomor rekening + Nama Bank + Atas Nama + tombol **"Salin Nomor"** (*one-click copy*).
   * **E-Wallet:** Nomor DANA / GoPay / OVO / ShopeePay + tombol **"Salin Nomor"**.
   * **QRIS:** Menampilkan gambar QRIS statis berkualitas tinggi + tombol **"Download QRIS"** agar mudah di-scan dari galeri HP.
3. **Upload Bukti Pembayaran:**
   * Area *Drag & Drop* / pilih file (`.jpg`, `.jpeg`, `.png`).
   * *Image Preview* sebelum submit agar peserta yakin gambar tidak salah.
   * Validasi ukuran & kompresi otomatis di browser.

### D. Halaman Konfirmasi & Cek Status (Opsional tapi Sangat Berguna)
* Setelah submit sukses, peserta mendapatkan **ID Pendaftaran Unik** (misal: `WSIR27-0042`), ringkasan pendaftaran, dan **Tombol Gabung Grup WhatsApp Peserta** (atau instruksi menunggu verifikasi panitia via WA/Email).

---

## 4. Alur Kerja Sistem (User & Data Flow)

```text
[Peserta Buka Website]
        │
        ▼
[Pilih Paket: Solo (1) / Trio (3) / Squad (5)]
        │
        ▼
[Isi Form Data Peserta + Pilih Referral Aslab]
        │
        ▼
[Pilih Metode Bayar: Bank / E-Wallet / QRIS]
        │
        ▼
[Transfer & Upload Bukti Bayar] ──► (Browser kompres gambar ke Base64 < 300KB)
        │
        ▼
[Next.js API Route (/api/register)] ──► Validasi data & generate Registration ID
        │
        ▼
[Google Apps Script Web App (POST)]
        ├──► Decode Base64 ──► Simpan ke Folder Google Drive (Bukti_Bayar/)
        └──► Append Row ke Google Sheets (Data Peserta + Link Drive + Status: "PENDING")
        │
        ▼
[Halaman Sukses: Tampilkan Registration ID & Link Grup WA / Kontak Humas]
```

---

## 5. Struktur Database (Google Sheets)

Buat 1 file Google Spreadsheet dengan 2 *sheet* (tab):

### Sheet 1: `Pendaftaran`
| Kolom | Contoh Isi | Keterangan |
| :--- | :--- | :--- |
| `Timestamp` | `2026-12-05 14:30:00` | Otomatis dari server |
| `Reg_ID` | `WSIR27-0001` | ID unik transaksi |
| `Paket` | `Trio (3 Orang)` | Solo / Trio / Squad |
| `Total_Bayar` | `100000` | Nominal rupiah |
| `Metode_Bayar` | `QRIS` | Bank / E-Wallet / QRIS |
| `Referral_Aslab` | `Michael Christia Putra` | Untuk rekap kuota Aslab |
| `PIC_Nama` | `Budi Santoso` | Nama pendaftar utama |
| `PIC_WA` | `081234567890` | Nomor WA utama |
| `PIC_Email` | `budi@itpln.ac.id` | Email utama |
| `Detail_Peserta` | `1. Budi (TI) \| 2. Ani (SI) \| 3. Cici (DS)` | Daftar lengkap anggota bundle |
| `Link_Bukti_Bayar` | `https://drive.google.com/file/d/...` | Link otomatis dari GAS |
| `Status_Verifikasi` | `PENDING` | Diubah Bendahara menjadi `VERIFIED` / `REJECTED` |

### Sheet 2: `Rekap_Aslab` (Otomatis pakai Rumus)
* Menggunakan rumus `=COUNTIF(Pendaftaran!F:F, A2)` (atau `SUMIF` berdasarkan jumlah orang per paket) agar panitia langsung melihat Aslab mana yang sudah memenuhi target minimal 3 pendaftar.

---

## 6. Arahan Desain (Anti-AI Slop)

Agar website tidak terlihat generik (hindari gradasi ungu-biru standar dan kartu putih membosankan), gunakan arah visual **"Tech Editorial / Data Lab"**:

* **Konsep Visual:** Terinspirasi dari *text analysis*, *tokenization*, dan *editorial typography*—mengingat temanya adalah *"Teaching Machines to READ Between the Lines"*.
* **Palet Warna:**
  * **Background Utama:** Warm Off-White (`#F6F5F0`) atau Deep Charcoal (`#0E1012`) untuk kontras yang tajam.
  * **Teks Utama:** Pitch Black (`#111111`) / Off-White (`#F4F4F0`).
  * **Warna Aksen (Pilih 1 dominan):** Electric Lime (`#C8FF00`) atau Signal Orange (`#FF4D00`) untuk tombol CTA dan *highlight* kata kunci (seperti label sentimen `[POSITIVE]`, `[NEGATIVE]`, `[SARCASM]`).
* **Tipografi:**
  * **Heading:** Font *display* berkarakter kuat seperti **Space Grotesk** atau **Syne**.
  * **Body:** **Plus Jakarta Sans** (sangat nyaman dibaca untuk teks Bahasa Indonesia).
  * **Aksen Teknis (ID, Harga, Rundown, Tag):** **JetBrains Mono**.
* **Elemen Interaktif Unik:**
  * Di bagian Hero, tambahkan animasi kecil bergaya *NLP Sentiment Tagger* (misal kalimat komentar netizen yang otomatis diberi label `Sentiment: Sarcasm 94%` atau `Emotion: Joy`) agar pengunjung langsung merasakan tema workshop-nya.

---

## 7. Struktur Folder Proyek Next.js

```text
WebWorkshop/
├── app/
│   ├── layout.tsx          # Font setup (Space Grotesk, Plus Jakarta Sans, JetBrains Mono)
│   ├── page.tsx            # Landing page utama
│   ├── register/
│   │   └── page.tsx        # Halaman form pendaftaran multi-step + pembayaran
│   └── api/
│       └── register/
│           └── route.ts    # Proxy aman ke Google Apps Script Web App
├── components/
│   ├── Hero.tsx
│   ├── TopicSection.tsx
│   ├── SpeakerCard.tsx
│   ├── RundownTimeline.tsx
│   ├── PricingCards.tsx
│   ├── RegistrationForm.tsx
│   └── PaymentUpload.tsx
├── lib/
│   ├── constants.ts        # Data rundown, harga, rekening bank, daftar nama Aslab
│   └── imageCompress.ts    # Fungsi kompresi gambar ke Base64 di client
└── public/
    └── images/
        ├── qris.png        # Gambar QRIS panitia
        └── speaker.jpg     # Foto Pak Irfan Chairur Rachman
```

---

## 8. Langkah Implementasi & Deploy

1. **Setup Google Sheets & Apps Script:** Buat Spreadsheet, folder Google Drive `Bukti_Bayar_WSIR27`, lalu *deploy* skrip Google Apps Script sebagai *Web App* (`Execute as: Me`, `Who has access: Anyone`) untuk mendapatkan URL endpoint.
2. **Simpan URL di `.env.local`:** Masukkan `GAS_WEBHOOK_URL=https://script.google.com/macros/s/.../exec` agar endpoint tidak terekspos langsung di sisi browser.
3. **Bangun Frontend di Antigravity:** Gunakan file blueprint ini bersama skill `frontend-design` yang sudah kamu install untuk membangun komponen Next.js.
4. **Push ke GitHub & Deploy ke Vercel:** Hubungkan repo ke Vercel, masukkan *Environment Variable* `GAS_WEBHOOK_URL`, lalu klik **Deploy**.