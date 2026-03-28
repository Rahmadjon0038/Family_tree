"use client";

import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function Skills() {
  const { t } = useLanguage();

  return (
    <section id="skills" className="section-wrap">
      <div className="container-wrap">
        <SectionTitle>{t.skills.title}</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {t.skills.items.map((skill) => (
            <article
              key={skill.category}
              className="rounded-xl border border-[var(--border-soft)] bg-[var(--panel)] p-4 shadow-[0_10px_30px_-20px_rgba(99,102,241,0.75)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] sm:rounded-2xl sm:p-6"
            >
              <h3 className="text-base font-semibold text-[var(--text)] sm:text-lg">{skill.category}</h3>
              <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
                {skill.values.map((value) => (
                  <span
                    key={value}
                    className="rounded-lg border border-cyan-300/30 bg-[var(--chip-bg)] px-2.5 py-1 text-[11px] text-[var(--chip-text)] sm:rounded-full sm:px-3 sm:text-xs"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
