"use client";

import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function Projects() {
  const { t } = useLanguage();

  return (
    <section id="projects" className="section-wrap">
      <div className="container-wrap">
        <SectionTitle>{t.projects.title}</SectionTitle>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {t.projects.items.map((project) => (
            <article
              key={project.title}
              className="group rounded-xl border border-[var(--border-soft)] bg-[var(--panel)] p-4 shadow-[0_16px_36px_-24px_rgba(99,102,241,0.8)] backdrop-blur transition duration-300 hover:-translate-y-1 sm:rounded-2xl sm:p-5 sm:hover:-translate-y-2 hover:shadow-[0_0_36px_rgba(34,211,238,0.4)]"
            >
              <div className="mb-3 flex h-32 items-center justify-center rounded-lg border border-[var(--border-soft)] bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 sm:mb-4 sm:h-40 sm:rounded-xl">
                <span className="text-xs text-[var(--text-soft)] sm:text-sm">Project Preview</span>
              </div>

              <h3 className="text-base font-semibold text-[var(--text)] sm:text-lg">{project.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{project.description}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-indigo-500/15 px-2.5 py-1 text-[11px] text-[var(--accent-indigo-text)] sm:rounded-full sm:px-3 sm:text-xs"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex gap-2 sm:mt-5 sm:gap-3">
                <a
                  href="#"
                  className="rounded-lg border border-cyan-300/35 px-3 py-1.5 text-xs font-semibold text-[var(--accent-cyan-text)] transition hover:shadow-[0_0_16px_rgba(34,211,238,0.45)] sm:rounded-full sm:px-4 sm:py-2"
                >
                  {t.projects.live}
                </a>
                <a
                  href="#"
                  className="rounded-lg border border-indigo-300/30 px-3 py-1.5 text-xs font-semibold text-[var(--accent-indigo-text)] transition hover:shadow-[0_0_16px_rgba(99,102,241,0.5)] sm:rounded-full sm:px-4 sm:py-2"
                >
                  {t.projects.github}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
