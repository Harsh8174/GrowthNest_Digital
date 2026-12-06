import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Info, Mail, Phone } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Button } from '@/src/components/ui/button';
import { formatINR } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';

type BillingCycle = 'monthly' | 'quarterly';
type PricingPlanId = 'starter' | 'professional' | 'enterprise';

interface PricingPackage {
  id: PricingPlanId;
  name: 'Starter' | 'Professional' | 'Enterprise';
  audience: string;
  monthlyPriceInr: number;
  setupFeeInr: number;
  popular?: boolean;
  features: string[];
}

const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'starter',
    name: 'Starter',
    audience: 'For local shops, salons & single clinics',
    monthlyPriceInr: 7500,
    setupFeeInr: 2500,
    features: [
      '12 custom posts per month (Instagram & Facebook)',
      'Weekly content calendar & one-tap approval portal',
      '2 festive & regional occasion creatives per month',
      'Brand-aligned captions & local hashtag research',
      'Monthly performance summary PDF report',
      'Email & portal support (Mon–Sat, IST)',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    audience: 'For growing retail, dining & healthcare brands',
    monthlyPriceInr: 15000,
    setupFeeInr: 5000,
    popular: true,
    features: [
      '24 custom posts + 4 short Reels per month',
      'Facebook, Instagram & WhatsApp Broadcast publishing',
      'Weekly batch approvals with inline edit requests',
      'WhatsApp auto-reply & enquiry capture setup',
      '1 active local Meta ad campaign setup & pacing',
      'Priority WhatsApp & phone support in IST',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    audience: 'For multi-location & high-volume businesses',
    monthlyPriceInr: 30000,
    setupFeeInr: 10000,
    features: [
      'Unlimited posts + 8 Reels/video edits per month',
      'Up to 10 connected social & WhatsApp channels',
      'Multi-branch team approvals & role permissions',
      'Full WhatsApp Business API catalogue & booking flows',
      'Multi-campaign Meta ads management & A/B testing',
      'Dedicated Bengaluru account strategist & weekly sync',
    ],
  },
];

const FOUR_SERVICES = [
  {
    index: '01',
    title: 'Social media management',
    description:
      'Consistent Instagram and Facebook posts, festive creatives, and scheduled publishing approved by you.',
  },
  {
    index: '02',
    title: 'Social media ads',
    description:
      'Geo-targeted Meta lead and click-to-WhatsApp campaigns managed around your city and INR budget.',
  },
  {
    index: '03',
    title: 'WhatsApp automation',
    description:
      'Instant 24/7 enquiry replies, catalogue sharing, and appointment slot capture on WhatsApp Business.',
  },
  {
    index: '04',
    title: 'Monthly reporting',
    description:
      'Clear reach, engagement, and top-performing post insights delivered every month in plain English.',
  },
];

