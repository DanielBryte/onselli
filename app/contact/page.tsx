import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ListChecks, Mail, Zap } from 'lucide-react';
import Header from '@/app/components/Header';
import PublicFooter from '@/app/components/PublicFooter';
import ContactForm from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact | Onselli',
  description: 'Get in touch with the Onselli support team. Email support@onselli.com or send us a message.',
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-white text-ink">
      <Header />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-[42px] max-[960px]:px-6 max-[760px]:px-5 max-[390px]:px-[14px]">
          <div className="mx-auto max-w-[1080px]">
            <div className="mx-auto max-w-[660px] text-center">
              <span className="block text-xs font-extrabold uppercase tracking-[.16em] text-brand">
                CONTACT
              </span>
              <h1 className="mt-3 text-[clamp(34px,4.4vw,56px)] font-[650] leading-[1.04] tracking-[-.05em] text-ink">
                Talk to a human.
              </h1>
              <p className="mx-auto mt-4 max-w-[520px] text-base leading-[1.7] text-muted max-[700px]:text-sm">
                Email{' '}
                <a
                  href="mailto:support@onselli.com"
                  className="font-semibold text-ink underline decoration-[#cbd5e1] underline-offset-4 hover:text-brand"
                >
                  support@onselli.com
                </a>{' '}
                or use the form. We read every message.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)] lg:items-stretch">
              <ContactForm />

              <div className="flex flex-col justify-between gap-4">
                <article className="flex flex-1 flex-col justify-center rounded-2xl border border-[#e5e7eb] bg-white p-5 sm:p-6">
                  <span className="grid size-9 place-items-center rounded-xl bg-[#eaf4ee] text-display">
                    <ListChecks size={17} />
                  </span>
                  <h2 className="mt-3.5 text-base font-bold text-ink">Help centre</h2>
                  <p className="mt-1 text-sm leading-[1.55] text-muted">
                    Most answers are already there, with clear guides for getting started.
                  </p>
                  <Link
                    href="/support"
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-display"
                  >
                    Browse guides <ArrowRight size={13} />
                  </Link>
                </article>

                <article className="flex flex-1 flex-col justify-center rounded-2xl border border-[#e5e7eb] bg-white p-5 sm:p-6">
                  <span className="grid size-9 place-items-center rounded-xl bg-[#eef3ff] text-[#264b96]">
                    <Zap size={17} />
                  </span>
                  <h2 className="mt-3.5 text-base font-bold text-ink">Fast replies</h2>
                  <p className="mt-1 text-sm leading-[1.55] text-muted">
                    We reply within a few hours on weekdays, and check in on weekends.
                  </p>
                </article>

                <article className="flex flex-1 flex-col justify-center rounded-2xl border border-[#e5e7eb] bg-white p-5 sm:p-6">
                  <span className="grid size-9 place-items-center rounded-xl bg-[#fff7e8] text-[#92400e]">
                    <Mail size={17} />
                  </span>
                  <h2 className="mt-3.5 text-base font-bold text-ink">Direct email</h2>
                  <p className="mt-1 text-sm leading-[1.55] text-muted">
                    Prefer your own inbox? Reach us anytime at{' '}
                    <a href="mailto:support@onselli.com" className="font-semibold text-ink hover:text-brand">
                      support@onselli.com
                    </a>
                    .
                  </p>
                </article>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
