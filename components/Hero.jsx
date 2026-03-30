"use client";

import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section id="home" className="relative flex min-h-screen items-center justify-center px-3 pt-24 sm:px-4 sm:pt-28">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-3xl border border-[var(--border-soft)] bg-[var(--panel)] sm:mb-6 sm:h-28 sm:w-28 sm:rounded-full">
          <Image
            src="/logo.png"
            alt="Rahmadjon logo"
            width={92}
            height={92}
            className="h-20 w-20 rounded-2xl object-cover sm:h-24 sm:w-24 sm:rounded-full"
            priority
          />
        </div>

        <h1 className="text-2xl font-extrabold tracking-[0.08em] text-[var(--text)] sm:text-4xl md:text-5xl">
          {t.hero.name}
        </h1>
        <p className="mt-3 text-lg font-semibold text-[var(--text)] sm:text-2xl">{t.hero.role}</p>
        <p className="mt-2 text-sm font-medium text-[var(--text-soft)] sm:text-base">{t.hero.subtitle}</p>
        <p className="mt-3 text-sm text-[var(--text-soft)] sm:text-base">{t.hero.tagline}</p>
        <p className="mx-auto mt-5 max-w-2xl text-sm text-[var(--text-soft)] sm:mt-6 sm:text-base">{t.hero.description}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10 sm:gap-4">
          <a
            href="#projects"
            className="rounded-xl border border-[var(--border-soft)] bg-[var(--panel-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] sm:rounded-full sm:px-7 sm:py-3"
          >
            {t.hero.contactButton}
          </a>
          <a
            href="#skills"
            className="rounded-xl border border-[var(--border-soft)] bg-[var(--panel-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] sm:rounded-full sm:px-7 sm:py-3"
          >
            {t.hero.projectsButton}
          </a>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 text-sm text-[var(--text-soft)]">
          <a
            href="https://t.me/Rahmadjonn"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full border border-[var(--border-soft)] px-3 py-1.5 transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-current"
            >
              <path d="M20.7 3.4 2.9 10.4c-1.2.5-1.2 1.2-.2 1.5l4.6 1.4 1.7 5.2c.2.6.1.9 1 .9.7 0 .9-.3 1.2-.6l2.2-2.1 4.6 3.4c.8.4 1.4.2 1.6-.8l2.9-13.6c.3-1.2-.4-1.7-1.8-1.3Zm-4 3.3-7.6 6.8-.3 3.1-1.4-4.6 9.7-5.7c.4-.2.8.1.4.4Z" />
            </svg>
            Telegram
          </a>
          <a
            href="https://www.linkedin.com/in/rahmadjon-abdullayev-73ba62379/?skipRedirect=true"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full border border-[var(--border-soft)] px-3 py-1.5 transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-current"
            >
              <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5ZM.5 8.5h4V23h-4V8.5Zm7 0h3.8v2h.1c.5-1 1.9-2.2 3.9-2.2 4.2 0 5 2.8 5 6.4V23h-4v-6.9c0-1.6 0-3.7-2.3-3.7-2.3 0-2.7 1.8-2.7 3.6V23h-4V8.5Z" />
            </svg>
            LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
}
