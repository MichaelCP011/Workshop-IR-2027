export interface CompressedImageResult {
  dataUrl: string;
  base64: string;
  mimeType: "image/jpeg";
  fileName: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png"]);
const MAX_SOURCE_BYTES = 12 * 1024 * 1024; // 12 MB safety ceiling before canvas resize
const TARGET_MAX_BYTES = 295 * 1024; // < 300 KB target per Blueprint.md

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(",");
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  return Math.ceil((base64.length * 3) / 4);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("File gambar tidak dapat dibaca. Pastikan format JPG atau PNG valid."));
    };
    img.src = objectUrl;
  });
}

export async function compressPaymentProof(file: File): Promise<CompressedImageResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Format file tidak didukung. Gunakan gambar JPG, JPEG, atau PNG.");
  }

  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error("Ukuran file melebihi 12 MB. Pilih tangkapan layar bukti transfer yang lebih ringan.");
  }

  const img = await loadImage(file);
  let maxDim = 1280;
  let quality = 0.84;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser tidak mendukung HTML5 Canvas untuk kompresi gambar.");
  }

  let dataUrl = "";
  let outWidth = img.naturalWidth;
  let outHeight = img.naturalHeight;

  for (let attempt = 0; attempt < 8; attempt++) {
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    outWidth = Math.max(1, Math.round(img.naturalWidth * scale));
    outHeight = Math.max(1, Math.round(img.naturalHeight * scale));

    canvas.width = outWidth;
    canvas.height = outHeight;

    // White matte underneath transparent PNG receipts so JPEG stays crisp
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, outWidth, outHeight);
    ctx.drawImage(img, 0, 0, outWidth, outHeight);

    dataUrl = canvas.toDataURL("image/jpeg", quality);
    const byteSize = estimateBase64Bytes(dataUrl);

    if (byteSize <= TARGET_MAX_BYTES) {
      break;
    }

    if (quality > 0.52) {
      quality -= 0.1;
    } else {
      maxDim = Math.round(maxDim * 0.8);
      quality = 0.65;
    }
  }

  const compressedBytes = estimateBase64Bytes(dataUrl);
  const commaIdx = dataUrl.indexOf(",");
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const cleanBaseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");

  return {
    dataUrl,
    base64,
    mimeType: "image/jpeg",
    fileName: `${cleanBaseName || "bukti_bayar"}.jpg`,
    originalBytes: file.size,
    compressedBytes,
    width: outWidth,
    height: outHeight,
  };
}
