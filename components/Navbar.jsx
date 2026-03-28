"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown, Globe, Menu, Moon, Sun, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

const navLinks = [
  { key: "home", href: "#home" },
  { key: "about", href: "#about" },
  { key: "projects", href: "#projects" },
  { key: "contact", href: "#contact" },
];

const languageOptions = ["en", "uz_latn", "uz_cyrl"];
const languageShortMap = {
  en: "EN",
  uz_latn: "UZ",
  uz_cyrl: "ЎЗ",
};

export default function Navbar() {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const langMenuRef = useRef(null);
  const navShellRef = useRef(null);
  const languageLabel = useMemo(() => t.language[language], [language, t.language]);
  const languageShort = languageShortMap[language] ?? "EN";

  useEffect(() => {
    const onOutsideClick = (event) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setIsLangOpen(false);
      }

      if (navShellRef.current && !navShellRef.current.contains(event.target)) {
        setIsMobileMenuOpen(false);
      }
    };

    const onEscape = (event) => {
      if (event.key === "Escape") {
        setIsLangOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", onOutsideClick);
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("mousedown", onOutsideClick);
      window.removeEventListener("keydown", onEscape);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
      <nav
        ref={navShellRef}
        className="mx-auto w-full max-w-4xl rounded-2xl border border-[var(--border-soft)] bg-[var(--nav-bg)] px-3 py-2.5 shadow-[0_10px_35px_-15px_rgba(34,211,238,0.5)] backdrop-blur-xl sm:rounded-full sm:px-4 sm:py-3 md:px-6"
      >
        <div className="flex items-center justify-between">
        <a href="#home" className="inline-flex items-center">
          <Image
            src="/navlogo.png"
            alt="Rahmadjon logo"
            width={48}
            height={48}
            className="h-8 w-8 rounded-xl object-cover ring-1 ring-[var(--border-soft)] sm:h-9 sm:w-9 sm:rounded-full"
            priority
          />
        </a>

        <ul className="hidden items-center gap-5 md:flex">
          {navLinks.map((item) => (
            <li key={item.key}>
              <a
                href={item.href}
                className="text-sm text-[var(--text-soft)] transition-all duration-300 hover:text-[var(--text)] hover:[text-shadow:0_0_16px_rgba(99,102,241,0.9)]"
              >
                {t.nav[item.key]}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--panel-strong)] text-[var(--text-soft)] transition hover:border-cyan-300/50 hover:text-[var(--text)] sm:h-9 sm:w-9 sm:rounded-full"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsLangOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isLangOpen}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--border-soft)] bg-[var(--panel-strong)] px-2.5 text-xs font-medium text-[var(--text-soft)] transition hover:border-cyan-300/50 hover:text-[var(--text)] sm:h-9 sm:gap-1.5 sm:rounded-full sm:px-3"
            >
              <Globe size={14} />
              <span className="sm:hidden">{languageShort}</span>
              <span className="hidden max-w-20 truncate sm:inline">{languageLabel}</span>
              <ChevronDown size={14} className={`transition ${isLangOpen ? "rotate-180" : ""}`} />
            </button>

            {isLangOpen ? (
              <div
                role="listbox"
                aria-label={t.language.label}
                className="absolute right-0 z-20 mt-2 w-40 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--panel-strong)] p-1.5 shadow-[0_18px_30px_-18px_rgba(34,211,238,0.5)] backdrop-blur-xl sm:w-44 sm:rounded-2xl"
              >
                {languageOptions.map((code) => {
                  const isActive = language === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        setLanguage(code);
                        setIsLangOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition sm:rounded-xl sm:px-3 ${
                        isActive
                          ? "bg-cyan-400/15 text-[var(--text)]"
                          : "text-[var(--text-soft)] hover:bg-[var(--panel)] hover:text-[var(--text)]"
                      }`}
                    >
                      <span>{t.language[code]}</span>
                      {isActive ? <Check size={14} /> : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--panel-strong)] text-[var(--text-soft)] transition hover:border-cyan-300/50 hover:text-[var(--text)] md:hidden"
          >
            {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
        </div>

        {isMobileMenuOpen ? (
          <div className="mt-2 grid gap-1 border-t border-[var(--border-soft)] pt-2 md:hidden">
            {navLinks.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-[var(--text-soft)] transition hover:bg-[var(--panel-strong)] hover:text-[var(--text)]"
              >
                {t.nav[item.key]}
              </a>
            ))}
          </div>
        ) : null}
      </nav>
    </header>
  );
}
