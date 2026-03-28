"use client";

import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function Skills() {
  const { t } = useLanguage();

  return (
    <section id="skills" className="section-wrap">
      <div className="container-wrap">
        <SectionTitle>{t.skills.title}</SectionTitle>
        <ul className="mx-auto max-w-3xl divide-y divide-[var(--border-soft)] rounded-2xl border border-[var(--border-soft)] bg-[var(--panel)]">
          {t.skills.items.map((skill) => (
            <li key={skill.category} className="px-4 py-4 sm:px-6 sm:py-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-semibold text-[var(--text)] sm:text-base">
                  {skill.category}
                </span>
                <div className="text-sm text-[var(--text-soft)]">
                  {skill.values.join(" • ")}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
