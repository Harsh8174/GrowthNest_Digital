import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import {
  CASE_STUDIES,
  CASE_STUDY_INDUSTRIES,
  CaseStudyIndustry,
} from '@/src/data/caseStudies';
import { cn } from '@/src/lib/utils';

type IndustryFilter = 'All' | CaseStudyIndustry;

const FILTER_OPTIONS: IndustryFilter[] = ['All', ...CASE_STUDY_INDUSTRIES];

export function CaseStudiesPage() {
  const [selectedIndustry, setSelectedIndustry] =
    useState<IndustryFilter>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredStudies = useMemo(() => {
    if (selectedIndustry === 'All') {
      return CASE_STUDIES;
    }
    return CASE_STUDIES.filter((item) => item.industry === selectedIndustry);
  }, [selectedIndustry]);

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

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16 space-y-10">
        {/* Intro & Industry Filter */}
        <section className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0F766E]">Case studies</p>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
              Measurable growth for Indian businesses
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              See how retail stores, clinics, and cafes across India use
              GrowthNest Digital to publish consistently and convert more
              WhatsApp enquiries.
            </p>
          </div>

          {/* Industry Filter */}
          <div className="flex flex-col items-start gap-1.5 lg:items-end">
            <span className="text-xs font-medium text-slate-500">
              Filter by industry
            </span>
            <div
              role="group"
              aria-label="Filter case studies by industry"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
            >
              {FILTER_OPTIONS.map((industry) => (
                <button
                  key={industry}
                  type="button"
                  aria-pressed={selectedIndustry === industry}
                  onClick={() => setSelectedIndustry(industry)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                    selectedIndustry === industry
                      ? 'bg-[#0F766E] text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  {industry === 'All' ? 'All industries' : industry}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Grid of Case Study Cards */}
        <section aria-label="Client case studies">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredStudies.map((study) => (
              <article
                key={study.slug}
                className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
                    {!failedImages[study.slug] ? (
                      <img
                        src={study.testimonial.imageSrc}
                        alt={`${study.businessName} in ${study.city}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [study.slug]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#0F766E] text-2xl font-bold text-white">
                        {study.testimonial.initials}
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{study.industry}</span>
                      <span aria-hidden="true">·</span>
                      <span>{study.city}</span>
                    </div>

                    <h2 className="font-display mt-2 text-xl font-bold tracking-tight text-slate-900">
                      {study.businessName}
                    </h2>

                    <p className="mt-2 text-sm font-semibold text-[#0F766E] tabular-nums">
                      {study.headlineResult}
                    </p>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {study.summary}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 px-6 py-4">
                  <Link
                    to={`/case-studies/${study.slug}`}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 transition-colors hover:border-[#0F766E] hover:bg-teal-50/40 hover:text-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] whitespace-nowrap"
                  >
                    Read case study
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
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
