"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Video } from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";
import { formatEventDate } from "@/lib/format";
import { HeroSentimentLab } from "./HeroSentimentLab";

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
}

function computeCountdown(targetIso: string): CountdownParts {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    ended: false,
  };
}

export function Hero() {
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => setCountdown(computeCountdown(EVENT_INFO.dateIso));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formattedDate = formatEventDate(EVENT_INFO.dateIso);

  const countdownUnits = [
    { label: "Hari", value: countdown ? String(countdown.days).padStart(2, "0") : "--" },
    { label: "Jam", value: countdown ? String(countdown.hours).padStart(2, "0") : "--" },
    { label: "Menit", value: countdown ? String(countdown.minutes).padStart(2, "0") : "--" },
    { label: "Detik", value: countdown ? String(countdown.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <section className="relative border-b border-[#262626] bg-void text-[#f4f4f1]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:py-20">
        {/* Left Split */}
        <div className="hero-reveal min-w-0 lg:col-span-6">
          <h1 className="font-display text-[clamp(1.75rem,6.2vw,4rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#f4f4f1]">
            {EVENT_INFO.themeTitle}
          </h1>

          <p className="mt-3 font-display text-base font-semibold text-[#d8d8d2] sm:mt-4 sm:text-xl">
            “{EVENT_INFO.themeQuote}”
          </p>

          <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-[#a7a7a7] sm:mt-2.5 sm:text-base">
            {EVENT_INFO.themeSubtitle}.
          </p>

          {/* Compact Event Specs */}
          <dl className="mt-6 grid grid-cols-1 gap-px border border-[#2c2c2c] bg-[#2c2c2c] sm:mt-7 sm:grid-cols-3">
            <div className="min-w-0 bg-[#0d0d0d] px-3.5 py-3 sm:px-4 sm:py-3.5">
              <dt className="flex items-center gap-2 text-xs text-[#a7a7a7]">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#76b900]" aria-hidden="true" />
                <span>Tanggal</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#f4f4f1] sm:mt-1.5">
                {formattedDate}
              </dd>
            </div>
            <div className="min-w-0 bg-[#0d0d0d] px-3.5 py-3 sm:px-4 sm:py-3.5">
              <dt className="flex items-center gap-2 text-xs text-[#a7a7a7]">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#76b900]" aria-hidden="true" />
                <span>Waktu</span>
              </dt>
              <dd className="mt-1 font-mono text-sm font-medium text-[#f4f4f1] tabular-nums sm:mt-1.5">
                {EVENT_INFO.timeRange}
              </dd>
            </div>
            <div className="min-w-0 bg-[#0d0d0d] px-3.5 py-3 sm:px-4 sm:py-3.5">
              <dt className="flex items-center gap-2 text-xs text-[#a7a7a7]">
                <Video className="h-3.5 w-3.5 shrink-0 text-[#76b900]" aria-hidden="true" />
                <span>Platform</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#f4f4f1] sm:mt-1.5">
                Zoom Meetings
              </dd>
            </div>
          </dl>

          {/* Countdown */}
          <div className="mt-5 sm:mt-6">
            <div
              className="grid grid-cols-4 gap-1.5 sm:gap-2"
              aria-label="Hitung mundur menuju Workshop Lab IR 2027"
            >
              {countdownUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="min-w-0 border border-[#2e2e2e] bg-[#141414] px-1.5 py-2.5 text-center sm:px-3 sm:py-3"
                >
                  <div className="font-mono text-xl font-semibold text-[#f4f4f1] tabular-nums sm:text-2xl lg:text-3xl">
                    {unit.value}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#a7a7a7] sm:mt-1 sm:text-xs">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTAs */}
          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
            <Link
              href="/register"
              className="btn-nvidia-dark w-full px-6 py-3 text-sm sm:w-auto sm:px-7"
            >
              Daftar Sekarang
            </Link>
            <a
              href="#rundown"
              className="btn-ghost-dark w-full px-6 py-3 text-sm sm:w-auto"
            >
              Lihat Rundown
            </a>
          </div>
        </div>

        {/* Right Split */}
        <div className="min-w-0 lg:col-span-6">
          <HeroSentimentLab />
        </div>
      </div>
    </section>
  );
}
