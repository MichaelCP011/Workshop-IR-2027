/**
 * Google Apps Script Web App — Workshop Laboratorium Information Retrieval 2027
 * Arsitektur Zero-Cost: Next.js API Route -> GAS Web App -> Google Drive (Bukti Bayar) + Google Sheets
 *
 * Struktur Data: 1 baris = 1 peserta (Single = 1 baris, Bestie = 3 baris, Sirkel = 5 baris).
 * - Semua anggota dalam 1 paket berbagi Reg_ID, Referral_Aslab, dan Link_Bukti_Bayar yang sama.
 * - Kolom Total_Bayar diisi nominal penuh pada baris PIC (peserta ke-1) dan 0 pada baris Anggota
 *   agar penjumlahan =SUM(E:E) tetap akurat dan tidak terhitung ganda.
 *
 * Cara Setup / Update:
 * 1. Buka Google Spreadsheet -> Extensions -> Apps Script.
 * 2. Tempel seluruh kode ini lalu simpan.
 * 3. Jalankan fungsi setupSheets() sekali untuk memperbarui header tab "Pendaftaran" & rumus "Rekap_Aslab".
 * 4. Deploy -> Manage deployments -> ikon pensil (Edit) -> Version: New version -> Deploy
 *    (atau New deployment -> Web app -> Execute as: Me, Who has access: Anyone).
 * 5. Salin Web App URL ke .env.local (dan Environment Variables Netlify) sebagai GAS_WEBHOOK_URL.
 */

var DRIVE_FOLDER_NAME = "Bukti_Bayar_WSIR27";
var SHEET_PENDAFTARAN = "Pendaftaran";
var SHEET_REKAP_ASLAB = "Rekap_Aslab";

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var sheetPendaftaran = ss.getSheetByName(SHEET_PENDAFTARAN);
  if (!sheetPendaftaran) {
    sheetPendaftaran = ss.insertSheet(SHEET_PENDAFTARAN);
  }

  var headers = [
    "Timestamp",
    "Reg_ID",
    "Paket",
    "Peran",
    "Total_Bayar",
    "Metode_Bayar",
    "Referral_Aslab",
    "Nama_Peserta",
    "Prodi_Instansi",
    "NIM",
    "No_WA",
    "Email",
    "Link_Bukti_Bayar",
    "Status_Verifikasi",
  ];

  sheetPendaftaran.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheetPendaftaran.setFrozenRows(1);

  var sheetRekap = ss.getSheetByName(SHEET_REKAP_ASLAB);
  if (!sheetRekap) {
    sheetRekap = ss.insertSheet(SHEET_REKAP_ASLAB);
  }

  var rekapHeaders = [
    "Nama_Aslab",
    "Jumlah_Transaksi",
    "Total_Peserta_Terbawa",
    "Target_Minimal",
    "Status_Target",
  ];
  sheetRekap.getRange(1, 1, 1, rekapHeaders.length).setValues([rekapHeaders]);
  sheetRekap.setFrozenRows(1);

  var sampleAslab = [
    ["Aslab IR 23 — IR27-RAM"],
    ["Aslab IR 23 — IR27-JAH"],
    ["Aslab IR 23 — IR27-MIC"],
    ["Aslab IR 23 — IR27-BIN"],
    ["Aslab IR 23 — IR27-ZAH"],
    ["Aslab IR 23 — IR27-SUC"],
    ["Aslab IR 23 — IR27-HIL"],
    ["Aslab IR 23 — IR27-DAN"],
    ["Aslab IR 23 — IR27-ZUL"],
    ["Aslab IR 24 — IR27-JEN"],
    ["Aslab IR 24 — IR27-AZK"],
    ["Aslab IR 24 — IR27-JEP"],
    ["Aslab IR 24 — IR27-DAV"],
    ["Aslab IR 24 — IR27-ATH"],
    ["Aslab IR 24 — IR27-AIS"],
    ["Aslab IR 24 — IR27-ALE"],
    ["Aslab IR 24 — IR27-KAM"],
  ];
  sheetRekap.getRange(2, 1, sampleAslab.length, 1).setValues(sampleAslab);

  for (var row = 2; row <= sampleAslab.length + 1; row++) {
    // Hitung jumlah transaksi unik (hanya baris PIC)
    sheetRekap
      .getRange(row, 2)
      .setFormula(
        '=COUNTIFS(Pendaftaran!G:G, A' + row + ', Pendaftaran!D:D, "PIC")'
      );
    // Hitung total orang/peserta terbawa (1 baris = 1 peserta: Single=1, Bestie=3, Sirkel=5)
    sheetRekap
      .getRange(row, 3)
      .setFormula("=COUNTIF(Pendaftaran!G:G, A" + row + ")");
    sheetRekap.getRange(row, 4).setValue(3);
    sheetRekap
      .getRange(row, 5)
      .setFormula('=IF(C' + row + '>=D' + row + ', "TERCAPAI", "BELUM")');
  }
}

function getOrCreateProofFolder() {
  var folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_PENDAFTARAN);

    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName(SHEET_PENDAFTARAN);
    }

    var driveLink = "";
    if (payload.buktiBase64) {
      var folder = getOrCreateProofFolder();
      var decodedBytes = Utilities.base64Decode(payload.buktiBase64);
      var mimeType = payload.buktiMimeType || "image/jpeg";
      var fileName = payload.buktiFileName || payload.regId + "_bukti.jpg";
      var blob = Utilities.newBlob(decodedBytes, mimeType, fileName);
      var file = folder.createFile(blob);
      file.setSharing(
        DriveApp.Access.ANYONE_WITH_LINK,
        DriveApp.Permission.VIEW
      );
      driveLink = file.getUrl();
    }

    var participants =
      Array.isArray(payload.participants) && payload.participants.length > 0
        ? payload.participants
        : [
            {
              nama: payload.picNama || "",
              prodi: "",
              instansiLain: "",
              nim: "",
              whatsapp: payload.picWa || "",
              email: payload.picEmail || "",
            },
          ];

    var timestamp = payload.timestamp || new Date().toISOString();
    var regId = payload.regId || "";
    var paket = payload.paket || "";
    var totalBayar = Number(payload.totalBayar || 0);
    var metodeBayar = payload.metodeBayar || "";
    var referralAslab = payload.referralAslab || "";

    var rows = participants.map(function (p, idx) {
      var isPic = idx === 0;
      var prodiInstansi =
        p.prodi === "Umum / Instansi Lain"
          ? p.instansiLain || "Umum"
          : p.prodi || p.instansiLain || "-";
      var nimValue = p.nim ? "'" + String(p.nim) : "-";
      var waValue = p.whatsapp ? "'" + String(p.whatsapp) : "";

      return [
        timestamp,
        regId,
        paket,
        isPic ? "PIC" : "Anggota",
        isPic ? totalBayar : 0,
        metodeBayar,
        referralAslab,
        p.nama || "",
        prodiInstansi,
        nimValue,
        waValue,
        p.email || "",
        driveLink,
        "PENDING",
      ];
    });

    var startRow = sheet.getLastRow() + 1;
    sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        regId: regId,
        rowsInserted: rows.length,
        driveFileUrl: driveLink,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        ok: false,
        error: String(err),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
