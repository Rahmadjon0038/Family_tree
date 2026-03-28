"use client";

import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function About() {
  const { t } = useLanguage();

  return (
    <section id="about" className="section-wrap">
      <div className="container-wrap">
        <SectionTitle>{t.about.title}</SectionTitle>
        <p className="mx-auto max-w-3xl text-center text-sm leading-7 text-[var(--text-soft)] sm:text-base sm:leading-8">
          {t.about.description}
        </p>
      </div>
    </section>
  );
}