export function PricingPage() {
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  const isQuarterly = billingCycle === 'quarterly';

  const handleChoosePlan = (pkg: PricingPackage) => {
    navigate(`/signup?plan=${pkg.id}&billing=${billingCycle}`);
  };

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
              className="text-slate-900 hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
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
              to="/signup"
              className="inline-flex h-9 items-center justify-center rounded-md bg-[#0F766E] px-4 text-xs font-medium text-white transition-colors hover:bg-[#0D655E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16 space-y-14">
        {/* Page Intro & Monthly/Quarterly Toggle */}
        <section className="text-center max-w-3xl mx-auto">
          <p className="text-sm font-medium text-[#0F766E]">
            Social media management packages
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
            Transparent INR plans for Indian businesses
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Pick a monthly or quarterly Social media management retainer with
            clear deliverables, guided onboarding, and zero long-term lock-in.
          </p>

          {/* Monthly / Quarterly Billing Toggle */}
          <div className="mt-8 flex flex-col items-center gap-2.5">
            <div
              role="group"
              aria-label="Billing cycle"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
            >
              <button
                type="button"
                aria-pressed={billingCycle === 'monthly'}
                onClick={() => setBillingCycle('monthly')}
                className={cn(
                  'rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0',
                  billingCycle === 'monthly'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Monthly
              </button>

              <button
                type="button"
                aria-pressed={billingCycle === 'quarterly'}
                onClick={() => setBillingCycle('quarterly')}
                className={cn(
                  'inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0',
                  billingCycle === 'quarterly'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                <span>Quarterly</span>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    billingCycle === 'quarterly'
                      ? 'text-amber-300'
                      : 'text-amber-700'
                  )}
                >
                  Save 10%
                </span>
              </button>
            </div>

            <p className="text-xs text-slate-500">
              {isQuarterly
                ? 'Quarterly billing applies a 10% retainer discount billed every 3 months (+18% GST).'
                : 'Switch to Quarterly billing to save 10% on every monthly retainer (+18% GST).'}
            </p>
          </div>
        </section>

        {/* Three Columns: Starter, Professional, Enterprise */}
        <section
          aria-label="Social media management plans"
          className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch"
        >
          {PRICING_PACKAGES.map((pkg) => {
            const effectiveMonthly = isQuarterly
              ? Math.round(pkg.monthlyPriceInr * 0.9)
              : pkg.monthlyPriceInr;
            const quarterlyTotal = effectiveMonthly * 3;
            const quarterlySaving = pkg.monthlyPriceInr * 3 - quarterlyTotal;

            return (
              <article
                key={pkg.id}
                className={cn(
                  'flex flex-col justify-between rounded-lg border bg-white p-6 sm:p-8',
                  pkg.popular
                    ? 'border-[#0F766E] ring-1 ring-[#0F766E]'
                    : 'border-slate-200'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {pkg.name}
                    </h2>
                    {pkg.popular && (
                      <span className="text-xs font-semibold text-[#0F766E]">
                        Most popular
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-500">{pkg.audience}</p>

                  {/* Price in INR */}
                  <div className="mt-6 border-b border-slate-100 pb-5">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
                        {formatINR(effectiveMonthly)}
                      </span>
                      <span className="text-sm text-slate-500">/ month</span>
                      {isQuarterly && (
                        <span className="text-sm text-slate-400 line-through tabular-nums">
                          {formatINR(pkg.monthlyPriceInr)}
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
                      {isQuarterly ? (
                        <>
                          {formatINR(quarterlyTotal)} billed quarterly ·{' '}
                          <span className="font-semibold text-[#0F766E]">
                            Save {formatINR(quarterlySaving)}/qtr (10% off)
                          </span>
                        </>
                      ) : (
                        'Billed monthly · +18% GST'
                      )}
                    </p>

                    <p className="mt-2 text-xs font-medium text-slate-700 tabular-nums">
                      One-time setup fee: {formatINR(pkg.setupFeeInr)}
                    </p>
                  </div>

                  {/* Feature Checklist */}
                  <div className="mt-5">
                    <p className="text-xs font-semibold text-slate-900">
                      Included in {pkg.name}
                    </p>
                    <ul className="mt-3.5 space-y-2.5 text-sm text-slate-700">
                      {pkg.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-2">
                  <Button
                    type="button"
                    variant={pkg.popular ? 'default' : 'outline'}
                    className="w-full whitespace-nowrap"
                    onClick={() => handleChoosePlan(pkg)}
                  >
                    Choose plan
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </article>
            );
          })}
        </section>

        {/* Pass-through Billing Note */}
        <section
          aria-label="Third-party billing disclosure"
          className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <div className="space-y-1 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">
                Pass-through Meta & WhatsApp billing policy
              </p>
              <p className="leading-relaxed text-slate-600">
                Meta and WhatsApp Business API message charges are billed
                separately at actual Meta cost with zero agency markup. All paid
                social media ad spend is paid directly by your business to Meta
                from your own Meta Ads Manager account. Applicable 18% GST is
                itemised on every invoice.
              </p>
            </div>
          </div>
        </section>

        {/* Small Section Listing the Four Services */}
        <section aria-label="Included core services" className="space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
              Four core services under one roof
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Combine content consistency, local ad reach, and instant WhatsApp
              follow-up without managing multiple vendors.
            </p>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {FOUR_SERVICES.map((service, idx) => (
              <div
                key={service.index}
                className={cn(
                  'p-5',
                  idx >= 2 && 'sm:border-t sm:border-slate-200 lg:border-t-0'
                )}
              >
                <p className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                  {service.index}
                </p>
                <h3 className="mt-1.5 text-sm font-semibold text-slate-900">
                  {service.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {service.description}
                </p>
              </div>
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
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="hover:text-[#0F766E]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#0F766E]">
              Terms of Service
            </Link>
            <span>All amounts in INR · IST (Asia/Kolkata)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
