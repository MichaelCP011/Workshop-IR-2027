export type TokenRole =
  | "positive"
  | "negative"
  | "sarcasm"
  | "negation"
  | "stopword"
  | "neutral";

export interface AnalyzedToken {
  raw: string;
  normalized: string;
  stem: string;
  role: TokenRole;
}

export interface SentimentAnalysisResult {
  input: string;
  label: "Positif" | "Negatif" | "Sarkasme" | "Netral";
  emotion: string;
  confidence: number;
  scores: {
    positif: number;
    negatif: number;
    sarkasme: number;
  };
  tokens: AnalyzedToken[];
  explanation: string;
}

export interface SampleSocialPost {
  id: string;
  label: string;
  source: string;
  text: string;
}

export const SAMPLE_POSTS: SampleSocialPost[] = [
  {
    id: "sarkasme-loading",
    label: "Sarkasme",
    source: "@netizen_kampus",
    text: "Keren banget aplikasinya, baru dibuka langsung force close dan nunggu loading 20 menit. Mantap jiwa!",
  },
  {
    id: "positif-colab",
    label: "Positif",
    source: "@mhs_sainsdata",
    text: "Materinya jelas dan langsung praktik di Google Colab, stemming Sastrawi jadi gampang dipahami buat pemula.",
  },
  {
    id: "negatif-sinyal",
    label: "Negatif",
    source: "@user_komplain",
    text: "Kecewa parah sama layanannya, jaringan putus terus dari pagi dan CS tidak respons sama sekali.",
  },
  {
    id: "sarkasme-antre",
    label: "Opini Campuran",
    source: "@review_jujur",
    text: "Fitur barunya sebenarnya membantu banget, tapi sayang sering lemot pas jam sibuk jadi agak kesel.",
  },
];

const SLANG_MAP: Record<string, string> = {
  bgt: "banget",
  bgtt: "banget",
  gk: "tidak",
  gak: "tidak",
  ga: "tidak",
  ngga: "tidak",
  nggak: "tidak",
  tdk: "tidak",
  yg: "yang",
  dgn: "dengan",
  utk: "untuk",
  buat: "untuk",
  bikin: "membuat",
  nunggu: "menunggu",
  lemot: "lambat",
  parah: "buruk",
  kesel: "kesal",
  gampang: "mudah",
  mantul: "mantap",
  bener: "benar",
  doang: "saja",
  pas: "saat",
  kalo: "kalau",
  kl: "kalau",
  tp: "tetapi",
  tapi: "tetapi",
  sama: "dengan",
  bgtu: "begitu",
  jd: "jadi",
  trs: "terus",
};

const STOPWORDS = new Set([
  "yang",
  "di",
  "ke",
  "dari",
  "dan",
  "ini",
  "itu",
  "untuk",
  "dengan",
  "pada",
  "adalah",
  "jadi",
  "saat",
  "baru",
  "saja",
  "sama",
  "sekali",
  "sebenarnya",
  "agak",
  "banget",
  "terus",
  "buat",
  "nya",
  "ya",
  "sih",
  "deh",
  "kok",
  "langsung",
  "sudah",
  "telah",
  "masih",
]);

const NEGATIONS = new Set(["tidak", "bukan", "belum", "jangan", "tanpa", "kurang"]);

const POSITIVE_ROOTS = new Set([
  "keren",
  "mantap",
  "bagus",
  "jelas",
  "mudah",
  "paham",
  "bantu",
  "membantu",
  "cepat",
  "suka",
  "puas",
  "hebat",
  "rapi",
  "stabil",
  "seru",
  "bermanfaat",
  "manfaat",
  "terbaik",
  "baik",
  "lancar",
  "ramah",
  "sukses",
  "jiwa",
  "praktis",
  "akurat",
  "recommended",
]);

