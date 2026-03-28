"use client";

import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section id="home" className="relative flex min-h-screen items-center justify-center px-3 pt-24 sm:px-4 sm:pt-28">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="glow-orb -left-24 top-24 h-64 w-64 bg-indigo-500/35 sm:-left-40 sm:h-80 sm:w-80" />
        <div className="glow-orb -right-24 bottom-8 h-72 w-72 bg-cyan-400/25 sm:-right-36 sm:h-96 sm:w-96" />
      </div>

      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-3xl border border-[var(--border-soft)] bg-[var(--panel)] shadow-[0_0_30px_rgba(99,102,241,0.35)] backdrop-blur sm:mb-6 sm:h-28 sm:w-28 sm:rounded-full sm:shadow-[0_0_40px_rgba(99,102,241,0.45)]">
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
        <h1 className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-3xl font-extrabold text-transparent sm:text-5xl md:text-6xl">
          {t.hero.title}
        </h1>
        <p className="mt-2 text-base font-medium text-[var(--text)] sm:text-lg">{t.hero.subtitle}</p>
        <p className="mt-3 text-sm text-[var(--accent-cyan-text)] sm:text-base">{t.hero.tagline}</p>
        <p className="mx-auto mt-5 max-w-2xl text-sm text-[var(--text-soft)] sm:mt-6 sm:text-base">{t.hero.description}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10 sm:gap-4">
          <a
            href="#contact"
            className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-400 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(34,211,238,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_36px_rgba(99,102,241,0.8)] sm:rounded-full sm:px-7 sm:py-3"
          >
            {t.hero.contactButton}
          </a>
          <a
            href="#projects"
            className="rounded-xl border border-[var(--border-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition duration-300 hover:-translate-y-1 hover:border-cyan-300 hover:shadow-[0_0_20px_rgba(34,211,238,0.35)] sm:rounded-full sm:px-7 sm:py-3"
          >
            {t.hero.projectsButton}
          </a>
        </div>
      </div>
    </section>
  );
}
