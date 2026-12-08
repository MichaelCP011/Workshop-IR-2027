/**
 * Google Apps Script Web App — Workshop Laboratorium Information Retrieval 2027
 * Arsitektur Zero-Cost: Next.js API Route -> GAS Web App -> Google Drive (Bukti Bayar) + Google Sheets
 *
 * Cara Setup:
 * 1. Buat Google Spreadsheet baru.
 * 2. Buka Extensions -> Apps Script, tempel seluruh kode ini lalu simpan.
 * 3. Jalankan fungsi setupSheets() sekali untuk membuat tab "Pendaftaran" dan "Rekap_Aslab".
 * 4. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Salin Web App URL ke .env.local pada proyek Next.js sebagai GAS_WEBHOOK_URL.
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
    "Jumlah_Peserta",
    "Total_Bayar",
    "Metode_Bayar",
    "Referral_Aslab",
    "PIC_Nama",
    "PIC_WA",
    "PIC_Email",
    "Detail_Peserta",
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
    sheetRekap
      .getRange(row, 2)
      .setFormula("=COUNTIF(Pendaftaran!G:G, A" + row + ")");
    sheetRekap
      .getRange(row, 3)
      .setFormula("=SUMIF(Pendaftaran!G:G, A" + row + ", Pendaftaran!D:D)");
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
  try {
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

    sheet.appendRow([
      payload.timestamp || new Date().toISOString(),
      payload.regId || "",
      payload.paket || "",
      Number(payload.jumlahPeserta || 1),
      Number(payload.totalBayar || 0),
      payload.metodeBayar || "",
      payload.referralAslab || "",
      payload.picNama || "",
      "'" + String(payload.picWa || ""),
      payload.picEmail || "",
      payload.detailPeserta || "",
      driveLink,
      "PENDING",
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        regId: payload.regId,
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
  }
}
