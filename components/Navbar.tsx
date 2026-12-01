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
    <header className="sticky top-0 z-[100] border-b border-[#262626] bg-void/95 backdrop-blur-sm shadow-[0_0_5px_rgba(0,0,0,0.3)]">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:h-[4.5rem] sm:px-6">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#76b900] sm:gap-3"
        >
          <span
            aria-hidden="true"
            className="block h-7 w-[3px] bg-[#76b900] transition-transform duration-200 group-hover:scale-y-110"
          />
          <span className="flex flex-col leading-tight">
            <span
              translate="no"
              className="font-display text-base font-bold tracking-tight text-[#f4f4f1]"
            >
              {EVENT_INFO.shortName}
            </span>
            <span className="font-mono text-[11px] text-[#a7a7a7]">
              Workshop&nbsp;2027
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative py-2 font-display text-xs font-bold uppercase tracking-[0.08em] text-[#d4d4ce] transition-colors duration-200 hover:text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:scale-x-0 after:bg-[#76b900] after:transition-transform after:duration-200 hover:after:scale-x-100"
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
              className="btn-nvidia-dark px-5 py-2 text-xs uppercase tracking-[0.06em]"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#3a3a3a] bg-[#111111] text-[#f4f4f1] transition-colors duration-200 hover:border-[#76b900] lg:hidden"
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
          className="border-t border-[#262626] bg-[#0b0b0b] px-4 py-5 sm:px-6 lg:hidden overscroll-contain"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#1f1f1f] py-3.5 font-display text-sm font-bold uppercase tracking-[0.08em] text-[#f4f4f1] transition-colors duration-200 hover:text-[#bff230]"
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
                  className="btn-nvidia-dark w-full px-5 py-3 text-xs uppercase tracking-[0.06em]"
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
