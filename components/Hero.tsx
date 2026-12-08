"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { EVENT_INFO, SPEAKER_INFO } from "@/lib/constants";
import { formatEventDate } from "@/lib/format";

/**
 * Hero — mengikuti desain Figma "Website Desktop" (kanvas 1920×1080) dan
 * "Website Mobile" (kanvas 390×1065). Semua posisi memakai satuan --u
 * (1 px desain = 1u), jadi tampilan selalu proporsional dengan desainnya.
 */

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(targetIso: string): CountdownParts {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const u = (n: number) => `calc(${n} * var(--u))`;
/** Ukuran font: mengikuti desain, tapi tidak lebih kecil dari `min` px agar tetap terbaca. */
const fs = (n: number, min = 0) => (min ? `max(${min}px, ${u(n)})` : u(n));

const GRADIENT_TEXT: CSSProperties = {
  backgroundImage: "linear-gradient(90deg, #6feb35, #b5f697, #6feb35)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

const SOFT_SHADOW = "0 2px 10px rgba(0, 30, 40, 0.28)";

/** Kotak mutlak pada kanvas desain. */
function Box({
  x,
  y,
  w,
  h,
  right,
  className = "",
  style,
  children,
  ...rest
}: {
  x?: number;
  y: number;
  w?: number;
  h?: number;
  /** jarak dari tepi kanan kanvas (bukan x) */
  right?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  "data-reveal"?: string | boolean;
}) {
  return (
    <div
      {...rest}
      className={`absolute ${className}`}
      style={{
        top: u(y),
        ...(x !== undefined ? { left: u(x) } : {}),
        ...(right !== undefined ? { right: u(right) } : {}),
        ...(w !== undefined ? { width: u(w) } : {}),
        ...(h !== undefined ? { height: u(h) } : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Teks satu baris yang diposisikan lewat garis dasar (baseline), supaya cocok
 * dengan Figma. Lexend: ascent 1.0em, descent 0.25em.
 */
function Line({
  x,
  right,
  base,
  size,
  lh = 1.2,
  min = 0,
  className = "",
  style,
  children,
  ...rest
}: {
  x?: number;
  right?: number;
  base: number;
  size: number;
  lh?: number;
  min?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  "data-reveal"?: string | boolean;
}) {
  return (
    <div
      {...rest}
      className={`absolute font-sans whitespace-nowrap ${className}`}
      style={{
        top: u(base - size * (lh / 2 + 0.375)),
        ...(x !== undefined ? { left: u(x) } : {}),
        ...(right !== undefined ? { right: u(right), textAlign: "right" } : {}),
        fontSize: fs(size, min),
        lineHeight: lh,
        textShadow: SOFT_SHADOW,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Glass({
  x,
  y,
  w,
  h,
  src,
  children,
  ...rest
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  /** latar kaca hasil ekspor dari Figma (public/images/glass) */
  src: string;
  children?: ReactNode;
  "data-reveal"?: string | boolean;
}) {
  return (
    <Box x={x} y={y} w={w} h={h} {...rest}>
      <img
        aria-hidden="true"
        alt=""
        src={src}
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      />
      <div className="relative h-full w-full">{children}</div>
    </Box>
  );
}

function VideoIcon({ size }: { size: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex items-center justify-center rounded-full bg-neon text-mint"
      style={{ width: u(size), height: u(size) }}
    >
      <svg viewBox="0 0 34 20" style={{ width: u(size * 0.54) }} fill="currentColor">
        <rect x="0" y="0" width="21" height="20" rx="5" />
        <path d="M24 7.5 31.6 1.8C32.6 1.1 34 1.8 34 3v14c0 1.2-1.4 1.9-2.4 1.2L24 12.5z" />
      </svg>
    </span>
  );
}

/** Foto pemateri di kanvas mobile (dipakai ulang di dalam tiap garis kaca). */
const MOBILE_PHOTO: CSSProperties = {
  left: u(83.5),
  top: u(386),
  width: u(223),
  filter: "drop-shadow(0 10px 24px rgba(0,20,30,0.35))",
};

/**
 * Garis kaca mobile (garis 40 px, digeser ke bahu kanan): tiap garis menampilkan ulang
 * cahaya + foto di belakangnya dengan sedikit pergeseran, lalu diberi gradasi
 * terang di tepi kiri dan gelap di kanan, sehingga tampak seperti pantulan kaca
 * bergalur (fluted glass).
 */
function MobileGlassStrips() {
  const x0 = 252; // mulai di bahu kanan pemateri, tidak mengenai wajah
  const width = 40;
  return (
    <div data-reveal aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="absolute inset-y-0 overflow-hidden"
          style={{ left: u(x0 + i * width), width: u(width), backgroundColor: "#0a3040" }}
        >
          <div
            className="absolute"
            style={{ left: u(-(x0 + i * width) + 6), top: 0, width: u(390), height: u(1065) }}
          >
            <MobileGlow />
            <img
              alt=""
              src="/images/pemateri.webp"
              width={1000}
              height={1372}
              draggable={false}
              className="absolute block h-auto select-none"
              style={{ ...MOBILE_PHOTO, maxWidth: "none" }}
            />
          </div>
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 28%, rgba(0,20,32,0.12) 60%, rgba(0,20,32,0.42) 100%)",
              boxShadow: "inset 1px 0 0 rgba(255,255,255,0.16)",
            }}
          />
        </div>
      ))}
    </div>
  );
}

/** Cahaya teal mobile + bayangan bawah, dari gambar latar Figma. */
function MobileGlow() {
  return (
    <>
      <img
        alt=""
        src="/images/bg/background-ws.webp"
        width={1920}
        height={1080}
        draggable={false}
        className="pointer-events-none absolute select-none"
        style={{
          maxWidth: "none",
          width: u(580),
          height: u(326),
          left: u(195 - 290),
          top: u(545 - 163),
          WebkitMaskImage: `radial-gradient(circle ${u(175)} at 50% 50%, #000 62%, transparent 100%)`,
          maskImage: `radial-gradient(circle ${u(175)} at 50% 50%, #000 62%, transparent 100%)`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{
          height: u(260),
          background: "linear-gradient(180deg, transparent 0%, rgba(5,34,46,0.85) 100%)",
        }}
      />
    </>
  );
}

/** Latar dari Figma ("BACKGROUND WS"): cahaya teal + garis kaca vertikal. */
function Background({ mobile }: { mobile?: boolean }) {
  if (!mobile) {
    return (
      <img
        aria-hidden="true"
        alt=""
        src="/images/bg/background-ws.webp"
        width={1920}
        height={1080}
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      />
    );
  }
  // Mobile: cahaya dari latar yang sama, diperkecil dan dipudarkan di tepinya.
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <MobileGlow />
    </div>
  );
}

/** Tombol utama: teks hijau lime (gradien seperti "Minggu"), menyala saat di-hover. */
const CTA_BUTTON =
  "group flex items-center justify-center border border-transparent bg-white/[0.16] backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 hover:border-neon hover:bg-neon/[0.14] hover:shadow-[0_0_26px_rgba(111,235,53,0.55),inset_0_0_16px_rgba(111,235,53,0.22)] focus-visible:border-neon focus-visible:shadow-[0_0_26px_rgba(111,235,53,0.55)] focus-visible:outline-2 focus-visible:outline-neon";

function CtaLabel({ children }: { children: ReactNode }) {
  return (
    <span
      className="font-semibold transition-[filter] duration-200 group-hover:[filter:drop-shadow(0_0_8px_rgba(111,235,53,0.85))] group-focus-visible:[filter:drop-shadow(0_0_8px_rgba(111,235,53,0.85))]"
      style={GRADIENT_TEXT}
    >
      {children}
    </span>
  );
}

const GLASS_BUTTON =
  "flex items-center justify-center bg-white/[0.16] text-white backdrop-blur-md transition-colors duration-200 hover:bg-white/[0.26] focus-visible:outline-2 focus-visible:outline-neon";

export function Hero() {
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => setCountdown(computeCountdown(EVENT_INFO.dateIso));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formattedDate = formatEventDate(EVENT_INFO.dateIso);
  const [weekday, ...dateRest] = formattedDate.split(", ");
  const dateText = dateRest.join(", ") || formattedDate;

  // Nama pemateri dua baris, seperti desain: "Irfan Chairur / Rachman, S.Kom."
  const speakerWords = SPEAKER_INFO.name.split(" ");
  const speakerLine1 = speakerWords.slice(0, 2).join(" ");
  const speakerLine2 = speakerWords.slice(2).join(" ");

  // "Teaching Machines to READ Between the Lines" → ["Teaching Machines to", "Between the Lines"]
  const quoteParts = EVENT_INFO.themeQuote.split(" READ ");
  const quoteTop = quoteParts.length === 2 ? quoteParts[0] : EVENT_INFO.themeQuote;
  const quoteBottom = quoteParts.length === 2 ? quoteParts[1] : "";

  const pad = (n: number | undefined) => (n === undefined ? "--" : String(n).padStart(2, "0"));
  const units = [
    { label: "Hari", value: pad(countdown?.days) },
    { label: "Jam", value: pad(countdown?.hours) },
    { label: "Menit", value: pad(countdown?.minutes) },
    { label: "Detik", value: pad(countdown?.seconds) },
  ];

  const acronym = (
    <>
      <span className="text-neon">R</span>ecognizing
    </>
  );

  return (
    <section
      data-hero
      className="relative overflow-hidden border-b border-navy-3 bg-void text-white [container-type:inline-size]"
    >
      {/* ═════════════ DESKTOP (kanvas 1920×1080) ═════════════ */}
      <div
        className="relative mx-auto hidden xl:block"
        style={
          {
            "--u": "calc(100cqw / 1920)",
            height: "calc(1080 * var(--u))",
          } as CSSProperties
        }
      >
        <Background />

        <img
          data-reveal="photo"
          src="/images/pemateri.webp"
          alt={`Foto pemateri ${SPEAKER_INFO.name}`}
          width={1000}
          height={1372}
          fetchPriority="high"
          className="absolute block h-auto"
          style={{
            left: u(690),
            top: u(109),
            width: u(700),
            filter: "drop-shadow(0 20px 40px rgba(0,20,30,0.35))",
          }}
        />

        {/* Blok judul */}
        <Box data-reveal x={80} y={172} h={38}>
          <span
            className="absolute left-0 top-0 bg-neon"
            style={{ width: u(5), height: u(38) }}
          />
        </Box>
        <Line data-reveal x={97} base={199} size={24} className="font-semibold">
          {EVENT_INFO.themeTitle}
        </Line>

        <h1>
          <Line data-reveal x={84} base={279} size={50.4} className="font-medium">
            {quoteTop}
          </Line>
          <Line
            data-reveal="read"
            x={70}
            base={435}
            size={196}
            lh={1}
            className="z-10 font-extrabold"
            style={{ textShadow: "0 6px 30px rgba(0,30,40,0.25)" }}
          >
            READ
          </Line>
          {quoteBottom && (
            <Box data-reveal x={86} y={451} w={534} h={73}>
              <div
                className="glow-pill flex h-full w-full items-center justify-center bg-neon font-sans font-semibold text-white"
                style={{ borderRadius: u(20), fontSize: u(44.8) }}
              >
                {quoteBottom}
              </div>
            </Box>
          )}
        </h1>
        <img
          data-reveal="shine"
          aria-hidden="true"
          src="/images/glow-shine.png"
          alt=""
          className="pointer-events-none absolute z-20"
          style={{ left: u(516), top: u(212), width: u(189), height: u(189) }}
        />

        <Line data-reveal x={84} base={578} size={33.6} lh={1.16} className="font-medium">
          {acronym}
        </Line>
        <Line data-reveal x={84} base={617} size={33.6} lh={1.16} className="font-medium">
          <span className="text-neon">E</span>motion, <span className="text-neon">A</span>ttitude
        </Line>
        <Line data-reveal x={393} base={612} size={89.6} lh={1.16} className="font-normal">
          &amp;
        </Line>
        <Line data-reveal x={478} base={578} size={33.6} lh={1.16} className="font-medium">
          <span className="text-neon">D</span>ouble -
        </Line>
        <Line data-reveal x={478} base={617} size={33.6} lh={1.16} className="font-medium">
          meaning
        </Line>

        <Box data-reveal x={81} y={707} w={266} h={60}>
          <Link
            href="/register"
            className={`${CTA_BUTTON} h-full w-full`}
            style={{ borderRadius: u(20), fontSize: fs(20, 14) }}
          >
            <CtaLabel>Daftar Sekarang</CtaLabel>
          </Link>
        </Box>
        <Box data-reveal x={360} y={707} w={266} h={60}>
          <a
            href="#rundown"
            className={`${GLASS_BUTTON} h-full w-full`}
            style={{ borderRadius: u(20), fontSize: fs(20, 14) }}
          >
            Lihat Rundown
          </a>
        </Box>

        {/* Nama pemateri */}
        <Line data-reveal right={1920 - 1125} base={850} size={38} lh={1.3} className="font-signature">
          {speakerLine1}
        </Line>
        <Line data-reveal right={1920 - 1125} base={899} size={38} lh={1.3} className="font-signature">
          {speakerLine2}
        </Line>
        <Line data-reveal right={1920 - 1118} base={956} size={27.3} min={14} className="font-semibold">
          {SPEAKER_INFO.role}
        </Line>
        <Line data-reveal right={1920 - 1118} base={985} size={22} min={12} className="font-light">
          {SPEAKER_INFO.organization}
        </Line>

        {/* Kartu kanan */}
        <Glass data-reveal x={1480} y={177} w={340} h={185} src="/images/glass/rectangle-46.png">
          <div className="flex h-full flex-col items-center">
            <div
              className="font-sans font-medium"
              style={{ ...GRADIENT_TEXT, fontSize: fs(32.4, 18), marginTop: u(22), lineHeight: 1.2 }}
            >
              {weekday}
            </div>
            <div className="font-sans font-light" style={{ fontSize: fs(25.2, 14), marginTop: u(6) }}>
              {dateText}
            </div>
            <div
              className="mt-auto flex items-center justify-center rounded-full border border-white/25 bg-white/[0.14] font-sans font-light"
              style={{ width: u(258), height: u(47.7), marginBottom: u(28), fontSize: fs(21.6, 12) }}
            >
              08.00 WIB - Selesai
            </div>
          </div>
        </Glass>

        <Glass data-reveal x={1480} y={382} w={340} h={86} src="/images/glass/rectangle-47.png">
          <div className="flex h-full items-center justify-between" style={{ padding: `0 ${u(30)} 0 ${u(50)}` }}>
            <span className="font-sans font-medium" style={{ fontSize: fs(21.6, 13), lineHeight: 1.25 }}>
              Online Zoom
              <br />
              Meetings
            </span>
            <VideoIcon size={63} />
          </div>
        </Glass>

        <Glass data-reveal x={1480} y={488} w={340} h={165} src="/images/glass/rectangle-51.png">
          <div style={{ padding: `${u(18)} ${u(40)}` }}>
            <div className="font-sans font-bold" style={{ ...GRADIENT_TEXT, fontSize: fs(28.8, 16) }}>
              BENEFIT
            </div>
            <div className="font-sans" style={{ fontSize: fs(19.8, 12), lineHeight: 1.27 }}>
              Hardskill Certificate, Relation to PLN Icon Plus, Doorprize
            </div>
          </div>
        </Glass>

        <Glass data-reveal x={1480} y={673} w={340} h={94} src="/images/glass/rectangle-52.png">
          <div className="grid h-full grid-cols-4 items-center text-center" style={{ padding: `0 ${u(14)}` }}>
            {units.map((unit) => (
              <div key={unit.label}>
                <div
                  className="font-sans font-bold tabular-nums"
                  style={{ ...GRADIENT_TEXT, fontSize: fs(32, 18), lineHeight: 1.2 }}
                >
                  {unit.value}
                </div>
                <div className="font-sans" style={{ fontSize: fs(14, 11), color: "#c3c3c3" }}>
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        </Glass>
      </div>

      {/* ═════════════ MOBILE / TABLET (kanvas 390×1065) ═════════════ */}
      <div
        className="relative mx-auto overflow-hidden xl:hidden"
        style={
          {
            "--u": "calc(min(100cqw, 560px) / 390)",
            width: "calc(390 * var(--u))",
            // 56u bagian atas kanvas dipotong supaya isi hero naik lebih dekat ke navbar
            height: "calc((1065 - 56) * var(--u))",
          } as CSSProperties
        }
      >
        <div
          className="absolute left-0"
          style={{ top: "calc(-56 * var(--u))", width: "calc(390 * var(--u))", height: "calc(1065 * var(--u))" }}
        >
        <Background mobile />

        <img
          data-reveal="photo"
          src="/images/pemateri.webp"
          alt={`Foto pemateri ${SPEAKER_INFO.name}`}
          width={1000}
          height={1372}
          fetchPriority="high"
          className="absolute block h-auto"
          style={MOBILE_PHOTO}
        />
        <MobileGlassStrips />

        <Box data-reveal x={45} y={91} h={15}>
          <span className="absolute left-0 top-0 bg-neon" style={{ width: u(3), height: u(16) }} />
        </Box>
        <Line data-reveal x={55} base={102} size={12} className="font-semibold">
          {EVENT_INFO.themeTitle}
        </Line>

        <h1>
          <Line data-reveal x={45} base={160} size={28} className="font-medium">
            {quoteTop}
          </Line>
          <Line
            data-reveal="read"
            x={42}
            base={247}
            size={110}
            lh={1}
            className="z-10 font-extrabold"
            style={{ textShadow: "0 4px 20px rgba(0,30,40,0.25)" }}
          >
            READ
          </Line>
          {quoteBottom && (
            <Box data-reveal x={45} y={252} w={299} h={41}>
              <div
                className="glow-pill flex h-full w-full items-center justify-center bg-neon font-sans font-semibold text-white"
                style={{ borderRadius: u(12), fontSize: u(26) }}
              >
                {quoteBottom}
              </div>
            </Box>
          )}
        </h1>
        <img
          data-reveal="shine"
          aria-hidden="true"
          src="/images/glow-shine.png"
          alt=""
          className="pointer-events-none absolute z-20"
          style={{ left: u(294), top: u(135), width: u(88), height: u(88) }}
        />

        <Line data-reveal x={45} base={325} size={16} lh={1.16} min={12} className="font-medium">
          {acronym}
        </Line>
        <Line data-reveal x={45} base={344} size={16} lh={1.16} min={12} className="font-medium">
          <span className="text-neon">E</span>motion, <span className="text-neon">A</span>ttitude
        </Line>
        <Line data-reveal x={215} base={343} size={40} lh={1.16} className="font-normal">
          &amp;
        </Line>
        <Line data-reveal x={275} base={325} size={16} lh={1.16} min={12} className="font-medium">
          <span className="text-neon">D</span>ouble -
        </Line>
        <Line data-reveal x={275} base={344} size={16} lh={1.16} min={12} className="font-medium">
          meaning
        </Line>

        <Line data-reveal right={390 - 280} base={601} size={18} lh={1.3} className="font-signature">
          {speakerLine1}
        </Line>
        <Line data-reveal right={390 - 280} base={620} size={18} lh={1.3} className="font-signature">
          {speakerLine2}
        </Line>
        <Line data-reveal right={390 - 279} base={646} size={16} min={12} className="font-semibold">
          {SPEAKER_INFO.role}
        </Line>
        <Line data-reveal right={390 - 279} base={662} size={12} min={10} className="font-light">
          {SPEAKER_INFO.organization}
        </Line>

        {/* Kartu tanggal + Zoom */}
        <Glass data-reveal x={20} y={697} w={185} h={170} src="/images/glass/rectangle-46-2.png">
          <div className="flex h-full flex-col items-center">
            <div
              className="font-sans font-medium"
              style={{ ...GRADIENT_TEXT, fontSize: fs(22), marginTop: u(6), lineHeight: 1.2 }}
            >
              {weekday}
            </div>
            <div className="font-sans font-light" style={{ fontSize: fs(16) }}>
              {dateText}
            </div>
            <div
              className="flex items-center justify-center rounded-full border border-white/25 bg-white/[0.14] font-sans font-light"
              style={{ width: u(160), height: u(29), marginTop: u(6), fontSize: fs(14) }}
            >
              08.00 WIB - Selesai
            </div>
            <div
              className="flex w-full items-center justify-between"
              style={{ padding: `0 ${u(13)} 0 ${u(12)}`, marginTop: u(14) }}
            >
              <span className="font-sans font-medium" style={{ fontSize: fs(16), lineHeight: 1.25 }}>
                Online Zoom
                <br />
                Meetings
              </span>
              <VideoIcon size={42} />
            </div>
          </div>
        </Glass>

        <Glass data-reveal x={212} y={697} w={158} h={126} src="/images/glass/rectangle-51-2.png">
          <div style={{ padding: `${u(8)} ${u(14)}` }}>
            <div className="font-sans font-bold" style={{ ...GRADIENT_TEXT, fontSize: fs(22), lineHeight: 1.3 }}>
              BENEFIT
            </div>
            <div className="font-sans" style={{ fontSize: fs(12), lineHeight: 1.49, marginTop: u(4) }}>
              Hardskill Certificate, Relation to PLN Icon Plus, Doorprize
            </div>
          </div>
        </Glass>

        {/* Hitung mundur: satu bentuk (kartu + tab "COUNTDOWN") dari Figma */}
        <Glass data-reveal x={20} y={833} w={350} h={108.5} src="/images/glass/union.png">
          <div
            className="absolute flex items-start justify-center font-sans font-bold"
            style={{ ...GRADIENT_TEXT, left: u(192), width: u(158), top: u(12), fontSize: fs(16, 12), lineHeight: 1.2 }}
          >
            COUNTDOWN
          </div>
          <div
            className="absolute grid grid-cols-4 items-center text-center"
            style={{ left: 0, right: 0, top: u(46), height: u(62), padding: `0 ${u(10)}` }}
          >
            {units.map((unit) => (
              <div key={unit.label}>
                <div
                  className="font-sans font-bold tabular-nums"
                  style={{ ...GRADIENT_TEXT, fontSize: fs(26), lineHeight: 1.25 }}
                >
                  {unit.value}
                </div>
                <div className="font-sans" style={{ fontSize: fs(10, 10), color: "#c3c3c3" }}>
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        </Glass>

        <Box data-reveal x={20} y={953} w={350} h={38}>
          <Link
            href="/register"
            className={`${CTA_BUTTON} h-full w-full`}
            style={{ borderRadius: u(12), fontSize: fs(14) }}
          >
            <CtaLabel>Daftar Sekarang</CtaLabel>
          </Link>
        </Box>
        <Box data-reveal x={20} y={1003} w={350} h={38}>
          <a
            href="#rundown"
            className={`${GLASS_BUTTON} h-full w-full`}
            style={{ borderRadius: u(12), fontSize: fs(14) }}
          >
            Lihat Rundown
          </a>
        </Box>
        </div>
      </div>
    </section>
  );
}
