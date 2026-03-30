"use client";

import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function Projects() {
  const { t } = useLanguage();

  return (
    <section id="projects" className="section-wrap">
      <div className="container-wrap">
        <SectionTitle>{t.projects.title}</SectionTitle>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {t.projects.items.map((project) => (
            <article
              key={project.title}
              className="group flex h-full flex-col gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--panel)] p-4 shadow-sm transition-colors duration-200 hover:border-[var(--text-soft)] sm:rounded-xl sm:p-5"
            >
              <div className="relative h-32 overflow-hidden rounded-md border border-[var(--border-soft)] bg-[var(--panel-strong)] sm:h-36 sm:rounded-lg">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-contain p-2"
                    sizes="(min-width: 1024px) 320px, (min-width: 768px) 50vw, 100vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[var(--text-soft)] sm:text-sm">
                    Project Preview
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-base font-semibold text-[var(--text)] sm:text-lg">{project.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{project.description}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[var(--border-soft)] bg-[var(--chip-bg)] px-2.5 py-1 text-[11px] text-[var(--chip-text)] sm:rounded-lg sm:px-3 sm:text-xs"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 sm:mt-5 sm:gap-3">
                  {(project.links || []).map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-md border border-[var(--border-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--text-soft)] transition-colors duration-200 hover:text-[var(--text)] sm:rounded-lg sm:px-4 sm:py-2"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
