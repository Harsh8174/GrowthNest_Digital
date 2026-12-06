import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatDateIST } from '@/src/lib/format';
import {
  ApiError,
  DemoBookingConfirmation,
  submitDemoBooking,
} from '@/src/services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

const INDUSTRIES = [
  'Retail & Apparel Boutiques',
  'Restaurants, Cafes & Cloud Kitchens',
  'Healthcare, Dental & Clinics',
  'Salon, Spa & Wellness',
  'Jewellery & Handicrafts',
  'Real Estate & Interiors',
  'Education & Coaching',
  'Professional & B2B Services',
  'Other',
];

const TIME_SLOTS_IST = [
  '10:00 AM – 10:30 AM IST',
  '11:30 AM – 12:00 PM IST',
  '02:30 PM – 03:00 PM IST',
  '04:00 PM – 04:30 PM IST',
  '05:30 PM – 06:00 PM IST',
];

const WHATSAPP_PREFILL_TEXT =
  'Hi GrowthNest Digital team, I would like to schedule a quick demo of your social media management and WhatsApp automation plans for my business.';

const WHATSAPP_HREF = `https://wa.me/918041238910?text=${encodeURIComponent(
  WHATSAPP_PREFILL_TEXT
)}`;

interface FormErrors {
  name?: string;
  businessName?: string;
  industry?: string;
  city?: string;
  mobileNumber?: string;
  email?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
}

type TouchedMap = {
  [K in keyof FormErrors]?: boolean;
};

