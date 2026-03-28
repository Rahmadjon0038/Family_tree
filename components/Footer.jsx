"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-soft)] py-6 sm:py-8">
      <div className="container-wrap flex flex-col items-center justify-between gap-2.5 px-1 text-center text-xs text-[var(--text-muted)] sm:gap-3 sm:px-0 sm:text-sm md:flex-row md:text-left">
        <p className="leading-6">
          Abdullayev Rahmadjon · {year} · {t.footer.rights}
        </p>
        <p className="leading-6">{t.footer.social}: Telegram · GitHub · LinkedIn</p>
      </div>
    </footer>
  );
}
