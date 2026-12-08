"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Animasi halaman (GSAP) — sengaja ringan:
 * - GSAP + ScrollTrigger dimuat lewat import() dinamis, bukan di bundle awal.
 * - Hanya menganimasikan transform & opacity.
 * - Tidak berjalan bila pengguna memilih "reduce motion".
 *
 * Penanda di markup:
 *   [data-hero]            pembungkus hero; isi [data-reveal] masuk berurutan saat halaman dibuka
 *   [data-reveal]          elemen yang muncul saat di-scroll (di luar hero)
 *   [data-reveal="read"]   judul besar READ (masuk lebih dramatis)
 *   [data-reveal="photo"]  foto pemateri
 *   [data-reveal="shine"]  kilau sinar; muncul terakhir setelah semua teks hero
 *   [data-parallax="-12"]  bergeser pelan mengikuti scroll (nilai = yPercent)
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    let revert: (() => void) | undefined;

    const showAll = () => {
      document
        .querySelectorAll<HTMLElement>("[data-reveal]")
        .forEach((el) => {
          el.style.opacity = "1";
        });
    };

    // Pengaman: bila GSAP lambat (jaringan buruk), tampilkan konten apa adanya.
    const safety = window.setTimeout(showAll, 2500);

    (async () => {
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (cancelled) return;
        window.clearTimeout(safety);

        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();

        mm.add("(prefers-reduced-motion: no-preference)", () => {
          // 1) Hero: masuk berurutan
          const heroItems = gsap.utils.toArray<HTMLElement>(
            "[data-hero] [data-reveal]"
          );
          const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
          const shineItems = heroItems.filter((el) => el.dataset.reveal === "shine");
          heroItems
            .filter((el) => el.dataset.reveal !== "shine")
            .forEach((el, i) => {
            const kind = el.dataset.reveal;
            const from =
              kind === "read"
                ? { autoAlpha: 0, y: 70, scale: 0.92, transformOrigin: "0% 100%" }
                : kind === "photo"
                  ? { autoAlpha: 0, y: 48, scale: 0.97 }
                  : { autoAlpha: 0, y: 26 };
            intro.fromTo(
              el,
              from,
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: kind === "read" ? 1 : 0.75,
                clearProps: "transform",
              },
              0.05 + i * 0.07
            );
          });

          // Kilau sinar muncul paling akhir, setelah semua teks selesai masuk
          if (shineItems.length) {
            intro.fromTo(
              shineItems,
              { autoAlpha: 0, scale: 0.2, rotation: -35, transformOrigin: "50% 50%" },
              {
                autoAlpha: 1,
                scale: 1,
                rotation: 0,
                duration: 0.9,
                ease: "back.out(1.8)",
                clearProps: "transform",
              },
              ">-0.05"
            );
          }

          // 2) Seksi lain: muncul saat masuk layar (dikelompokkan, sekali jalan)
          const scrollItems = gsap.utils
            .toArray<HTMLElement>("[data-reveal]")
            .filter((el) => !el.closest("[data-hero]"));
          if (scrollItems.length) {
            ScrollTrigger.batch(scrollItems, {
              start: "top 90%",
              once: true,
              interval: 0.08,
              batchMax: 6,
              onEnter: (batch) =>
                gsap.fromTo(
                  batch,
                  { autoAlpha: 0, y: 32 },
                  {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.7,
                    ease: "power3.out",
                    stagger: 0.09,
                    overwrite: true,
                    clearProps: "transform",
                  }
                ),
            });
          }

          // 3) Paralaks halus (cahaya, tirai)
          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
            const amount = parseFloat(el.dataset.parallax ?? "-10");
            gsap.to(el, {
              yPercent: amount,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section") ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            });
          });

          // Font memengaruhi tinggi halaman → hitung ulang posisi trigger
          document.fonts?.ready.then(() => ScrollTrigger.refresh());
        });

        revert = () => mm.revert();
      } catch {
        // GSAP gagal dimuat → jangan biarkan konten tersembunyi
        window.clearTimeout(safety);
        showAll();
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      revert?.();
    };
  }, [pathname]);

  return null;
}
