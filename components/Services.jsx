"use client";

import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function Services() {
  const { t } = useLanguage();

  return (
    <section id="services" className="section-wrap">
      <div className="container-wrap">
        <SectionTitle>{t.services.title}</SectionTitle>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.services.items.map((service) => (
            <article
              key={service.title}
              className="rounded-2xl border border-[var(--border-soft)] bg-[var(--panel)] p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_28px_rgba(99,102,241,0.4)]"
            >
              <h3 className="text-lg font-semibold text-[var(--text)]">{service.title}</h3>
              <p className="mt-2 text-sm text-[var(--accent-cyan-text)]">{service.price}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
