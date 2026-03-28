"use client";

import { useLanguage } from "@/context/LanguageContext";
import SectionTitle from "@/components/SectionTitle";

export default function Contact() {
  const { t } = useLanguage();
  const telegramHandle = t.contact.telegram;
  const phoneNumber = t.contact.phone;

  return (
    <section id="contact" className="section-wrap pb-16 sm:pb-24">
      <div className="glow-orb -left-10 top-10 h-36 w-36 bg-cyan-400/20 sm:-left-16 sm:h-48 sm:w-48" />
      <div className="glow-orb -right-10 bottom-0 h-40 w-40 bg-indigo-500/20 sm:-right-16 sm:h-52 sm:w-52" />
      <div className="container-wrap">
        <SectionTitle>{t.contact.title}</SectionTitle>
        <p className="mx-auto max-w-2xl text-center text-sm leading-7 text-[var(--text-soft)] sm:text-base">
          {t.contact.description}
        </p>

        <div className="mx-auto mt-7 grid max-w-5xl gap-4 sm:mt-10 sm:gap-6 lg:grid-cols-[1.05fr_1.4fr]">
          <article className="rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-cyan-400/12 via-indigo-500/10 to-transparent p-5 shadow-[0_0_30px_rgba(34,211,238,0.18)] backdrop-blur sm:rounded-3xl sm:p-7">
            <p className="inline-flex rounded-lg border border-cyan-300/35 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-cyan-text)] sm:rounded-full sm:px-3 sm:text-xs">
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
              className="group rounded-xl border border-[var(--border-soft)] bg-[var(--panel)] p-4 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-cyan-300/45 hover:shadow-[0_0_24px_rgba(34,211,238,0.35)] sm:rounded-2xl sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-cyan-text)]">
                {t.contact.telegramLabel}
              </p>
              <p className="mt-2 text-base font-semibold text-[var(--text)] sm:text-lg">{telegramHandle}</p>
            </a>

            <a
              href={`tel:${phoneNumber}`}
              className="group rounded-xl border border-[var(--border-soft)] bg-[var(--panel)] p-4 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-indigo-300/45 hover:shadow-[0_0_24px_rgba(99,102,241,0.28)] sm:rounded-2xl sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-indigo-text)]">
                {t.contact.phoneLabel}
              </p>
              <p className="mt-2 text-base font-semibold text-[var(--text)] sm:text-lg">{phoneNumber}</p>
            </a>

            <article className="rounded-xl border border-[var(--border-soft)] bg-[var(--panel)] p-4 backdrop-blur sm:col-span-2 sm:rounded-2xl sm:p-5">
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
