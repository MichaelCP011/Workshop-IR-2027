import {
  Brain,
  CalendarDays,
  Code,
  Filter,
  GraduationCap,
  Languages,
  Timer,
  Video,
  type LucideIcon,
} from "lucide-react";
import { ABOUT_WORKSHOP, EVENT_INFO } from "@/lib/constants";

const LEARN_ICONS: LucideIcon[] = [Brain, Languages, Filter, Code];
const FACT_ICONS: LucideIcon[] = [CalendarDays, Video, Timer];

export function AboutWorkshop() {
  return (
    <div className="flex min-w-0 flex-col">
      <div data-reveal className="flex items-center gap-3">
        <span aria-hidden="true" className="h-0.5 w-8 bg-neon" />
        <span className="font-sans text-xs font-semibold tracking-[0.14em] text-neon-soft uppercase">
          Tentang Workshop
        </span>
      </div>

      <h2
        data-reveal
        className="mt-4 font-sans text-[1.75rem] leading-[1.15] font-bold tracking-[-0.02em] text-white sm:text-[2.1rem] lg:text-[2.4rem]"
      >
        {ABOUT_WORKSHOP.headline}
      </h2>

      <p
        data-reveal
        className="mt-4 text-sm leading-relaxed text-mint-soft sm:text-base"
      >
        {ABOUT_WORKSHOP.summary}
      </p>

      {/* Fakta singkat */}
      <ul data-reveal className="glass mt-6 divide-y divide-navy-3 px-4">
        {ABOUT_WORKSHOP.facts.map((fact, idx) => {
          const Icon = FACT_ICONS[idx];
          return (
            <li key={fact.label} className="flex items-center gap-3.5 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-navy-1 text-neon-soft">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 text-xs whitespace-nowrap text-muted">{fact.label}</span>
              <span className="max-w-[65%] text-right text-sm leading-snug font-semibold text-white">
                {fact.value}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Yang dipelajari */}
      <h3
        data-reveal
        className="mt-8 font-sans text-sm font-bold text-white"
      >
        Yang akan Anda pelajari
      </h3>
      <ul className="mt-3 space-y-3">
        {ABOUT_WORKSHOP.learn.map((item, idx) => {
          const Icon = LEARN_ICONS[idx];
          return (
            <li key={item.title} data-reveal className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-navy-4 bg-navy-2 text-neon">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-white">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">
                  {item.detail}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      {/* Untuk siapa */}
      <div data-reveal className="mt-8">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <GraduationCap className="h-4 w-4 text-neon" aria-hidden="true" />
          <span>Untuk siapa?</span>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {EVENT_INFO.targetAudience.map((aud) => (
            <li
              key={aud}
              className="rounded-full border border-navy-4 bg-navy-2 px-3 py-1 text-xs text-mint-soft"
            >
              {aud}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
