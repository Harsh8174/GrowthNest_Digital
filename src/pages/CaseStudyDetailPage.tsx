import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Mail, Phone } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { CASE_STUDIES } from '@/src/data/caseStudies';

export function CaseStudyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [portraitFailed, setPortraitFailed] = useState(false);

  const study = CASE_STUDIES.find((item) => item.slug === slug);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link to="/" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <Link
              to="/"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </Link>
            <Link
              to="/pricing"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </Link>
            <Link
              to="/case-studies"
              className="text-slate-900 hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Case studies
            </Link>
            <Link
              to="/contact"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </Link>
            <Link
              to="/login"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Client login
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex h-9 items-center justify-center rounded-md bg-[#0F766E] px-4 text-xs font-medium text-white transition-colors hover:bg-[#0D655E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              Book a free demo
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
        <Link
          to="/case-studies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to case studies
        </Link>

        {!study ? (
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Case study not found
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              The case study you requested does not exist or may have moved.
            </p>
            <div className="mt-6">
              <Link
                to="/case-studies"
                className="inline-flex h-10 items-center justify-center rounded-md bg-[#0F766E] px-5 text-sm font-medium text-white hover:bg-[#0D655E]"
              >
                Browse all case studies
              </Link>
            </div>
          </div>
        ) : (
          <article className="mt-6 space-y-10">
            {/* Case Study Hero Header */}
            <header className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{study.industry}</span>
                <span aria-hidden="true">·</span>
                <span>{study.city}</span>
                <span aria-hidden="true">·</span>
                <span>{study.timeframe}</span>
                <span aria-hidden="true">·</span>
                <span>{study.channels.join(', ')}</span>
              </div>

              <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                {study.businessName}
              </h1>

              <p className="mt-2 text-base font-semibold text-[#0F766E] sm:text-lg tabular-nums">
                {study.headlineResult}
              </p>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
                {study.summary}
              </p>
            </header>

            {/* Results: Three Metric Cards */}
            <section aria-label="Key results">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Results
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {study.results.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-slate-200 bg-white p-6"
                  >
                    <p className="font-display text-3xl font-bold tracking-tight text-[#0F766E] tabular-nums">
                      {metric.value}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {metric.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {metric.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Challenge & What We Did */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  The challenge
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {study.challenge}
                </p>
              </section>

              <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  What we did
                </h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                  {study.whatWeDid.map((step) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <Check
                        className="mt-1 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Testimonial Quote */}
            <section
              aria-label="Client testimonial"
              className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-center">
                <div className="sm:col-span-3">
                  <div className="aspect-square w-full max-w-[160px] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    {!portraitFailed ? (
                      <img
                        src={study.testimonial.imageSrc}
                        alt={`${study.testimonial.author}, ${study.testimonial.role}`}
                        referrerPolicy="no-referrer"
                        onError={() => setPortraitFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#0F766E] text-xl font-bold text-white">
                        {study.testimonial.initials}
                      </div>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-9">
                  <blockquote className="text-base leading-relaxed text-slate-900 sm:text-lg">
                    “{study.testimonial.quote}”
                  </blockquote>
                  <p className="mt-4 text-sm text-slate-600">
                    <strong className="font-semibold text-slate-900">
                      {study.testimonial.author}
                    </strong>{' '}
                    · {study.testimonial.role}
                  </p>
                </div>
              </div>
            </section>

            {/* Bottom CTA */}
            <section className="flex flex-col items-start justify-between gap-4 rounded-lg bg-[#0F766E] p-6 text-white sm:flex-row sm:items-center sm:p-8">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight">
                  Want similar results for your business?
                </h2>
                <p className="mt-1 text-sm text-teal-100">
                  Book a 20-minute walkthrough tailored to your industry and
                  city.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/contact"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#F59E0B] px-5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
                >
                  Request demo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex h-10 items-center justify-center rounded-md border border-teal-300/60 px-4 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
                >
                  See pricing
                </Link>
              </div>
            </section>
          </article>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-900">
              GrowthNest Digital
            </span>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:hello@growthnest.in"
              className="inline-flex items-center gap-1 hover:text-[#0F766E]"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              hello@growthnest.in
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="tel:+918041238910"
              className="inline-flex items-center gap-1 tabular-nums hover:text-[#0F766E]"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              +91 80 4123 8910
            </a>
          </div>
          <p>Indiranagar, Bengaluru · IST (Asia/Kolkata)</p>
        </div>
      </footer>
    </div>
  );
}
