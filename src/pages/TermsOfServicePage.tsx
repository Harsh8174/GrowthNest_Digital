import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Scale } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';

const TOC_ITEMS = [
  { id: 'scope-of-services', label: '1. Services covered' },
  { id: 'accounts-and-approvals', label: '2. Accounts, content & approvals' },
  {
    id: 'third-party-platforms',
    label: '3. Meta, WhatsApp & Google platforms',
  },
  { id: 'pricing-and-gst', label: '4. Fees, 18% GST & cancellations' },
  { id: 'privacy-and-retention', label: '5. Privacy, retention & DPDP Act 2023' },
  { id: 'cookies-and-security', label: '6. Cookies & portal security' },
  { id: 'liability-and-law', label: '7. Liability & Indian governing law' },
  { id: 'grievance-and-requests', label: '8. Grievance Officer & data requests' },
];

export function TermsOfServicePage() {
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
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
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

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        {/* Page Header */}
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Legal</span>
            <span aria-hidden="true">·</span>
            <span>GrowthNest Digital Private Limited</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Last updated: 06 December 2026</span>
          </div>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            These Terms of Service govern your business’s use of the GrowthNest
            Digital portal, managed social media services, ad campaign
            management, and WhatsApp automation workflows.
          </p>
          <p className="mt-2 text-xs text-amber-800">
            Note: Bracketed text indicates clauses pending final legal review by{' '}
            [Legal counsel name / firm].
          </p>
        </div>

        {/* 2-Column Content Layout */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Table of Contents */}
          <aside
            aria-label="Table of contents"
            className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-4 lg:sticky lg:top-6"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Table of contents
            </p>
            <nav className="mt-3 space-y-1">
              {TOC_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block rounded-md px-2.5 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0F766E]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <p>
                Looking for how we handle personal data?{' '}
                <Link
                  to="/privacy"
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Read Privacy Policy
                </Link>
              </p>
            </div>
          </aside>

          {/* Terms Body */}
          <article className="rounded-lg border border-slate-200 bg-white p-6 sm:p-10 space-y-10 lg:col-span-8">
            <section id="scope-of-services" className="scroll-mt-8 space-y-3">
              <h2 className="font-display text-xl font-bold text-slate-900">
                1. Services covered
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                GrowthNest Digital provides Indian small and mid-sized
                businesses with social media content creation, post scheduling
                and approvals, local Meta ad campaign management, WhatsApp
                Business enquiry automation, and monthly performance reporting
                through our online client portal.
              </p>
              <p className="text-sm leading-relaxed text-slate-700">
                Specific post quotas, channel limits, and media storage limits
                depend on the package you choose (Starter, Professional, or
                Enterprise). [Legal review: insert reference to signed Order
                Form or onboarding confirmation email]
              </p>
            </section>

            <section
              id="accounts-and-approvals"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                2. Accounts, content & approvals
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong className="text-slate-900">
                    Accurate registration:
                  </strong>{' '}
                  You agree to provide accurate business, email, and +91 mobile
                  information and keep portal login credentials confidential.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Post review & approval:
                  </strong>{' '}
                  Drafted posts appear in your Content Calendar for review. You
                  are responsible for verifying pricing, clinic disclaimers,
                  product claims, and copyright permissions before approving a
                  post for publishing.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Acceptable content:
                  </strong>{' '}
                  You may not use GrowthNest Digital to publish unlawful,
                  misleading, or prohibited content under Indian law or Meta’s
                  Advertising Standards. [Legal review: add industry-specific
                  medical/financial disclaimer wording]
                </li>
              </ul>
            </section>

            <section
              id="third-party-platforms"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                3. Third-party services (Meta, WhatsApp, Google)
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                Our publishing, analytics, and messaging workflows rely on
                official APIs provided by Meta (Facebook and Instagram),
                WhatsApp Business Cloud API, and Google services:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  Your use of connected social accounts remains subject to
                  Meta’s, WhatsApp’s, and Google’s own terms and platform rules.
                </li>
                <li>
                  Because Meta OAuth tokens expire periodically or may be revoked
                  if page passwords change, you agree to re-authenticate expired
                  tokens promptly when alerted in the portal or by email.
                </li>
                <li>
                  GrowthNest Digital is not liable for temporary publishing
                  delays caused by Meta Graph API outages, rate limits, or
                  platform policy reviews outside our control.
                </li>
              </ul>
            </section>

            <section
              id="pricing-and-gst"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                4. Fees, 18% GST & cancellations
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong className="text-slate-900">
                    Retainer & setup fees:
                  </strong>{' '}
                  Monthly or quarterly retainers and any applicable one-time
                  setup fee are billed in Indian Rupees (INR), plus 18% GST.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Separate Meta & WhatsApp charges:
                  </strong>{' '}
                  Official Meta and WhatsApp Business API message fees are
                  billed separately at cost, and paid social ad spend is paid
                  directly to Meta from your Ads Manager account.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Plan changes & cancellation:
                  </strong>{' '}
                  You may upgrade, downgrade, or cancel before your next billing
                  date inside Subscription settings. [Legal review: confirm
                  quarterly refund policy and 7-day overdue suspension rules]
                </li>
              </ul>
            </section>

            <section
              id="privacy-and-retention"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                5. Privacy, data retention & DPDP Act 2023
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                Our collection, third-party API usage, data retention schedules,
                and your rights under India’s Digital Personal Data Protection
                Act, 2023 (including access, correction, erasure, consent
                withdrawal, and grievance redressal) are detailed in our{' '}
                <Link
                  to="/privacy"
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
              <p className="text-sm leading-relaxed text-slate-700">
                Following account termination, portal content and media assets
                are retained for [Confirm export window, e.g., 30 days] before
                permanent deletion, while GST invoices are retained as required
                by Indian tax law.
              </p>
            </section>

            <section
              id="cookies-and-security"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                6. Cookies & portal security
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                We use essential session cookies and browser storage to keep
                your portal login authenticated, enforce two-factor security,
                and display schedules in IST. See Section 6 of our{' '}
                <Link
                  to="/privacy#cookies"
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Privacy Policy
                </Link>{' '}
                for full cookie details.
              </p>
            </section>

            <section
              id="liability-and-law"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                7. Liability & Indian governing law
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                You retain full ownership of your brand trademarks, uploaded
                media, and final paid creatives. GrowthNest Digital retains
                ownership of the portal software, workflow automations, and
                underlying templates.
              </p>
              <p className="text-sm leading-relaxed text-slate-700">
                To the maximum extent permitted by law, GrowthNest Digital’s
                aggregate liability under these Terms is capped at [Legal
                review: confirm cap — e.g., total retainer fees paid by you in
                the preceding 3 months]. These Terms are governed by the laws of
                India, with exclusive jurisdiction in the courts of [Legal
                review: confirm Bengaluru, Karnataka].
              </p>
            </section>

            <section
              id="grievance-and-requests"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-900">
                  8. Grievance Officer & contact for data requests
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                For legal notices, Terms questions, DPDP Act data requests, or
                service grievances, contact our team or designated Grievance
                Officer:
              </p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 space-y-2.5">
                <p>
                  <strong className="text-slate-900">Grievance Officer:</strong>{' '}
                  [Grievance officer name and email]
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <span>
                    <a
                      href="mailto:legal@growthnest.in"
                      className="font-medium text-[#0F766E] hover:underline"
                    >
                      legal@growthnest.in
                    </a>{' '}
                    /{' '}
                    <a
                      href="mailto:privacy@growthnest.in"
                      className="font-medium text-[#0F766E] hover:underline"
                    >
                      privacy@growthnest.in
                    </a>{' '}
                    <span className="text-slate-500">
                      ([Confirm legal & privacy email addresses])
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-2.5 tabular-nums">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <span>+91 80 4123 8910 (Mon–Sat, 9:30 AM – 7:00 PM IST)</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <span>
                    GrowthNest Digital Private Limited, 2nd Floor, 100 Feet
                    Road, Indiranagar, Bengaluru, Karnataka 560038
                  </span>
                </p>
              </div>
            </section>
          </article>
        </div>
      </main>
    </div>
  );
}
