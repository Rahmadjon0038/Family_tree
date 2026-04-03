"use client";

import { useEffect, useState } from "react";

function setThemeClass(isDark: boolean) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (isDark) {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = window.localStorage.getItem("theme");
    if (stored === "dark" || stored === "light") {
      const next = stored === "dark";
      setIsDark(next);
      setThemeClass(next);
      return;
    }
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? false;
    setIsDark(prefersDark);
    setThemeClass(prefersDark);
  }, []);

  if (!mounted) return null;

  return (
    <button
      type="button"
      onClick={() => {
        const next = !isDark;
        setIsDark(next);
        setThemeClass(next);
        window.localStorage.setItem("theme", next ? "dark" : "light");
      }}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-white/80 text-emerald-700 shadow-sm transition hover:border-emerald-300"
      aria-label={isDark ? "Yorug' rejim" : "Qorong'i rejim"}
      title={isDark ? "Yorug' rejim" : "Qorong'i rejim"}
    >
      {isDark ? (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-4 w-4"
          fill="currentColor"
        >
          <path d="M12 3.75a.75.75 0 01.75.75V6a.75.75 0 01-1.5 0V4.5a.75.75 0 01.75-.75Zm5.657 2.593a.75.75 0 011.06 0l1.061 1.06a.75.75 0 11-1.06 1.061l-1.061-1.06a.75.75 0 010-1.061Zm-11.314 0a.75.75 0 010 1.06L5.283 8.464a.75.75 0 11-1.06-1.06l1.06-1.061a.75.75 0 011.06 0ZM12 8.25a3.75 3.75 0 100 7.5 3.75 3.75 0 000-7.5Zm8.25 3.75a.75.75 0 01-.75.75H18a.75.75 0 010-1.5h1.5a.75.75 0 01.75.75Zm-14.25 0a.75.75 0 01-.75.75H3.75a.75.75 0 010-1.5H5.25a.75.75 0 01.75.75Zm12.728 5.657a.75.75 0 010 1.06l-1.06 1.061a.75.75 0 11-1.061-1.06l1.06-1.061a.75.75 0 011.061 0ZM6.343 17.657a.75.75 0 010 1.06l-1.061 1.061a.75.75 0 11-1.06-1.06l1.06-1.061a.75.75 0 011.06 0ZM12 18a.75.75 0 01.75.75V20.25a.75.75 0 01-1.5 0V18.75A.75.75 0 01 12 18Z" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-4 w-4"
          fill="currentColor"
        >
          <path d="M21 14.25a.75.75 0 00-1.02-.69A7.5 7.5 0 018.94 4.02a.75.75 0 00-.69-1.02A9 9 0 1019.5 15a.75.75 0 001.5-.75Z" />
        </svg>
      )}
    </button>
  );
}