const NEGATIVE_ROOTS = new Set([
  "kecewa",
  "buruk",
  "lambat",
  "lemot",
  "error",
  "gagal",
  "putus",
  "kesal",
  "marah",
  "parah",
  "jelek",
  "susah",
  "sulit",
  "force",
  "close",
  "crash",
  "bug",
  "telat",
  "macet",
  "padam",
  "rugi",
  "benci",
  "bohong",
  "hancur",
  "kacau",
  "sayang",
  "menunggu",
  "antre",
  "komplain",
  "sampah",
  "ribet",
  "bingung",
  "respons",
]);

const SARCASM_PHRASES = [
  "mantap jiwa",
  "hebat benar",
  "keren banget",
  "bagus banget",
  "luar biasa",
  "terima kasih banyak",
  "salut deh",
];

function lightIndonesianStem(word: string): string {
  if (word.length <= 4) return word;
  let stem = word;

  // Strip common Indonesian possessive/particle suffixes
  const suffixes = ["kannya", "annya", "nya", "lah", "kah", "kan", "an", "in"];
  for (const suffix of suffixes) {
    if (stem.length > suffix.length + 3 && stem.endsWith(suffix)) {
      stem = stem.slice(0, -suffix.length);
      break;
    }
  }

  // Strip common Indonesian prefixes (simplified Sastrawi preview)
  const prefixes = ["meng", "meny", "men", "mem", "me", "ber", "ter", "per", "di", "ke", "se"];
  for (const prefix of prefixes) {
    if (stem.length > prefix.length + 3 && stem.startsWith(prefix)) {
      const candidate = stem.slice(prefix.length);
      if (POSITIVE_ROOTS.has(candidate) || NEGATIVE_ROOTS.has(candidate)) {
        stem = candidate;
        break;
      }
      if (prefix === "di" || prefix === "ter" || prefix === "ber" || prefix === "mem") {
        stem = candidate;
        break;
      }
    }
  }

  return stem;
}

