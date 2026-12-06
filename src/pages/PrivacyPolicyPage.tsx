import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';

const TOC_ITEMS = [
  { id: 'what-we-collect', label: '1. What data we collect' },
  { id: 'how-we-use-data', label: '2. How we use your data' },
  {
    id: 'third-party-services',
    label: '3. Third-party services (Meta, WhatsApp, Google)',
  },
  { id: 'data-retention', label: '4. Data retention' },
  {
    id: 'dpdp-act-rights',
    label: '5. Your rights under the DPDP Act 2023',
  },
  { id: 'cookies', label: '6. Cookie use' },
  { id: 'grievance-officer', label: '7. Grievance Officer' },
  { id: 'data-requests', label: '8. Contact for data requests' },
];

export function PrivacyPolicyPage() {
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
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            This Privacy Policy explains in plain English how GrowthNest Digital
            collects, uses, stores, and protects personal and business
            information when you use our website, client portal, and managed
            social media or WhatsApp services.
          </p>
          <p className="mt-2 text-xs text-amber-800">
            Note: Items marked in square brackets require final sign-off by{' '}
            [Legal counsel name / firm] prior to commercial publication.
          </p>
        </div>

        {/* 2-Column Content Layout: Sticky Table of Contents + Policy Prose */}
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

            <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500 space-y-1.5">
              <p>
                Looking for service rules?{' '}
                <Link
                  to="/terms"
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Read Terms of Service
                </Link>
              </p>
            </div>
          </aside>

          {/* Legal Document Body */}
          <article className="rounded-lg border border-slate-200 bg-white p-6 sm:p-10 space-y-10 lg:col-span-8">
            <section id="what-we-collect" className="scroll-mt-8 space-y-3">
              <h2 className="font-display text-xl font-bold text-slate-900">
                1. What data we collect
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                We collect only the information needed to run your GrowthNest
                Digital account, publish approved content, and reply to customer
                enquiries on your behalf:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong className="text-slate-900">
                    Account & business contact details:
                  </strong>{' '}
                  Your full name, work email address, +91 mobile number,
                  business name, city, industry, GSTIN, and billing address.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Content & media assets:
                  </strong>{' '}
                  Images, videos, captions, approval comments, and brand
                  guidelines uploaded to your Media Library or Content Calendar.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Connected channel permissions:
                  </strong>{' '}
                  OAuth access tokens, Page IDs, and handle metadata for your
                  connected Facebook Page, Instagram Business profile, and
                  WhatsApp Business number.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Billing & payment records:
                  </strong>{' '}
                  Plan tier, GST invoice history, and masked payment method
                  references ([Confirm payment gateway partner name, e.g.,
                  Razorpay / Stripe India]). We never store raw card numbers or
                  CVVs.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Technical & security logs:
                  </strong>{' '}
                  Browser type, IP address, login timestamps in IST, and session
                  activity to protect against unauthorised access.
                </li>
              </ul>
            </section>

            <section
              id="how-we-use-data"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                2. How we use your data
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                We use your personal and business data strictly for delivering
                and improving the services you signed up for:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  Creating your client portal workspace, weekly content
                  calendars, and approval workflows.
                </li>
                <li>
                  Publishing posts you have approved at your chosen Asia/Kolkata
                  (IST) schedule.
                </li>
                <li>
                  Running automated WhatsApp enquiry replies and delivering
                  monthly performance summary reports.
                </li>
                <li>
                  Sending service notifications (such as posts waiting for
                  approval, token expiry reminders, failed publish alerts, and
                  GST invoices).
                </li>
                <li>
                  Preventing fraud, verifying two-factor logins, and meeting
                  Indian accounting and tax obligations.
                </li>
              </ul>
            </section>

            <section
              id="third-party-services"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                3. Third-party services (Meta, WhatsApp, Google)
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                To schedule posts, display analytics, and automate enquiries,
                GrowthNest Digital connects with trusted third-party APIs under
                your explicit authorisation:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong className="text-slate-900">
                    Meta Platforms (Facebook & Instagram):
                  </strong>{' '}
                  We use the official Meta Graph API to publish approved posts,
                  manage ad reporting, and fetch reach/engagement metrics. Your
                  data on Facebook and Instagram is also governed by Meta’s
                  Privacy Policy.
                </li>
                <li>
                  <strong className="text-slate-900">
                    WhatsApp Business Cloud API (Meta):
                  </strong>{' '}
                  Used to send automated greeting replies, catalogues, and
                  booking confirmations from your authorised business number.
                  [Legal review: confirm message payload retention period in
                  n8n / database logs]
                </li>
                <li>
                  <strong className="text-slate-900">Google services:</strong>{' '}
                  Used for [Specify exact Google services in production — e.g.,
                  Google Analytics, Gemini AI image/caption drafting, or Google
                  Cloud hosting in Mumbai region].
                </li>
              </ul>
              <p className="text-sm leading-relaxed text-slate-700">
                We never sell, rent, or trade your business data or customer
                enquiries to third-party data brokers. [Legal review: insert
                link to current sub-processor list and hosting region details]
              </p>
            </section>

            <section
              id="data-retention"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                4. Data retention
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                We keep your information only for as long as needed to provide
                your active subscription or comply with Indian law:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong className="text-slate-900">
                    Active client portal data:
                  </strong>{' '}
                  Retained throughout your active plan so you can view post
                  history, monthly reports, and media files.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Social & WhatsApp access tokens:
                  </strong>{' '}
                  Revoked and deleted immediately when you disconnect a channel
                  in Settings or close your account.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Closed accounts & uploaded media:
                  </strong>{' '}
                  Deleted or anonymised within [Confirm deletion window, e.g.,
                  30 days] of account closure unless you ask for earlier
                  removal.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Tax & GST billing records:
                  </strong>{' '}
                  Retained for [Confirm statutory period, e.g., 8 years] as
                  required under Indian GST and Income Tax regulations.
                </li>
              </ul>
            </section>

            <section
              id="dpdp-act-rights"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                5. Your rights under the Digital Personal Data Protection Act,
                2023
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                If you are located in India, the Digital Personal Data
                Protection Act, 2023 (DPDP Act) gives you clear rights over your
                personal data as a Data Principal:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong className="text-slate-900">Right to access:</strong>{' '}
                  Ask for a plain-English summary of the personal data we hold
                  about you and how it is processed.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Right to correction & updating:
                  </strong>{' '}
                  Correct inaccurate or outdated profile, email, or +91 mobile
                  details directly in Account Settings or by writing to us.
                </li>
                <li>
                  <strong className="text-slate-900">Right to erasure:</strong>{' '}
                  Ask us to delete your personal data when it is no longer
                  required for your service, except where retention is mandated
                  by GST or tax law.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Right to withdraw consent:
                  </strong>{' '}
                  Withdraw consent for email summaries, optional cookies, or
                  connected Meta/WhatsApp channels at any time without affecting
                  prior lawful processing.
                </li>
                <li>
                  <strong className="text-slate-900">Right to nominate:</strong>{' '}
                  Nominate another person to exercise your DPDP Act rights in
                  the event of death or incapacity. [Legal review: confirm
                  portal/email workflow for recording nominations]
                </li>
                <li>
                  <strong className="text-slate-900">
                    Right to grievance redressal:
                  </strong>{' '}
                  Raise a complaint with our Grievance Officer below, and
                  escalate unresolved complaints to the Data Protection Board of
                  India.
                </li>
              </ul>
            </section>

            <section
              id="cookies"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                6. Cookie use
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                We use minimal browser cookies and local storage tokens to keep
                the GrowthNest portal reliable and secure:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong className="text-slate-900">Essential cookies:</strong>{' '}
                  Required to keep you signed in, remember your security session,
                  and apply Asia/Kolkata timezone formatting.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Preference & analytics cookies:
                  </strong>{' '}
                  Help us understand which portal pages are slow or need
                  improvement. [Legal review: confirm whether third-party
                  analytics cookies are enabled on public marketing pages and add
                  opt-in banner if needed]
                </li>
              </ul>
              <p className="text-sm leading-relaxed text-slate-700">
                You can block or clear cookies anytime in your browser settings,
                though disabling essential cookies will log you out of the
                client portal.
              </p>
            </section>

            <section
              id="grievance-officer"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-slate-900">
                7. Grievance Officer
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                In accordance with the Information Technology Act, 2000 and the
                Digital Personal Data Protection Act, 2023, you may contact our
                designated Grievance Officer for any privacy complaints or
                consent-redressal requests:
              </p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 space-y-2">
                <p>
                  <strong className="text-slate-900">Grievance Officer:</strong>{' '}
                  [Grievance officer name and email]
                </p>
                <p>
                  <strong className="text-slate-900">Contact phone:</strong>{' '}
                  [Grievance officer direct phone number, Mon–Sat IST]
                </p>
                <p>
                  <strong className="text-slate-900">Response timeline:</strong>{' '}
                  [Confirm acknowledgement within 24–48 hours and resolution SLA
                  under DPDP Rules]
                </p>
                <p>
                  <strong className="text-slate-900">Postal address:</strong>{' '}
                  GrowthNest Digital Private Limited, 2nd Floor, 100 Feet Road,
                  Indiranagar, Bengaluru, Karnataka 560038
                </p>
              </div>
            </section>

            <section
              id="data-requests"
              className="scroll-mt-8 border-t border-slate-100 pt-8 space-y-4"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-5 w-5 text-[#0F766E]"
                  aria-hidden="true"
                />
                <h2 className="font-display text-xl font-bold text-slate-900">
                  8. Contact for data requests
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                To request a copy of your data, update business records,
                withdraw consent, or request account deletion, please email our
                privacy team with your registered business name and email:
              </p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 space-y-2.5">
                <p className="flex items-center gap-2.5">
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <span>
                    <a
                      href="mailto:privacy@growthnest.in"
                      className="font-medium text-[#0F766E] hover:underline"
                    >
                      privacy@growthnest.in
                    </a>{' '}
                    <span className="text-slate-500">
                      ([Confirm dedicated privacy alias])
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
                    2nd Floor, 100 Feet Road, Indiranagar, Bengaluru, Karnataka
                    560038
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
