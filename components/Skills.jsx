"use client";

import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function Skills() {
  const { t } = useLanguage();
  const iconByLabel = {
    "JavaScript (ES6)": { abbr: "JS", cls: "bg-yellow-300 text-black" },
    "Next.js": { abbr: "NX", cls: "bg-neutral-900 text-white" },
    "React.js": { abbr: "RE", cls: "bg-sky-500 text-white" },
    "Tailwind CSS": { abbr: "TW", cls: "bg-cyan-500 text-white" },
    Vite: { abbr: "VT", cls: "bg-violet-500 text-white" },
    "Node.js": { abbr: "ND", cls: "bg-green-600 text-white" },
    "Express.js": { abbr: "EX", cls: "bg-slate-700 text-white" },
    "REST API": { abbr: "API", cls: "bg-amber-400 text-black" },
    "React Native": { abbr: "RN", cls: "bg-sky-600 text-white" },
    Expo: { abbr: "EX", cls: "bg-neutral-900 text-white" },
    "API integratsiya": { abbr: "API", cls: "bg-amber-400 text-black" },
    "API integrations": { abbr: "API", cls: "bg-amber-400 text-black" },
    Docker: { abbr: "DK", cls: "bg-sky-600 text-white" },
    PM2: { abbr: "PM2", cls: "bg-emerald-600 text-white" },
    "Git / GitHub": { abbr: "GH", cls: "bg-neutral-900 text-white" },
    "Linux (Ubuntu)": { abbr: "UX", cls: "bg-orange-400 text-black" },
  };

  const getIcon = (label) => {
    const entry = iconByLabel[label];
    if (entry) return entry;
    const clean = label.replace(/[^A-Za-z0-9 ]/g, " ").trim();
    const letters = clean
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
    return { abbr: letters || "SK", cls: "bg-[var(--accent)] text-[var(--background)]" };
  };

  return (
    <section id="skills" className="section-wrap">
      <div className="container-wrap">
        <SectionTitle>{t.skills.title}</SectionTitle>
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
          {t.skills.items.map((skill) => (
            <article
              key={skill.category}
              className="rounded-2xl border border-[var(--border-soft)] bg-[var(--panel)] p-5 shadow-[0_20px_45px_-35px_rgba(15,23,42,0.6)] sm:p-7"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--text-muted)]">
                {t.skills.kicker}
              </p>
              <h3 className="mt-3 text-xl font-semibold text-[var(--text)] sm:text-2xl">
                {skill.category}
              </h3>
              <p className="mt-2 text-sm text-[var(--text-soft)] sm:text-base">
                {skill.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {skill.values.map((item) => {
                  const icon = getIcon(item);
                  return (
                    <span
                      key={item}
                      className="flex items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--chip-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--chip-text)] sm:text-sm"
                    >
                      <span
                        className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${icon.cls}`}
                      >
                        {icon.abbr}
                      </span>
                      {item}
                    </span>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
