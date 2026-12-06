import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import heroWorkspaceImg from '@/src/assets/images/hero_growthnest_indian_smb_1796550217982.jpg';
import testimonialAnanyaImg from '@/src/assets/images/testimonial_ananya_silk_1796550218907.jpg';
import testimonialMeeraImg from '@/src/assets/images/testimonial_meera_clinic_1796550218872.jpg';
import testimonialVikramImg from '@/src/assets/images/testimonial_vikram_roastery_1796550218358.jpg';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatINR } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';

interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  business: string;
  city: string;
  metric: string;
  imageSrc: string;
  initials: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const PROOF_METRICS = [
  {
    value: '450+',
    label: 'Indian SMBs active across 18 cities',
  },
  {
    value: '< 30 sec',
    label: 'Average WhatsApp enquiry reply time',
  },
  {
    value: '94%',
    label: 'Weekly post approval rate in portal',
  },
  {
    value: '18 hrs/mo',
    label: 'Saved per store or clinic owner',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Connect your pages & share your brief',
    description:
      'Link your Facebook Page, Instagram Business account, and WhatsApp Business number in under five minutes. Tell us your festive offers, store hours, and regional languages.',
  },
  {
    step: '02',
    title: 'Review & approve posts in one tap',
    description:
      'Every Friday, your weekly creatives and captions land in your GrowthNest portal. Approve with one click or drop a comment for instant edits before anything goes live.',
  },
  {
    step: '03',
    title: 'Publish on schedule & capture every enquiry',
    description:
      'Posts publish automatically at peak Asia/Kolkata engagement windows while WhatsApp automation greets leads, shares catalogues, and books appointments round the clock.',
  },
];

