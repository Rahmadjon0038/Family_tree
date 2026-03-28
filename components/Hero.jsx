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

        <p className="mb-3 text-sm tracking-wide text-[var(--text-soft)]">{t.hero.intro}</p>
        <h1 className="text-3xl font-extrabold text-[var(--text)] sm:text-5xl md:text-6xl">{t.hero.title}</h1>
        <p className="mt-2 text-base font-medium text-[var(--text)] sm:text-lg">{t.hero.subtitle}</p>
        <p className="mt-3 text-sm text-[var(--text-soft)] sm:text-base">{t.hero.tagline}</p>
        <p className="mx-auto mt-5 max-w-2xl text-sm text-[var(--text-soft)] sm:mt-6 sm:text-base">{t.hero.description}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10 sm:gap-4">
          <a
            href="#projects"
            className="rounded-xl bg-[var(--text)] px-5 py-2.5 text-sm font-semibold text-[var(--background)] transition-colors duration-200 hover:bg-[var(--text-soft)] sm:rounded-full sm:px-7 sm:py-3"
          >
            {t.hero.contactButton}
          </a>
          <a
            href="#skills"
            className="rounded-xl border border-[var(--border-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors duration-200 hover:border-[var(--text-soft)] sm:rounded-full sm:px-7 sm:py-3"
          >
            {t.hero.projectsButton}
          </a>
        </div>
      </div>
    </section>
  );
}
