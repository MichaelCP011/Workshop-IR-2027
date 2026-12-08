"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id: string;
  name?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Dropdown bertema (pengganti <select> bawaan browser, yang daftarnya digambar
 * oleh sistem operasi dan tidak bisa di-style).
 *
 * - Fokus tetap di tombol; opsi aktif dibaca lewat aria-activedescendant.
 * - Keyboard: ↑ ↓ Home End, Enter/Spasi memilih, Esc menutup, ketik huruf untuk lompat.
 * - Membuka ke atas bila ruang di bawah tidak cukup.
 * - `id` dipasang di tombol, jadi <label htmlFor> dan focus() tetap berfungsi.
 */
export function Select({
  id,
  name,
  value,
  options,
  onChange,
  placeholder = "Pilih…",
  disabled = false,
}: SelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: "", timer: 0 });

  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const openList = useCallback(() => {
    if (disabled) return;
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom;
      setOpenUp(below < 260 && rect.top > below);
    }
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [disabled, selectedIndex]);

  const closeList = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  const choose = useCallback(
    (index: number) => {
      const opt = options[index];
      if (!opt) return;
      onChange(opt.value);
      closeList();
    },
    [options, onChange, closeList]
  );

  // Tutup saat klik di luar
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Jaga opsi aktif tetap terlihat
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  useEffect(() => {
    const state = typeahead.current;
    return () => window.clearTimeout(state.timer);
  }, []);

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, last));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        closeList();
        break;
      case "Tab":
        setOpen(false);
        break;
      default: {
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
          const state = typeahead.current;
          window.clearTimeout(state.timer);
          state.text += event.key.toLowerCase();
          state.timer = window.setTimeout(() => (state.text = ""), 600);
          const from = state.text.length === 1 ? activeIndex + 1 : activeIndex;
          const ordered = [...options.slice(from), ...options.slice(0, from)];
          const hit = ordered.findIndex((opt) =>
            opt.label.toLowerCase().startsWith(state.text)
          );
          if (hit >= 0) setActiveIndex((from + hit) % options.length);
        }
      }
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => (open ? closeList(false) : openList())}
        onKeyDown={onKeyDown}
        className="flex w-full items-center justify-between gap-2 rounded-[10px] border border-navy-4 bg-navy-1 px-3.5 py-2.5 text-left text-base text-mint transition-colors duration-200 hover:border-border-dark focus:border-neon disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
      >
        <span className={`min-w-0 truncate ${selected ? "" : "text-muted-dim"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-neon transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {name && <input type="hidden" name={name} value={value} />}

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          className={`absolute right-0 left-0 z-50 max-h-60 overflow-y-auto rounded-[14px] border border-border-dark bg-navy-1 p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.65)] ${
            openUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {options.map((opt, index) => {
            const isSelected = opt.value === value;
            const isActive = index === activeIndex;
            return (
              <li
                key={opt.value || "__empty"}
                id={`${listId}-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                onPointerMove={() => setActiveIndex(index)}
                onClick={() => choose(index)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-base sm:text-sm ${
                  isActive ? "bg-navy-3 text-white" : "text-mint-soft"
                } ${isSelected ? "font-semibold" : ""}`}
              >
                <span className="min-w-0">{opt.label}</span>
                {isSelected && (
                  <Check className="h-4 w-4 shrink-0 text-neon" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
