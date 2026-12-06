import { Clock } from "lucide-react";
import { EVENT_INFO, RUNDOWN_ITEMS } from "@/lib/constants";
import { formatEventDate } from "@/lib/format";

export function RundownTimeline() {
  const formattedDate = formatEventDate(EVENT_INFO.dateIso);

  return (
    <section
      id="rundown"
      className="border-b border-mint-soft bg-paper text-ink"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div data-reveal className="mb-7 flex flex-col justify-between gap-1.5 sm:mb-9 sm:flex-row sm:items-end">
          <h2 className="font-display text-[1.4rem] leading-[1.16] font-bold text-ink sm:text-[1.95rem] lg:text-[2.5rem]">
            Rundown Inti
          </h2>
          <p className="font-mono text-xs font-medium text-ink-muted tabular-nums sm:text-sm">
            {formattedDate}, {EVENT_INFO.timeRange}
          </p>
        </div>

        <ol className="divide-y divide-mint-soft border-y-2 border-y-ink">
          {RUNDOWN_ITEMS.map((item) => {
            const isCore = Boolean(item.tag);
            return (
              <li
                key={item.id}
                data-reveal
                className={`grid grid-cols-1 items-center gap-1.5 py-4 sm:py-5 md:grid-cols-12 md:gap-6 ${
                  isCore
                    ? "border-l-[3px] border-l-neon bg-mint px-3.5 sm:px-5"
                    : "px-2 sm:px-3"
                }`}
              >
                <div className="flex items-center justify-between gap-2 md:col-span-4 md:justify-start">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-ink tabular-nums sm:gap-2 sm:text-sm">
                    <Clock
                      className="h-3.5 w-3.5 shrink-0 text-neon-ink"
                      aria-hidden="true"
                    />
                    <span>{item.time}</span>
                  </div>
                  <span className="font-mono text-xs text-ink-muted tabular-nums md:hidden">
                    {item.duration}
                  </span>
                </div>

                <div className="flex min-w-0 flex-wrap items-center gap-2 md:col-span-6">
                  <h3 className="font-sans text-[0.95rem] font-bold text-ink sm:text-lg">
                    {item.title}
                  </h3>
                  {item.tag && (
                    <span className="rounded-[2px] border border-neon-ink bg-ink px-2 py-0.5 font-mono text-[11px] font-medium text-neon-soft">
                      {item.tag}
                    </span>
                  )}
                </div>

                <div className="hidden font-mono text-xs text-ink-muted tabular-nums md:col-span-2 md:block md:text-right">
                  {item.duration}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
