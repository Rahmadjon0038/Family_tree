"use client";

import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function Contact() {
  const { t } = useLanguage();
  const telegramHandle = t.contact.telegram;
  const phoneNumber = t.contact.phone;

  return (
    <section id="contact" className="section-wrap pb-16 sm:pb-24">
      <div className="container-wrap">
        <SectionTitle>{t.contact.title}</SectionTitle>
        <p className="mx-auto max-w-2xl text-center text-sm leading-7 text-[var(--text-soft)] sm:text-base">
          {t.contact.description}
        </p>

        <div className="mx-auto mt-7 grid max-w-5xl gap-4 sm:mt-10 sm:gap-6 lg:grid-cols-[1.05fr_1.4fr]">
          <article className="rounded-2xl border border-[var(--border-soft)] bg-[var(--panel)] p-5 shadow-sm sm:rounded-3xl sm:p-7">
            <p className="inline-flex rounded-lg border border-[var(--border-soft)] bg-[var(--panel-strong)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-soft)] sm:rounded-full sm:px-3 sm:text-xs">
              {t.nav.contact}
            </p>
            <h3 className="mt-3 text-xl font-semibold text-[var(--text)] sm:mt-4 sm:text-2xl">
              {t.contact.title}
            </h3>
            <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">{t.contact.description}</p>
          </article>

          <div className="grid gap-4 sm:grid-cols-2">
            <a
              href={`https://t.me/${telegramHandle.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="group rounded-xl border border-[var(--border-soft)] bg-[var(--panel)] p-4 shadow-sm transition-colors duration-200 hover:border-[var(--text-soft)] sm:rounded-2xl sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {t.contact.telegramLabel}
              </p>
              <p className="mt-2 text-base font-semibold text-[var(--text)] sm:text-lg">{telegramHandle}</p>
            </a>

            <a
              href={`tel:${phoneNumber}`}
              className="group rounded-xl border border-[var(--border-soft)] bg-[var(--panel)] p-4 shadow-sm transition-colors duration-200 hover:border-[var(--text-soft)] sm:rounded-2xl sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {t.contact.phoneLabel}
              </p>
              <p className="mt-2 text-base font-semibold text-[var(--text)] sm:text-lg">{phoneNumber}</p>
            </a>

            <article className="rounded-xl border border-[var(--border-soft)] bg-[var(--panel)] p-4 shadow-sm sm:col-span-2 sm:rounded-2xl sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {t.contact.addressLabel}
              </p>
              <p className="mt-2 text-base leading-7 text-[var(--text)]">{t.contact.address}</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
