"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";

interface NavbarProps {
  activePath?: "/" | "/register";
}

const NAV_LINKS = [
  { href: "/#fasilitas", label: "Fasilitas" },
  { href: "/#pemateri", label: "Pemateri" },
  { href: "/#rundown", label: "Rundown" },
  { href: "/#htm", label: "HTM" },
  { href: "/#faq", label: "FAQ" },
] as const;

export function Navbar({ activePath = "/" }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-[100] border-b border-navy-3 bg-void/95 backdrop-blur-sm shadow-[0_0_5px_rgba(0,0,0,0.3)]">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:h-[4.5rem] sm:px-6">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon sm:gap-3"
        >
          <img
            src="/images/logos-lab.png"
            alt=""
            width={551}
            height={146}
            className="h-9 w-auto shrink-0 sm:h-10"
          />
          <span className="flex flex-col border-l border-navy-4 pl-2.5 leading-tight sm:pl-3">
            <span
              translate="no"
              className="font-sans text-sm font-bold tracking-[0.02em] text-mint sm:text-base"
            >
              {EVENT_INFO.shortName}
            </span>
            <span className="font-mono text-[11px] text-muted">
              Workshop&nbsp;2027
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative py-2 font-sans text-xs font-bold uppercase tracking-[0.08em] text-mint-soft transition-colors duration-200 hover:text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:scale-x-0 after:bg-neon after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center lg:flex">
          {activePath === "/register" ? (
            <Link
              href="/"
              className="btn-ghost-dark px-4 py-2 text-xs uppercase tracking-[0.06em]"
            >
              Kembali ke Beranda
            </Link>
          ) : (
            <Link
              href="/register"
              className="btn-primary px-5 py-2 text-xs uppercase tracking-[0.06em]"
            >
              Daftar Workshop
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-navy-4 bg-navy-1 text-mint transition-colors duration-200 hover:border-neon lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-navy-3 bg-navy-1 px-4 py-5 sm:px-6 lg:hidden overscroll-contain"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-navy-2 py-3.5 font-sans text-sm font-bold uppercase tracking-[0.08em] text-mint transition-colors duration-200 hover:text-neon-soft"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-5">
              {activePath === "/register" ? (
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="btn-ghost-dark w-full px-5 py-3 text-xs uppercase tracking-[0.06em]"
                >
                  Kembali ke Beranda
                </Link>
              ) : (
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full px-5 py-3 text-xs uppercase tracking-[0.06em]"
                >
                  Daftar Workshop
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
