"use client";

import ThemeToggle from "@/components/ThemeToggle";

interface HeaderProps {
  onAddRoot: () => void;
  totalCount: number;
}

export default function Header({
  onAddRoot,
  totalCount,
}: HeaderProps) {
  return (
    <header className="border-b border-emerald-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1920px] flex-wrap items-center justify-between gap-4 px-6 py-3">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-xl font-semibold text-slate-900">
            Oila Shajarasi
          </h1>
          <p className="text-sm text-emerald-700/70">
            Jami: {totalCount} odam
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ThemeToggle />
          <button
            onClick={onAddRoot}
            className="rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            Odam qo'shish
          </button>
        </div>
      </div>
    </header>
  );
}