export function analyzeIndonesianSentiment(rawInput: string): SentimentAnalysisResult {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    return {
      input: "",
      label: "Netral",
      emotion: "Menunggu input teks",
      confidence: 0,
      scores: { positif: 0, negatif: 0, sarkasme: 0 },
      tokens: [],
      explanation: "Ketik komentar media sosial berbahasa Indonesia atau pilih contoh untuk melihat tokenisasi dan deteksi sentimen.",
    };
  }

  const lower = cleaned.toLowerCase();
  const rawMatches = cleaned.match(/[a-zA-Z0-9\u00C0-\u024F-]+/g) ?? [];

  let positiveHits = 0;
  let negativeHits = 0;
  let negationWindow = 0;
  let contrastWordSeen = false;

  const tokens: AnalyzedToken[] = rawMatches.slice(0, 28).map((raw) => {
    const lc = raw.toLowerCase();
    const normalized = SLANG_MAP[lc] ?? lc;
    const stem = lightIndonesianStem(normalized);

    if (normalized === "tetapi" || normalized === "namun" || normalized === "padahal") {
      contrastWordSeen = true;
    }

    if (NEGATIONS.has(normalized)) {
      negationWindow = 2;
      return { raw, normalized, stem, role: "negation" };
    }

    const isPositive = POSITIVE_ROOTS.has(normalized) || POSITIVE_ROOTS.has(stem);
    const isNegative = NEGATIVE_ROOTS.has(normalized) || NEGATIVE_ROOTS.has(stem);

    if (isPositive) {
      if (negationWindow > 0) {
        negativeHits += 1.3;
        negationWindow = 0;
        return { raw, normalized, stem, role: "negative" };
      }
      positiveHits += 1;
      negationWindow = Math.max(0, negationWindow - 1);
      return { raw, normalized, stem, role: "positive" };
    }

    if (isNegative) {
      if (negationWindow > 0) {
        if (normalized === "respons") {
          negativeHits += 1.4;
          negationWindow = 0;
          return { raw, normalized, stem, role: "negative" };
        }
        positiveHits += 0.7;
        negationWindow = 0;
        return { raw, normalized, stem, role: "positive" };
      }
      negativeHits += 1.15;
      negationWindow = Math.max(0, negationWindow - 1);
      return { raw, normalized, stem, role: "negative" };
    }

    negationWindow = Math.max(0, negationWindow - 1);

    if (STOPWORDS.has(normalized)) {
      return { raw, normalized, stem, role: "stopword" };
    }

    return { raw, normalized, stem, role: "neutral" };
  });

  const hasExclamation = cleaned.includes("!");
  const hasSarcasmPhrase = SARCASM_PHRASES.some((phrase) => lower.includes(phrase));
  const hasPolarConflict = positiveHits > 0 && negativeHits > 0;
  const isSarcastic =
    (hasPolarConflict && !contrastWordSeen && (hasSarcasmPhrase || hasExclamation || positiveHits >= 1.5)) ||
    (hasSarcasmPhrase && negativeHits > 0);

  if (isSarcastic) {
    for (const token of tokens) {
      if (token.role === "positive") {
        token.role = "sarcasm";
      }
    }
  }

  let posScore = 15;
  let negScore = 15;
  let sarScore = 10;

  if (isSarcastic) {
    sarScore = Math.min(94, Math.round(68 + negativeHits * 7 + (hasExclamation ? 6 : 0)));
    negScore = Math.max(4, Math.round((100 - sarScore) * 0.72));
    posScore = Math.max(2, 100 - sarScore - negScore);
  } else if (positiveHits > negativeHits) {
    posScore = Math.min(95, Math.round(64 + (positiveHits - negativeHits) * 10));
    negScore = Math.max(3, Math.round((100 - posScore) * (contrastWordSeen ? 0.78 : 0.45)));
    sarScore = Math.max(2, 100 - posScore - negScore);
  } else if (negativeHits > positiveHits) {
    negScore = Math.min(95, Math.round(62 + (negativeHits - positiveHits) * 10));
    sarScore = Math.max(3, Math.round((100 - negScore) * (hasPolarConflict ? 0.65 : 0.35)));
    posScore = Math.max(2, 100 - negScore - sarScore);
  } else if (positiveHits === 0 && negativeHits === 0) {
    posScore = 34;
    negScore = 33;
    sarScore = 33;
  } else {
    negScore = 48;
    posScore = 36;
    sarScore = 16;
  }

  let label: SentimentAnalysisResult["label"] = "Netral";
  let emotion = "Informatif / Netral";
  let confidence = 52;
  let explanation =
    "Tidak ditemukan kata bermuatan polaritas kuat; teks cenderung bersifat deskriptif atau netral.";

  if (isSarcastic) {
    label = "Sarkasme";
    emotion = "Ironis / Frustrasi";
    confidence = sarScore;
    explanation =
      "Pujian eksplisit muncul berdampingan dengan keluhan kegagalan sistem. Model lexicon polos sering salah melabeli kalimat ini sebagai positif.";
  } else if (positiveHits > negativeHits) {
    label = "Positif";
    emotion = contrastWordSeen ? "Apresiatif dengan Catatan" : "Antusias / Puas";
    confidence = posScore;
    explanation =
      "Kata berpolaritas positif mendominasi setelah case folding, normalisasi slang, dan pemetaan kata dasar (stemming).";
  } else if (negativeHits > positiveHits) {
    label = "Negatif";
    emotion = contrastWordSeen ? "Kecewa / Kritis" : "Kecewa / Komplain";
    confidence = negScore;
    explanation =
      "Terdeteksi kata keluhan atau negasi terhadap kualitas layanan; polaritas bergeser kuat ke sentimen negatif.";
  } else if (hasPolarConflict) {
    label = "Negatif";
    emotion = "Campuran (Cenderung Kritis)";
    confidence = negScore;
    explanation =
      "Terdapat klausa kontras ('tapi/tetapi') yang membalik pujian awal menjadi kritik utama di akhir kalimat.";
  }

  return {
    input: cleaned,
    label,
    emotion,
    confidence,
    scores: {
      positif: posScore,
      negatif: negScore,
      sarkasme: sarScore,
    },
    tokens,
    explanation,
  };
}
