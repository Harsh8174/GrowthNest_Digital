import testimonialAnanyaImg from '@/src/assets/images/testimonial_ananya_silk_1796550218907.jpg';
import testimonialMeeraImg from '@/src/assets/images/testimonial_meera_clinic_1796550218872.jpg';
import testimonialVikramImg from '@/src/assets/images/testimonial_vikram_roastery_1796550218358.jpg';

export type CaseStudyIndustry =
  | 'Retail & Apparel'
  | 'Healthcare & Clinics'
  | 'Food & Beverage';

export interface CaseStudyMetric {
  value: string;
  label: string;
  detail: string;
}

export interface CaseStudyItem {
  slug: string;
  businessName: string;
  industry: CaseStudyIndustry;
  city: string;
  headlineResult: string;
  summary: string;
  timeframe: string;
  channels: string[];
  challenge: string;
  whatWeDid: string[];
  results: [CaseStudyMetric, CaseStudyMetric, CaseStudyMetric];
  testimonial: {
    quote: string;
    author: string;
    role: string;
    initials: string;
    imageSrc: string;
  };
}

export const CASE_STUDY_INDUSTRIES: CaseStudyIndustry[] = [
  'Retail & Apparel',
  'Healthcare & Clinics',
  'Food & Beverage',
];

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    slug: 'kaveri-silk-emporium',
    businessName: 'Kaveri Silk Emporium',
    industry: 'Retail & Apparel',
    city: 'Bengaluru, Karnataka',
    headlineResult: 'Enquiries up 142% in 90 days',
    summary:
      'How an Indiranagar handloom showroom paired weekly Reels approvals with automated WhatsApp lookbook replies to capture festive bridal buyers.',
    timeframe: '90-day festive campaign',
    channels: ['Instagram', 'Facebook', 'WhatsApp'],
    challenge:
      'Festive collections were posted irregularly whenever store managers had spare time, and over 65% of evening Instagram DMs asking for saree pricing and availability sat unanswered until the next afternoon.',
    whatWeDid: [
      'Planned a 4-week bridal and festive content calendar delivered every Friday for one-tap owner approval.',
      'Produced short-form Instagram Reels and Facebook carousels showcasing Kanchipuram weaves with transparent price ranges.',
      'Launched hyper-local Meta lead ads targeting bridal shoppers within a 15 km Bengaluru radius.',
      'Configured automated WhatsApp Business replies that deliver a PDF lookbook and offer private fitting slots within 10 seconds.',
    ],
    results: [
      {
        value: '+142%',
        label: 'WhatsApp & DM enquiries',
        detail: 'Qualified buyer conversations across 90 days',
      },
      {
        value: '8 sec',
        label: 'Average enquiry reply time',
        detail: 'Down from 14 hours prior to WhatsApp automation',
      },
      {
        value: '3.8x',
        label: 'Return on local ad spend',
        detail: 'Measured from showroom trial bookings & billing',
      },
    ],
    testimonial: {
      quote:
        'Before GrowthNest, festive season posts went up late and Instagram DMs sat unanswered overnight. Now every saree carousel is approved by Friday evening and WhatsApp replies with our store catalogue in seconds.',
      author: 'Ananya Deshmukh',
      role: 'Founder, Kaveri Silk Emporium',
      initials: 'AD',
      imageSrc: testimonialAnanyaImg,
    },
  },
  {
    slug: 'aarav-dental-studio',
    businessName: 'Aarav Dental Studio',
    industry: 'Healthcare & Clinics',
    city: 'Chennai, Tamil Nadu',
    headlineResult: '48 consultations booked monthly via WhatsApp',
    summary:
      'Turning late-night patient questions into confirmed morning clinic appointments using educational carousels and instant WhatsApp slot capture.',
    timeframe: 'First 60 days',
    channels: ['Instagram', 'Facebook', 'WhatsApp'],
    challenge:
      'Working professionals and families frequently messaged after 8 PM asking for aligner timelines and dental implant pricing. Without an automated booking flow, reception staff lost leads to competing clinics by morning.',
    whatWeDid: [
      'Created clean English and Tamil educational carousels explaining hygiene protocols, aligner care, and transparent check-up fees.',
      'Set up Click-to-WhatsApp Meta ads focused on families and IT corridor residents in South Chennai.',
      'Implemented a 3-step automated WhatsApp intake flow that captures treatment type and preferred morning or evening slot.',
      'Added automated 24-hour WhatsApp visit reminders to cut missed appointments.',
    ],
    results: [
      {
        value: '48/mo',
        label: 'Consultations booked',
        detail: 'Confirmed appointments via automated WhatsApp intake',
      },
      {
        value: '₹185',
        label: 'Cost per qualified enquiry',
        detail: '38% lower than previous search ad campaigns',
      },
      {
        value: '92%',
        label: 'Appointment show-up rate',
        detail: 'Supported by automated IST visit reminders',
      },
    ],
    testimonial: {
      quote:
        'Patients often message after 9 PM asking for dental consultation slots and pricing. Automated WhatsApp replies confirm their preferred morning time without our front desk chasing missed chats.',
      author: 'Dr. Meera Iyer',
      role: 'Clinic Director, Aarav Dental Studio',
      initials: 'MI',
      imageSrc: testimonialMeeraImg,
    },
  },
  {
    slug: 'deccan-roastery-co',
    businessName: 'Deccan Roastery Co.',
    industry: 'Food & Beverage',
    city: 'Hyderabad, Telangana',
    headlineResult: 'Weekend cafe footfall up 40% in 60 days',
    summary:
      'Building a predictable rhythm of tasting Reels, neighbourhood Meta ads, and Friday fresh-roast WhatsApp alerts for a specialty coffee bar.',
    timeframe: '60-day growth sprint',
    channels: ['Instagram', 'Facebook', 'WhatsApp'],
    challenge:
      'The Jubilee Hills cafe had loyal morning regulars but struggled to attract weekend brunch groups from nearby tech parks and had no easy way to notify customers when fresh single-origin coffee batches were roasted.',
    whatWeDid: [
      'Built a 24-post monthly calendar combining pour-over Reels, pastry pairings, and barista stories.',
      'Ran local neighbourhood Meta ads offering a weekend tasting flight across Jubilee Hills, Banjara Hills, and HITEC City.',
      'Launched a Friday WhatsApp Broadcast flow allowing regulars to reserve 250g whole-bean bags for weekend pickup.',
      'Streamlined caption & creative sign-offs into a single weekly portal review.',
    ],
    results: [
      {
        value: '+40%',
        label: 'Weekend cafe footfall',
        detail: 'Measured across Friday–Sunday table covers in 60 days',
      },
      {
        value: '3.4x',
        label: 'Return on local ad spend',
        detail: 'Across in-cafe redemptions & fresh-roast bean packs',
      },
      {
        value: '6 hrs/wk',
        label: 'Founder time saved',
        detail: 'With batched content creation & one-tap approvals',
      },
    ],
    testimonial: {
      quote:
        'Seeing our entire month of Reels and Facebook weekend offers inside one calendar saves me six hours every week. Our local ad campaigns brought steady footfall without wasting budget.',
      author: 'Vikram Menon',
      role: 'Co-founder, Deccan Roastery Co.',
      initials: 'VM',
      imageSrc: testimonialVikramImg,
    },
  },
];