export function ContactPage() {
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [city, setCity] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('2026-12-07');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(
    TIME_SLOTS_IST[0]
  );
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedMap>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] =
    useState<DemoBookingConfirmation | null>(null);

  const validateField = (
    field: keyof FormErrors,
    overrides?: Partial<Record<keyof FormErrors, string>>
  ): string | undefined => {
    const values = {
      name: overrides?.name ?? name,
      businessName: overrides?.businessName ?? businessName,
      industry: overrides?.industry ?? industry,
      city: overrides?.city ?? city,
      mobileNumber: overrides?.mobileNumber ?? mobileNumber,
      email: overrides?.email ?? email,
      preferredDate: overrides?.preferredDate ?? preferredDate,
      preferredTimeSlot: overrides?.preferredTimeSlot ?? preferredTimeSlot,
    };

    switch (field) {
      case 'name':
        return values.name.trim() ? undefined : 'Enter your full name.';
      case 'businessName':
        return values.businessName.trim()
          ? undefined
          : 'Enter your business name.';
      case 'industry':
        return values.industry ? undefined : 'Select your business industry.';
      case 'city':
        return values.city.trim() ? undefined : 'Enter your city.';
      case 'mobileNumber': {
        const digits = values.mobileNumber.replace(/\D/g, '');
        if (!digits) return 'Enter your 10-digit Indian mobile number.';
        if (!INDIAN_MOBILE_REGEX.test(digits)) {
          return 'Enter a valid 10-digit Indian mobile number starting with 6 to 9.';
        }
        return undefined;
      }
      case 'email': {
        const trimmed = values.email.trim();
        if (!trimmed) return 'Enter your email address.';
        if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
        return undefined;
      }
      case 'preferredDate':
        return values.preferredDate
          ? undefined
          : 'Choose a preferred demo date.';
      case 'preferredTimeSlot':
        return values.preferredTimeSlot
          ? undefined
          : 'Choose a preferred IST time slot.';
    }
  };

  const handleBlur = (field: keyof FormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field) }));
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setMobileNumber(digitsOnly);
    if (serverError) setServerError(null);
    if (touched.mobileNumber) {
      setErrors((prev) => ({
        ...prev,
        mobileNumber: validateField('mobileNumber', {
          mobileNumber: digitsOnly,
        }),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: FormErrors = {
      name: validateField('name'),
      businessName: validateField('businessName'),
      industry: validateField('industry'),
      city: validateField('city'),
      mobileNumber: validateField('mobileNumber'),
      email: validateField('email'),
      preferredDate: validateField('preferredDate'),
      preferredTimeSlot: validateField('preferredTimeSlot'),
    };

    setTouched({
      name: true,
      businessName: true,
      industry: true,
      city: true,
      mobileNumber: true,
      email: true,
      preferredDate: true,
      preferredTimeSlot: true,
    });
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitDemoBooking({
        name,
        businessName,
        industry,
        city,
        mobileNumber,
        email,
        preferredDate,
        preferredTimeSlot,
        message,
      });
      setConfirmation(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError(
          'Unable to schedule your demo right now. Please try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetDemoForm = () => {
    setConfirmation(null);
    setName('');
    setBusinessName('');
    setIndustry('');
    setCity('');
    setMobileNumber('');
    setEmail('');
    setPreferredDate('2026-12-07');
    setPreferredTimeSlot(TIME_SLOTS_IST[0]);
    setMessage('');
    setErrors({});
    setTouched({});
    setServerError(null);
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
              to="/#services"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Services
            </Link>
            <Link
              to="/pricing"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </Link>
            <Link
              to="/contact"
              className="text-slate-900 hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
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

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        {/* Page Heading */}
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#0F766E]">
            Contact & demo booking
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
            Schedule a personalised walkthrough for your business
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Tell us about your store, clinic, or brand and choose an IST slot.
            We will show you live content approval flows, Meta ads reporting,
            and WhatsApp enquiry automation.
          </p>
        </div>

        {/* Main 2-Column Split: Booking Form / Confirmation + Side Panel */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Booking Form OR Confirmation Screen */}
          <div className="lg:col-span-7">
            {confirmation ? (
              <section
                aria-label="Demo request confirmation"
                className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#0F766E] tabular-nums">
                      Reference: {confirmation.referenceId}
                    </p>
                    <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-900">
                      Your demo request is confirmed
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Thank you, {confirmation.booking.name}. We have reserved
                      your walkthrough request for{' '}
                      <strong className="text-slate-900">
                        {confirmation.booking.businessName}
                      </strong>
                      .
                    </p>
                  </div>
                </div>

                {/* Booked Slot Summary */}
                <div className="mt-6 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">
                      Preferred date & slot
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                      {formatDateIST(confirmation.booking.preferredDate)} ·{' '}
                      {confirmation.booking.preferredTimeSlot}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">
                      Industry & location
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-900">
                      {confirmation.booking.industry} ·{' '}
                      {confirmation.booking.city}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">WhatsApp / Mobile</p>
                    <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                      +91 {confirmation.booking.mobileNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="mt-0.5 font-semibold text-slate-900 break-all">
                      {confirmation.booking.email}
                    </p>
                  </div>
                </div>

                {/* Next Steps */}
                <div className="mt-7">
                  <h3 className="text-sm font-semibold text-slate-900">
                    What happens next
                  </h3>
                  <ol className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                    <li className="flex items-start gap-3.5 p-4">
                      <span className="font-mono text-xs font-bold text-[#0F766E] tabular-nums pt-0.5">
                        01
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Calendar invite & WhatsApp ping within 2 hours
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          Our Bengaluru team will send a meeting link to{' '}
                          {confirmation.booking.email} and confirm on +91{' '}
                          {confirmation.booking.mobileNumber}.
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3.5 p-4">
                      <span className="font-mono text-xs font-bold text-[#0F766E] tabular-nums pt-0.5">
                        02
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Quick pre-call review of your social presence
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          We prepare sample content calendar ideas and local ad
                          targeting benchmarks for {confirmation.booking.industry}{' '}
                          in {confirmation.booking.city}.
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3.5 p-4">
                      <span className="font-mono text-xs font-bold text-[#0F766E] tabular-nums pt-0.5">
                        03
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          20-minute walkthrough & plan recommendation
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          See the client approval portal live and pick Starter,
                          Professional, or Enterprise with zero obligation.
                        </p>
                      </div>
                    </li>
                  </ol>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to="/pricing"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#0F766E] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0D655E] whitespace-nowrap shrink-0"
                  >
                    See pricing plans
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleResetDemoForm}
                    className="whitespace-nowrap shrink-0"
                  >
                    Book another demo
                  </Button>
                </div>
              </section>
            ) : (
              <section
                aria-label="Demo booking form"
                className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Book your free demo
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Fields marked below help us prepare relevant examples for your
                  business.
                </p>

                {serverError && (
                  <Alert
                    variant="destructive"
                    className="mt-5"
                    aria-live="polite"
                  >
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                    <AlertDescription>{serverError}</AlertDescription>
                  </Alert>
                )}

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-5"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name">Name</Label>
                      <Input
                        id="contact-name"
                        name="name"
                        autoComplete="name"
                        placeholder="Ananya Sharma"
                        value={name}
                        onChange={(e) => {
                          const next = e.target.value;
                          setName(next);
                          if (touched.name) {
                            setErrors((p) => ({
                              ...p,
                              name: validateField('name', { name: next }),
                            }));
                          }
                        }}
                        onBlur={() => handleBlur('name')}
                        hasError={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? 'contact-name-error' : undefined
                        }
                        disabled={isSubmitting}
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-business">Business name</Label>
                      <Input
                        id="contact-business"
                        name="businessName"
                        autoComplete="organization"
                        placeholder="Kaveri Silk Emporium"
                        value={businessName}
                        onChange={(e) => {
                          const next = e.target.value;
                          setBusinessName(next);
                          if (touched.businessName) {
                            setErrors((p) => ({
                              ...p,
                              businessName: validateField('businessName', {
                                businessName: next,
                              }),
                            }));
                          }
                        }}
                        onBlur={() => handleBlur('businessName')}
                        hasError={Boolean(errors.businessName)}
                        aria-describedby={
                          errors.businessName
                            ? 'contact-business-error'
                            : undefined
                        }
                        disabled={isSubmitting}
                      />
                      {errors.businessName && (
                        <p
                          id="contact-business-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.businessName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-industry">Industry</Label>
                      <select
                        id="contact-industry"
                        name="industry"
                        value={industry}
                        onChange={(e) => {
                          const next = e.target.value;
                          setIndustry(next);
                          if (touched.industry) {
                            setErrors((p) => ({
                              ...p,
                              industry: validateField('industry', {
                                industry: next,
                              }),
                            }));
                          }
                        }}
                        onBlur={() => handleBlur('industry')}
                        aria-describedby={
                          errors.industry ? 'contact-industry-error' : undefined
                        }
                        disabled={isSubmitting}
                        className={`flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 ${
                          errors.industry
                            ? 'border-red-500 focus:border-red-500'
                            : 'border-slate-300 focus:border-[#0F766E]'
                        }`}
                      >
                        <option value="">Select your industry</option>
                        {INDUSTRIES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      {errors.industry && (
                        <p
                          id="contact-industry-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.industry}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-city">City</Label>
                      <Input
                        id="contact-city"
                        name="city"
                        autoComplete="address-level2"
                        placeholder="Bengaluru"
                        value={city}
                        onChange={(e) => {
                          const next = e.target.value;
                          setCity(next);
                          if (touched.city) {
                            setErrors((p) => ({
                              ...p,
                              city: validateField('city', { city: next }),
                            }));
                          }
                        }}
                        onBlur={() => handleBlur('city')}
                        hasError={Boolean(errors.city)}
                        aria-describedby={
                          errors.city ? 'contact-city-error' : undefined
                        }
                        disabled={isSubmitting}
                      />
                      {errors.city && (
                        <p
                          id="contact-city-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.city}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-mobile">Mobile number</Label>
                      <div className="flex">
                        <span
                          className={`inline-flex h-10 items-center rounded-l-md border border-r-0 bg-slate-50 px-3 text-sm font-medium text-slate-700 tabular-nums select-none ${
                            errors.mobileNumber
                              ? 'border-red-500'
                              : 'border-slate-300'
                          }`}
                        >
                          +91
                        </span>
                        <Input
                          id="contact-mobile"
                          name="mobileNumber"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          maxLength={10}
                          placeholder="9845012345"
                          value={mobileNumber}
                          onChange={handleMobileChange}
                          onBlur={() => handleBlur('mobileNumber')}
                          hasError={Boolean(errors.mobileNumber)}
                          aria-describedby={
                            errors.mobileNumber
                              ? 'contact-mobile-error'
                              : undefined
                          }
                          disabled={isSubmitting}
                          className="rounded-l-none tabular-nums"
                        />
                      </div>
                      {errors.mobileNumber && (
                        <p
                          id="contact-mobile-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.mobileNumber}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email">Email</Label>
                      <Input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.in"
                        value={email}
                        onChange={(e) => {
                          const next = e.target.value;
                          setEmail(next);
                          if (touched.email) {
                            setErrors((p) => ({
                              ...p,
                              email: validateField('email', { email: next }),
                            }));
                          }
                        }}
                        onBlur={() => handleBlur('email')}
                        hasError={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'contact-email-error' : undefined
                        }
                        disabled={isSubmitting}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-date">Preferred date</Label>
                      <div className="relative">
                        <Input
                          id="contact-date"
                          name="preferredDate"
                          type="date"
                          min="2026-12-06"
                          value={preferredDate}
                          onChange={(e) => {
                            const next = e.target.value;
                            setPreferredDate(next);
                            if (touched.preferredDate) {
                              setErrors((p) => ({
                                ...p,
                                preferredDate: validateField('preferredDate', {
                                  preferredDate: next,
                                }),
                              }));
                            }
                          }}
                          onBlur={() => handleBlur('preferredDate')}
                          hasError={Boolean(errors.preferredDate)}
                          aria-describedby={
                            errors.preferredDate
                              ? 'contact-date-error'
                              : undefined
                          }
                          disabled={isSubmitting}
                          className="tabular-nums"
                        />
                      </div>
                      {errors.preferredDate && (
                        <p
                          id="contact-date-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.preferredDate}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-time">
                        Preferred time slot (IST)
                      </Label>
                      <select
                        id="contact-time"
                        name="preferredTimeSlot"
                        value={preferredTimeSlot}
                        onChange={(e) => {
                          const next = e.target.value;
                          setPreferredTimeSlot(next);
                          if (touched.preferredTimeSlot) {
                            setErrors((p) => ({
                              ...p,
                              preferredTimeSlot: validateField(
                                'preferredTimeSlot',
                                { preferredTimeSlot: next }
                              ),
                            }));
                          }
                        }}
                        onBlur={() => handleBlur('preferredTimeSlot')}
                        disabled={isSubmitting}
                        className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                      >
                        {TIME_SLOTS_IST.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-message">
                      Short message{' '}
                      <span className="font-normal text-slate-500">
                        (optional)
                      </span>
                    </Label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={3}
                      maxLength={500}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your goals — e.g. weekly Instagram Reels, local Meta lead ads, or WhatsApp auto-replies."
                      disabled={isSubmitting}
                      className="flex w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                    />
                  </div>

                  <div className="pt-1">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto whitespace-nowrap"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Submitting request...
                        </>
                      ) : (
                        <>
                          Request demo
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </section>
            )}
          </div>

          {/* Right Column: Side Panel with Office Hours, Phone & WhatsApp Contact */}
          <aside
            aria-label="Direct contact and office hours"
            className="space-y-6 lg:col-span-5"
          >
            <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-7 space-y-6">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Talk to our Bengaluru team
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Prefer a quick chat before booking a slot? Reach us directly
                  by phone or WhatsApp during business hours.
                </p>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-5 text-sm">
                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-slate-900">Office hours</p>
                    <p className="mt-0.5 text-slate-600 tabular-nums">
                      Monday – Saturday · 9:30 AM – 7:00 PM IST
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Sunday closed · All times in Asia/Kolkata
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-slate-900">Phone</p>
                    <a
                      href="tel:+918041238910"
                      className="mt-0.5 inline-block font-medium text-[#0F766E] hover:underline tabular-nums"
                    >
                      +91 80 4123 8910
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-slate-900">Email</p>
                    <a
                      href="mailto:hello@growthnest.in"
                      className="mt-0.5 inline-block font-medium text-[#0F766E] hover:underline"
                    >
                      hello@growthnest.in
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-slate-900">Studio office</p>
                    <p className="mt-0.5 text-slate-600">
                      2nd Floor, 100 Feet Road, Indiranagar, Bengaluru,
                      Karnataka 560038
                    </p>
                  </div>
                </div>
              </div>

              {/* WhatsApp Contact Button */}
              <div className="border-t border-slate-100 pt-5 space-y-2.5">
                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0D655E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
                <p className="text-center text-xs text-slate-500">
                  Opens WhatsApp with a prefilled demo enquiry message.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <div className="text-xs leading-relaxed text-slate-600">
                  <p className="font-semibold text-slate-900">
                    What we cover in 20 minutes
                  </p>
                  <p className="mt-1">
                    Weekly post approval workflow, sample festive creatives for
                    your industry, local Meta ad budget sizing, and WhatsApp
                    Business API setup.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