const PRICING_PLANS = [
  {
    tier: 'Starter' as const,
    audience: 'For local boutiques & clinics',
    monthlyPriceInr: 4999,
    postsSummary: '12 scheduled posts per month',
    channelsSummary: 'Facebook Page & Instagram Business',
    whatsappSummary: 'Basic enquiry auto-reply greeting',
    storageSummary: '1 GB brand media library',
    popular: false,
  },
  {
    tier: 'Professional' as const,
    audience: 'For growing multi-channel brands',
    monthlyPriceInr: 11999,
    postsSummary: '30 scheduled posts + Reels per month',
    channelsSummary: 'Facebook, Instagram & WhatsApp Business',
    whatsappSummary: 'Full enquiry qualification & booking flows',
    storageSummary: '5 GB media library + monthly PDF report',
    popular: true,
  },
  {
    tier: 'Enterprise' as const,
    audience: 'For multi-location businesses',
    monthlyPriceInr: 24999,
    postsSummary: 'Unlimited posts across up to 10 channels',
    channelsSummary: 'All Meta channels + dedicated ad manager',
    whatsappSummary: 'Custom catalogue sync & CRM handoff',
    storageSummary: '25 GB media library + priority support',
    popular: false,
  },
];

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't_ananya',
    quote:
      'Before GrowthNest, festive season posts went up late and Instagram DMs sat unanswered overnight. Now every saree carousel is approved by Friday evening and WhatsApp replies with our store catalogue in seconds.',
    author: 'Ananya Deshmukh',
    role: 'Founder',
    business: 'Kaveri Silk Emporium',
    city: 'Bengaluru, Karnataka',
    metric: '+142% WhatsApp enquiries in 90 days',
    imageSrc: testimonialAnanyaImg,
    initials: 'AD',
  },
  {
    id: 't_vikram',
    quote:
      'Seeing our entire month of Reels and Facebook weekend offers inside one calendar saves me six hours every week. Our local Indiranagar ad campaigns brought steady footfall without wasting budget.',
    author: 'Vikram Menon',
    role: 'Co-founder',
    business: 'Deccan Roastery Co.',
    city: 'Hyderabad, Telangana',
    metric: '3.4x return on local Meta ad spend',
    imageSrc: testimonialVikramImg,
    initials: 'VM',
  },
  {
    id: 't_meera',
    quote:
      'Patients often message after 9 PM asking for dental consultation slots and pricing. Automated WhatsApp replies confirm their preferred morning time without our front desk chasing missed chats.',
    author: 'Dr. Meera Iyer',
    role: 'Clinic Director',
    business: 'Aarav Dental Studio',
    city: 'Chennai, Tamil Nadu',
    metric: '48 consultations booked per month via WhatsApp',
    imageSrc: testimonialMeeraImg,
    initials: 'MI',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq_1',
    question: 'How quickly can GrowthNest Digital set up my business accounts?',
    answer:
      'Onboarding takes less than 48 hours. Once you book a demo and choose a plan, our team helps you connect your Facebook Page, Instagram Business profile, and WhatsApp Business number during a single 20-minute guided call.',
  },
  {
    id: 'faq_2',
    question: 'Do posts go live automatically without my approval?',
    answer:
      'Never unless you enable auto-approve. Every post created by our team enters your Content Calendar as "Needs approval". You can approve with one tap, request caption edits, or reschedule any slot in Asia/Kolkata time.',
  },
  {
    id: 'faq_3',
    question: 'Can you run WhatsApp automation on my existing business number?',
    answer:
      'Yes. We connect via the official Meta WhatsApp Business Cloud API. You can either migrate your existing business phone number or set up a dedicated WhatsApp number with instant welcome replies, catalogue menus, and appointment capture.',
  },
  {
    id: 'faq_4',
    question: 'What is included in the monthly INR plans, and are ad spends separate?',
    answer:
      'Monthly retainers cover strategy, post design, captions, scheduled publishing, WhatsApp workflow setup, and monthly PDF performance reports. Your Meta ad budget is paid directly to Meta in INR at actuals with full spend visibility.',
  },
  {
    id: 'faq_5',
    question: 'Is GST invoicing provided, and can I switch plans anytime?',
    answer:
      'Yes. Every monthly invoice includes a 18% GST breakdown with HSN/SAC details and downloadable PDF receipts inside your Billing portal. You can upgrade, downgrade, or pause your plan before your next billing cycle with zero lock-in.',
  },
];

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedPortraits, setFailedPortraits] = useState<Record<string, boolean>>({});

  // Testimonials carousel
  const [activeSlide, setActiveSlide] = useState(0);

  // FAQ accordion (first item open by default for immediate clarity)
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq_1');

  // Demo booking modal
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoBusiness, setDemoBusiness] = useState('');
  const [demoMobile, setDemoMobile] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoCity, setDemoCity] = useState('');
  const [demoPlan, setDemoPlan] = useState<'Starter' | 'Professional' | 'Enterprise'>('Professional');
  const [demoError, setDemoError] = useState<string | null>(null);
  const [isSubmittingDemo, setIsSubmittingDemo] = useState(false);
  const [demoConfirmed, setDemoConfirmed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDemoModalOpen && !isSubmittingDemo) {
        setIsDemoModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDemoModalOpen, isSubmittingDemo]);

  const openDemoModal = (
    preselectedPlan: 'Starter' | 'Professional' | 'Enterprise' = 'Professional'
  ) => {
    setDemoPlan(preselectedPlan);
    setDemoError(null);
    setDemoConfirmed(false);
    setIsDemoModalOpen(true);
    setMobileMenuOpen(false);
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDemoError(null);

    if (!demoName.trim()) {
      setDemoError('Please enter your full name.');
      return;
    }
    if (!demoBusiness.trim()) {
      setDemoError('Please enter your business name.');
      return;
    }
    const digits = demoMobile.replace(/\D/g, '');
    if (digits.length !== 10) {
      setDemoError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(demoEmail.trim())) {
      setDemoError('Please enter a valid work email address.');
      return;
    }

    setIsSubmittingDemo(true);
    window.setTimeout(() => {
      setIsSubmittingDemo(false);
      setDemoConfirmed(true);
    }, 450);
  };

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const currentTestimonial = TESTIMONIALS[activeSlide];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navigation Bar: 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Brand wordmark */}
          <Link to="/" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#services"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Services
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              How it works
            </a>
            <Link
              to="/pricing"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </Link>
            <a
              href="#faq"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
            <Link
              to="/login"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Client login
            </Link>
          </nav>

          {/* Zone 3: 1 primary CTA + mobile drawer button */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              onClick={() => openDemoModal('Professional')}
              className="hidden sm:inline-flex whitespace-nowrap shrink-0"
            >
              Book a free demo
            </Button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-slate-200 bg-white px-4 py-4 space-y-2 md:hidden"
          >
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Services
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              How it works
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Pricing
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              FAQ
            </a>
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Client login
            </Link>
            <div className="pt-2">
              <Button
                type="button"
                className="w-full"
                onClick={() => openDemoModal('Professional')}
              >
                Book a free demo
              </Button>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-14 sm:px-6 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#0F766E]">
                Built for small and mid-sized Indian businesses
              </p>

              <h1 className="font-display mt-3 text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-slate-900 [text-wrap:balance]">
                Never miss a post or an enquiry again
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Done-for-you Instagram, Facebook, and WhatsApp marketing with
                one-tap post approvals, local Meta ad campaigns, and instant
                WhatsApp replies in IST.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => openDemoModal('Professional')}
                  className="whitespace-nowrap shrink-0"
                >
                  Book a free demo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>

                <a
                  href="#pricing"
                  className="inline-flex h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-6 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  See pricing
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span>48-hour guided setup</span>
                <span aria-hidden="true">·</span>
                <span>18% GST invoices</span>
                <span aria-hidden="true">·</span>
                <span>Bengaluru support team</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                {!heroImgFailed ? (
                  <img
                    src={heroWorkspaceImg}
                    alt="Indian retail store founders reviewing scheduled Instagram posts and WhatsApp customer enquiries on a tablet in their Bengaluru studio"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-teal-900 via-[#0F766E] to-slate-900 p-8 text-center text-white">
                    <CalendarCheck2
                      className="h-10 w-10 text-amber-400"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-base font-semibold">
                      Content Calendar · Meta Ads · WhatsApp Automation
                    </p>
                    <p className="mt-1 text-xs text-teal-100">
                      Built for Indian retail, clinics, restaurants & service brands
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Proof Strip */}
          <div className="mt-12 grid grid-cols-2 rounded-lg border border-slate-200 bg-white lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            {PROOF_METRICS.map((item) => (
              <div key={item.label} className="px-5 py-5 sm:px-6">
                <p className="font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 text-xs leading-snug text-slate-600 sm:text-sm">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Three Service Cards */}
        <section
          id="services"
          className="border-t border-slate-200 bg-slate-50/70 py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#0F766E]">Services</p>
              <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                Everything your business needs to stay visible and convert local enquiries
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                No juggling freelance designers, ad dashboards, and missed phone messages. One accountable team and portal handles the whole pipeline.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Service Card 1 */}
              <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                    01 · CONTENT & PUBLISHING
                  </p>
                  <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-slate-900">
                    Social media management
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Consistent Instagram Reels, Facebook carousels, and festive campaign creatives tailored for Indian regional calendars — always reviewed by you before going live.
                  </p>

                  <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>
                        Weekly batch of designed posts & regional captions in your portal
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>
                        One-tap approval or inline feedback before scheduled IST publishing
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>
                        Monthly reach and top-performing post report in plain English
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>Instagram · Facebook</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    12 to 30+ posts/month
                  </span>
                </div>
              </article>

              {/* Service Card 2 */}
              <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                    02 · PAID LEAD GENERATION
                  </p>
                  <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-slate-900">
                    Social media ads
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Hyper-local Meta ad campaigns targeting buyers within your city or pin-code radius, driving direct WhatsApp conversations, store walk-ins, and consultation bookings.
                  </p>

                  <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>
                        Click-to-WhatsApp and lead-form ads optimised for low cost per lead
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>
                        City, neighbourhood, and festive offer targeting in INR budgets
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>
                        Weekly budget pacing checks so ad spend never runs unmonitored
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>Meta Ads Manager · Local Radius</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    Transparent INR reporting
                  </span>
                </div>
              </article>

              {/* Service Card 3 (Featured Full-Width Editorial Row) */}
              <article className="grid grid-cols-1 gap-8 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="font-mono text-xs font-semibold text-amber-700 tabular-nums">
                    03 · INSTANT ENQUIRY CAPTURE
                  </p>
                  <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-slate-900">
                    WhatsApp automation
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    Turn late-night Instagram DMs, ad clicks, and website enquiries into structured leads. Our WhatsApp Business flows answer common pricing questions, share brochures, and book callbacks automatically.
                  </p>

                  <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>Instant 24/7 greeting in English & regional languages</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>Automated product catalogue & rate card delivery</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>Appointment slot capture synced with your team</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>Official Meta Cloud API with green compliance</span>
                    </li>
                  </ul>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <MessageCircle
                          className="h-3.5 w-3.5 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        Automated WhatsApp Enquiry Flow
                      </span>
                      <span className="tabular-nums">10:42 PM IST</span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-slate-700">
                        <span className="font-semibold text-slate-900">
                          Customer:
                        </span>{' '}
                        Hi, saw your bridal silk reel on Instagram. Are these available in Bengaluru this weekend?
                      </div>

                      <div className="rounded-md border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-slate-800">
                        <span className="font-semibold text-[#0F766E]">
                          Auto-reply (4s):
                        </span>{' '}
                        Namaste! Yes, our festive Kanchipuram collection is in stock at Indiranagar. Would you like our PDF lookbook or a private trial slot tomorrow?
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works (3-Step Section) */}
        <section id="how-it-works" className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#0F766E]">How it works</p>
              <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                Live in three clear steps, without adding work to your week
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div key={item.step} className="p-6 sm:p-8">
                  <p className="font-mono text-sm font-bold text-[#0F766E] tabular-nums">
                    Step {item.step}
                  </p>
                  <h3 className="font-display mt-3 text-lg font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section (Target for "See pricing" button) */}
        <section
          id="pricing"
          className="border-t border-slate-200 bg-slate-50/70 py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#0F766E]">
                  Transparent monthly pricing
                </p>
                <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                  Simple INR plans built to scale with your business
                </h2>
              </div>
              <div className="flex flex-col items-start gap-1.5 sm:items-end">
                <p className="text-xs text-slate-500">
                  All prices in INR · +18% GST · Cancel or switch anytime
                </p>
                <Link
                  to="/pricing"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline whitespace-nowrap"
                >
                  Compare monthly & quarterly plans
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {PRICING_PLANS.map((plan) => (
                <div
                  key={plan.tier}
                  className={cn(
                    'flex flex-col justify-between rounded-lg border bg-white p-6 sm:p-8',
                    plan.popular
                      ? 'border-[#0F766E] ring-1 ring-[#0F766E]'
                      : 'border-slate-200'
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {plan.tier}
                      </h3>
                      {plan.popular && (
                        <span className="text-xs font-semibold text-[#0F766E]">
                          Most popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{plan.audience}</p>

                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                        {formatINR(plan.monthlyPriceInr)}
                      </span>
                      <span className="text-sm text-slate-500">/ month</span>
                    </div>

                    <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
                      <li className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        <span>{plan.postsSummary}</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        <span>{plan.channelsSummary}</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        <span>{plan.whatsappSummary}</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        <span>{plan.storageSummary}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-8">
                    <Button
                      type="button"
                      variant={plan.popular ? 'default' : 'outline'}
                      className="w-full whitespace-nowrap"
                      onClick={() => openDemoModal(plan.tier)}
                    >
                      Book a free demo
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Carousel */}
        <section id="testimonials" className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="text-sm font-medium text-[#0F766E]">
                  Client stories
                </p>
                <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                  Trusted by retail stores, cafes, and clinics across India
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Previous testimonial"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <span className="px-2 text-xs font-medium text-slate-500 tabular-nums">
                  {activeSlide + 1} / {TESTIMONIALS.length}
                </span>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Next testimonial"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="Client testimonials"
              className="mt-8 rounded-lg border border-slate-200 bg-white p-6 sm:p-10"
            >
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
                <div className="md:col-span-4 lg:col-span-3">
                  <div className="aspect-square w-full max-w-[240px] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    {!failedPortraits[currentTestimonial.id] ? (
                      <img
                        src={currentTestimonial.imageSrc}
                        alt={`${currentTestimonial.author}, ${currentTestimonial.role} at ${currentTestimonial.business}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedPortraits((prev) => ({
                            ...prev,
                            [currentTestimonial.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#0F766E] text-2xl font-bold text-white">
                        {currentTestimonial.initials}
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-8 lg:col-span-9">
                  <p className="text-sm font-semibold text-[#0F766E] tabular-nums">
                    {currentTestimonial.metric}
                  </p>
                  <blockquote className="mt-3 text-lg leading-relaxed text-slate-900 sm:text-xl">
                    “{currentTestimonial.quote}”
                  </blockquote>
                  <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                    <span className="font-semibold text-slate-900">
                      {currentTestimonial.author}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {currentTestimonial.role}, {currentTestimonial.business}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentTestimonial.city}</span>
                  </div>
                </div>
              </div>

              {/* Carousel Selector Strip */}
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
                {TESTIMONIALS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-current={activeSlide === idx ? 'true' : undefined}
                    className={cn(
                      'rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                      activeSlide === idx
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    )}
                  >
                    {item.business}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Accordion (5 Questions) */}
        <section
          id="faq"
          className="border-t border-slate-200 bg-slate-50/70 py-16 lg:py-20"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="text-center">
              <p className="text-sm font-medium text-[#0F766E]">FAQ</p>
              <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                Common questions from Indian business owners
              </h2>
            </div>

            <div className="mt-10 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() =>
                          setOpenFaqId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E] sm:text-base"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={cn(
                            'h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200',
                            isOpen && 'rotate-180 text-[#0F766E]'
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <div
                        id={panelId}
                        className="px-6 pb-5 text-sm leading-relaxed text-slate-600"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Conversion Band */}
        <section className="bg-[#0F766E] py-14 text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl [text-wrap:balance]">
                Ready to see your business calendar & WhatsApp flow live?
              </h2>
              <p className="mt-2 text-sm text-teal-100 sm:text-base">
                Book a 20-minute walkthrough tailored to your city, industry, and monthly budget.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openDemoModal('Professional')}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#F59E0B] px-6 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
              >
                Book a free demo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Contact Details */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandMark variant="dark" size="sm" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
                GrowthNest Digital helps small and mid-sized Indian businesses
                stay consistent on Instagram, Facebook, and WhatsApp without
                agency guesswork.
              </p>
            </div>

            <div className="md:col-span-4 space-y-3 text-sm text-slate-600">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Contact details
              </h3>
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
              <p className="flex items-center gap-2.5">
                <Mail
                  className="h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <a
                  href="mailto:hello@growthnest.in"
                  className="hover:text-[#0F766E] hover:underline"
                >
                  hello@growthnest.in
                </a>
              </p>
              <p className="flex items-center gap-2.5 tabular-nums">
                <Phone
                  className="h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <a
                  href="tel:+918041238910"
                  className="hover:text-[#0F766E] hover:underline"
                >
                  +91 80 4123 8910
                </a>
                <span className="text-xs text-slate-500">
                  (Mon–Sat, 9:30 AM – 7:00 PM IST)
                </span>
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm text-slate-600">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Explore
              </h3>
              <ul className="space-y-2">
                <li>
                  <a href="#services" className="hover:text-[#0F766E]">
                    Services
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#0F766E]">
                    How it works
                  </a>
                </li>
                <li>
                  <Link to="/pricing" className="hover:text-[#0F766E]">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/case-studies" className="hover:text-[#0F766E]">
                    Case studies
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#0F766E]">
                    Contact & book demo
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#0F766E]">
                    Client portal login
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-[#0F766E]">
                    Create business account
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 GrowthNest Digital Private Limited. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/privacy" className="hover:text-[#0F766E]">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-[#0F766E]">
                Terms of Service
              </Link>
              <span>IST (Asia/Kolkata)</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Book a Free Demo Modal */}
      {isDemoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => {
            if (!isSubmittingDemo) setIsDemoModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="demo-modal-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  Book a free demo
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  See how GrowthNest Digital manages posts, Meta ads, and WhatsApp replies for your business.
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmittingDemo}
                onClick={() => setIsDemoModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {demoConfirmed ? (
              <div className="mt-6 space-y-4">
                <Alert variant="success">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>
                    <strong>Demo request confirmed.</strong> Our Bengaluru onboarding specialist will message{' '}
                    <span className="tabular-nums">+91 {demoMobile}</span> on WhatsApp within 2 business hours to confirm your slot.
                  </AlertDescription>
                </Alert>

                <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1">
                  <p>
                    <strong className="text-slate-900">Business:</strong>{' '}
                    {demoBusiness}
                  </p>
                  <p>
                    <strong className="text-slate-900">Selected plan:</strong>{' '}
                    {demoPlan}
                  </p>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsDemoModalOpen(false)}
                  >
                    Close
                  </Button>
                  <Link
                    to="/signup"
                    className="inline-flex h-9 items-center justify-center rounded-md bg-[#0F766E] px-4 text-xs font-medium text-white hover:bg-[#0D655E]"
                  >
                    Create portal account
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDemoSubmit} className="mt-5 space-y-4">
                {demoError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                    <AlertDescription>{demoError}</AlertDescription>
                  </Alert>
                )}

                <div>
                  <Label htmlFor="demo-name">Your name</Label>
                  <Input
                    id="demo-name"
                    type="text"
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    placeholder="Rajesh Kulkarni"
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="demo-business">Business name</Label>
                  <Input
                    id="demo-business"
                    type="text"
                    value={demoBusiness}
                    onChange={(e) => setDemoBusiness(e.target.value)}
                    placeholder="Kulkarni Jewellers & Crafts"
                    className="mt-1.5"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="demo-mobile">WhatsApp / Mobile</Label>
                    <div className="mt-1.5 flex">
                      <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-2.5 text-xs font-medium text-slate-600 tabular-nums">
                        +91
                      </span>
                      <Input
                        id="demo-mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={demoMobile}
                        onChange={(e) =>
                          setDemoMobile(
                            e.target.value.replace(/\D/g, '').slice(0, 10)
                          )
                        }
                        placeholder="9845012345"
                        className="rounded-l-none tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="demo-city">City</Label>
                    <Input
                      id="demo-city"
                      type="text"
                      value={demoCity}
                      onChange={(e) => setDemoCity(e.target.value)}
                      placeholder="Pune, Maharashtra"
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="demo-email">Email address</Label>
                  <Input
                    id="demo-email"
                    type="email"
                    value={demoEmail}
                    onChange={(e) => setDemoEmail(e.target.value)}
                    placeholder="rajesh@kulkarnicrafts.in"
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="demo-plan">Plan of interest</Label>
                  <select
                    id="demo-plan"
                    value={demoPlan}
                    onChange={(e) =>
                      setDemoPlan(
                        e.target.value as 'Starter' | 'Professional' | 'Enterprise'
                      )
                    }
                    className="mt-1.5 flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    <option value="Starter">Starter (₹4,999/mo)</option>
                    <option value="Professional">Professional (₹11,999/mo)</option>
                    <option value="Enterprise">Enterprise (₹24,999/mo)</option>
                  </select>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSubmittingDemo}
                    onClick={() => setIsDemoModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isSubmittingDemo}
                  >
                    {isSubmittingDemo ? 'Booking...' : 'Confirm demo request'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
