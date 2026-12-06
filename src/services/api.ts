import { formatTimeIST } from '@/src/lib/format';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobileNumber?: string;
  businessName: string;
  role: 'CLIENT' | 'AGENCY_ADMIN';
}

export interface AuthSession {
  token: string;
  refreshToken: string;
  expiresAt: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  name: string;
  businessName: string;
  email: string;
  mobileNumber: string;
  password: string;
  acceptedTerms: boolean;
}

export type BusinessIndustry =
  | 'Real Estate'
  | 'Education'
  | 'Healthcare'
  | 'Retail'
  | 'Manufacturing'
  | 'Hospitality'
  | 'Services'
  | 'Other';

export type BrandVoiceOption =
  | 'Friendly'
  | 'Professional'
  | 'Playful'
  | 'Premium'
  | 'Bold';

export interface BusinessProfilePayload {
  businessName: string;
  industry: BusinessIndustry | '';
  cityAndState: string;
  websiteUrl: string;
  logoDataUrl: string | null;
  logoFileName: string | null;
  logoSizeBytes: number | null;
  primaryColor: string;
  secondaryColor: string;
  brandVoices: BrandVoiceOption[];
  aboutBusiness: string;
}

export type TeamRole = 'Admin' | 'Editor' | 'Viewer';

export interface InvitationDetails {
  token: string;
  businessName: string;
  inviterName: string;
  inviterEmail: string;
  invitedEmail: string;
  role: TeamRole;
  expiresAt: string;
}

export interface ConnectedAccount {
  id: string;
  platform: 'Facebook' | 'Instagram' | 'WhatsApp Business';
  handle: string;
  status: 'Connected' | 'Action needed';
  lastSyncedAt: string;
}

export type SocialConnectionStatus =
  | 'Not connected'
  | 'Connected'
  | 'Needs attention';

export interface MetaPageOption {
  id: string;
  pageName: string;
  category: string;
  followersCount: number;
  linkedInstagram: {
    id: string;
    username: string;
    followersCount: number;
  } | null;
}

export interface SocialAccountsState {
  facebookStatus: SocialConnectionStatus;
  instagramStatus: SocialConnectionStatus;
  metaConnected: boolean;
  selectedPageId: string | null;
  connectedFacebookPageName: string | null;
  connectedInstagramHandle: string | null;
  lastSyncedAt: string | null;
  availablePages: MetaPageOption[];
  attentionMessage?: string;
}

export type WhatsAppVerificationStatus =
  | 'Not started'
  | 'Verification pending'
  | 'Approved'
  | 'Rejected';

export interface WhatsAppConnectionState {
  status: WhatsAppVerificationStatus;
  phoneNumber: string | null;
  otpSent: boolean;
  otpVerified: boolean;
  submittedAt: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
}

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type ContentLanguage =
  | 'English'
  | 'Hindi'
  | 'Gujarati'
  | 'Marathi'
  | 'Other';

export interface PostingPreferencesPayload {
  daysOfWeek: DayOfWeek[];
  postingTimes: string[]; // 24h HH:mm in Asia/Kolkata, e.g. '10:00', '18:30'
  languages: ContentLanguage[];
  otherLanguage: string;
  postsPerWeek: number; // 1 to 14
  autoApprove: boolean;
}

export type PostPlatform = 'Facebook' | 'Instagram' | 'WhatsApp Business';

export type PostStatus =
  | 'Pending approval'
  | 'Approved'
  | 'Changes requested'
  | 'Rejected'
  | 'Published';

export interface PostTimelineEvent {
  id: string;
  type:
    | 'created'
    | 'edited'
    | 'approved'
    | 'changes_requested'
    | 'rejected'
    | 'rescheduled'
    | 'published'
    | 'comment';
  actorName: string;
  actorRole: 'Agency team' | 'Client';
  timestamp: string;
  summary: string;
  note?: string;
}

export interface PostComment {
  id: string;
  authorName: string;
  authorRole: 'Agency team' | 'Client';
  createdAt: string;
  body: string;
}

export interface PostDetail {
  id: string;
  title: string;
  businessName: string;
  businessHandle: string;
  platforms: PostPlatform[];
  scheduledDate: string;
  scheduledTimeIST: string;
  caption: string;
  hashtags: string;
  mediaUrl: string | null;
  mediaAlt: string;
  status: PostStatus;
  timeline: PostTimelineEvent[];
  comments: PostComment[];
}

export interface ContentPost {
  id: string;
  title: string;
  channel: PostPlatform;
  platforms?: PostPlatform[];
  scheduledDate: string;
  scheduledTimeIST: string;
  caption: string;
  status: PostStatus;
  thumbnailUrl?: string | null;
  thumbnailAlt?: string;
}

export interface OnboardingChecklistItem {
  id:
    | 'business_profile'
    | 'social_accounts'
    | 'whatsapp'
    | 'posting_preferences';
  title: string;
  description: string;
  optional: boolean;
  completed: boolean;
  statusLabel: string;
  actionLabel: string;
  route: string;
}

export interface OnboardingChecklistState {
  items: OnboardingChecklistItem[];
  requiredCompletedCount: number;
  requiredTotalCount: number;
  allRequiredComplete: boolean;
  progressPercent: number;
}

export interface StatTrend {
  label: string;
  direction: 'up' | 'down' | 'neutral';
}

export interface DashboardData {
  subscription: {
    planName: string;
    monthlyAmountINR: number;
    nextBillingDate: string;
    status: 'Active';
  };
  metrics: {
    postsThisMonth: number;
    postsThisMonthTrend: StatTrend;
    scheduledPosts: number;
    scheduledPostsTrend: StatTrend;
    pendingApprovals: number;
    pendingApprovalsTrend: StatTrend;
    totalReachLast30Days: number;
    totalReachTrend: StatTrend;
    reportingMonth: string;
  };
  connectedAccounts: ConnectedAccount[];
  posts: ContentPost[];
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const SESSION_KEY = 'growthnest_jwt_session';

const DEMO_CLIENT_USER: AuthUser = {
  id: 'usr_client_01',
  name: 'Ananya Sharma',
  email: 'ananya@spicecraft.in',
  businessName: 'SpiceCraft Foods Pvt. Ltd.',
  role: 'CLIENT',
};

const DEMO_ADMIN_USER: AuthUser = {
  id: 'usr_admin_01',
  name: 'Rohan Mehta',
  email: 'admin@growthnest.in',
  businessName: 'GrowthNest Digital Team',
  role: 'AGENCY_ADMIN',
};

let mockPostsStore: ContentPost[] = [
  {
    id: 'post_104',
    title: 'Corporate Festive Spice Hamper Launch',
    channel: 'Instagram',
    platforms: ['Instagram', 'Facebook'],
    scheduledDate: '2026-12-07T06:00:00.000Z',
    scheduledTimeIST: '11:30 AM IST',
    caption:
      'Handcrafted teak gift hampers with Kashmiri saffron, green cardamom, and whole cloves—custom branding available for bulk corporate orders.',
    status: 'Pending approval',
    thumbnailUrl: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
    thumbnailAlt:
      'Wooden spice gift box with brass ribbon alongside cardamom, cloves, and saffron jars',
  },
  {
    id: 'post_101',
    title: 'Weekend Masala Sampler Offer',
    channel: 'Instagram',
    platforms: ['Instagram', 'Facebook'],
    scheduledDate: '2026-12-08T05:30:00.000Z',
    scheduledTimeIST: '11:00 AM IST',
    caption:
      'Order our 5-pack stone-ground spice box this weekend and get free shipping across India. Freshly packed in small batches in Kochi.',
    status: 'Pending approval',
    thumbnailUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    thumbnailAlt:
      'Five glass spice jars arranged on a stone surface',
  },
  {
    id: 'post_102',
    title: 'Wholesale Catalogue Broadcast',
    channel: 'WhatsApp Business',
    platforms: ['WhatsApp Business'],
    scheduledDate: '2026-12-10T04:30:00.000Z',
    scheduledTimeIST: '10:00 AM IST',
    caption:
      'Updated December wholesale price list for HoReCa partners is now ready. Reply YES to receive the PDF catalogue directly on WhatsApp.',
    status: 'Pending approval',
    thumbnailUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    thumbnailAlt:
      'Wholesale spice brochure surrounded by kraft spice pouches and whole spices',
  },
  {
    id: 'post_105',
    title: 'Winter Chai & Cardamom Blend Guide',
    channel: 'Instagram',
    platforms: ['Instagram'],
    scheduledDate: '2026-12-11T13:00:00.000Z',
    scheduledTimeIST: '06:30 PM IST',
    caption:
      'Pair single-origin Idukki green cardamom with crushed ginger for café-style masala chai at home. Restocked in 250g tins.',
    status: 'Approved',
    thumbnailUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    thumbnailAlt:
      'Assorted whole spices in glass jars for winter chai blends',
  },
  {
    id: 'post_103',
    title: 'Behind the Scenes: Roasting Batch #42',
    channel: 'Facebook',
    platforms: ['Facebook', 'Instagram'],
    scheduledDate: '2026-12-12T12:00:00.000Z',
    scheduledTimeIST: '05:30 PM IST',
    caption:
      'Freshly sourced Guntur chillies roasted in small batches for consistent aroma and colour.',
    status: 'Approved',
    thumbnailUrl: '/src/assets/images/post_roasting_batch_1796541055615.jpg',
    thumbnailAlt:
      'Roasted red Guntur chillies and whole cumin seeds in a brass tray',
  },
  {
    id: 'post_106',
    title: 'Mid-Month Restaurant Supply Restock',
    channel: 'Facebook',
    platforms: ['Facebook'],
    scheduledDate: '2026-12-15T05:30:00.000Z',
    scheduledTimeIST: '11:00 AM IST',
    caption:
      'Direct mill pricing on 5 kg and 10 kg bulk packs for hotels and cloud kitchens across Bengaluru, Mumbai, and Pune.',
    status: 'Approved',
    thumbnailUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    thumbnailAlt:
      'Bulk spice kraft pouches and B2B wholesale brochure',
  },
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createMockJwt(user: AuthUser): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
    })
  );
  return `${header}.${payload}.mock-spring-jwt-signature`;
}

export function saveAuthSession(session: AuthSession, rememberMe: boolean): void {
  const serialized = JSON.stringify(session);
  if (rememberMe) {
    localStorage.setItem(SESSION_KEY, serialized);
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, serialized);
    localStorage.removeItem(SESSION_KEY);
  }
}

export function getAuthSession(): AuthSession | null {
  try {
    const raw =
      localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

/**
 * Placeholder for Spring Boot REST endpoint: POST /api/auth/login
 */
export async function loginWithEmail(payload: LoginPayload): Promise<AuthSession> {
  await delay(650);

  const normalizedEmail = payload.email.trim().toLowerCase();

  if (normalizedEmail === 'servererror@growthnest.in') {
    throw new ApiError(
      'Unable to reach the login service right now. Please try again in a moment.',
      503,
      'SERVICE_UNAVAILABLE'
    );
  }

  let matchedUser: AuthUser | null = null;
  if (
    normalizedEmail === DEMO_CLIENT_USER.email &&
    payload.password === 'GrowthNest@2026'
  ) {
    matchedUser = DEMO_CLIENT_USER;
  } else if (
    normalizedEmail === DEMO_ADMIN_USER.email &&
    payload.password === 'Admin@2026'
  ) {
    matchedUser = DEMO_ADMIN_USER;
  }

  if (!matchedUser) {
    throw new ApiError(
      'Your email or password is incorrect. Check your details and try again.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const session: AuthSession = {
    token: createMockJwt(matchedUser),
    refreshToken: `ref_${Date.now()}`,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    user: matchedUser,
  };

  saveAuthSession(session, payload.rememberMe);
  return session;
}

/**
 * Placeholder for Spring Boot OAuth2 / Google ID token endpoint: POST /api/auth/google
 */
export async function loginWithGooglePlaceholder(): Promise<AuthSession> {
  await delay(700);

  const session: AuthSession = {
    token: createMockJwt(DEMO_CLIENT_USER),
    refreshToken: `ref_google_${Date.now()}`,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    user: DEMO_CLIENT_USER,
  };

  saveAuthSession(session, true);
  return session;
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/auth/forgot-password
 * Always returns a confirmation message regardless of whether the email exists.
 */
export async function requestPasswordReset(email: string): Promise<{ message: string; previewToken: string }> {
  await delay(600);
  const trimmed = email.trim();
  if (!trimmed || !trimmed.includes('@')) {
    throw new ApiError('Enter a valid email address.', 400, 'VALIDATION_ERROR');
  }
  if (trimmed.toLowerCase() === 'servererror@growthnest.in') {
    throw new ApiError(
      'Unable to reach the password reset service right now. Please try again.',
      503,
      'SERVICE_UNAVAILABLE'
    );
  }
  return {
    message: `If an account exists for ${trimmed}, we have sent a password reset link.`,
    previewToken: 'gn_rst_valid_2026',
  };
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/auth/reset-password/validate?token=...
 */
export async function validateResetToken(
  token: string | null | undefined
): Promise<{ valid: true }> {
  await delay(450);

  const normalized = token?.trim() ?? '';
  if (!normalized) {
    throw new ApiError(
      'This password reset link is missing a token. Request a new link to continue.',
      400,
      'TOKEN_MISSING'
    );
  }
  if (normalized === 'expired' || normalized === 'expired_token') {
    throw new ApiError(
      'This password reset link has expired. Reset links stay active for 30 minutes.',
      410,
      'TOKEN_EXPIRED'
    );
  }
  if (normalized === 'invalid' || normalized.startsWith('bad')) {
    throw new ApiError(
      'This password reset link is invalid or has already been used.',
      400,
      'TOKEN_INVALID'
    );
  }

  return { valid: true };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/auth/reset-password
 */
export async function resetPassword(payload: {
  token: string;
  newPassword: string;
}): Promise<{ message: string }> {
  await delay(650);

  const normalized = payload.token.trim();
  if (!normalized || normalized === 'expired' || normalized === 'expired_token') {
    throw new ApiError(
      'This password reset link has expired. Request a new one to continue.',
      410,
      'TOKEN_EXPIRED'
    );
  }
  if (normalized === 'invalid' || normalized.startsWith('bad')) {
    throw new ApiError(
      'This password reset link is invalid or has already been used.',
      400,
      'TOKEN_INVALID'
    );
  }
  if (payload.newPassword.length < 8) {
    throw new ApiError(
      'Password must be at least 8 characters.',
      400,
      'VALIDATION_ERROR'
    );
  }

  return {
    message: 'Your password has been updated.',
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/auth/register
 */
export async function registerAccount(payload: RegisterPayload): Promise<AuthSession> {
  await delay(750);

  const normalizedEmail = payload.email.trim().toLowerCase();

  if (normalizedEmail === 'servererror@growthnest.in') {
    throw new ApiError(
      'Unable to reach the sign up service right now. Please try again in a moment.',
      503,
      'SERVICE_UNAVAILABLE'
    );
  }

  if (
    normalizedEmail === DEMO_CLIENT_USER.email ||
    normalizedEmail === DEMO_ADMIN_USER.email
  ) {
    throw new ApiError(
      'An account with this work email already exists. Try logging in instead.',
      409,
      'EMAIL_ALREADY_EXISTS'
    );
  }

  const user: AuthUser = {
    id: `usr_${Date.now()}`,
    name: payload.name.trim(),
    email: normalizedEmail,
    mobileNumber: `+91 ${payload.mobileNumber.trim()}`,
    businessName: payload.businessName.trim(),
    role: 'CLIENT',
  };

  const session: AuthSession = {
    token: createMockJwt(user),
    refreshToken: `ref_reg_${Date.now()}`,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    user,
  };

  saveAuthSession(session, true);
  return session;
}

const PROFILE_DRAFT_KEY = 'growthnest_business_profile_draft';

export function loadBusinessProfileDraft(): BusinessProfilePayload | null {
  try {
    const raw = localStorage.getItem(PROFILE_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BusinessProfilePayload;
  } catch {
    return null;
  }
}

export function saveBusinessProfileDraft(payload: BusinessProfilePayload): void {
  try {
    localStorage.setItem(PROFILE_DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // Fallback if localStorage quota is exceeded (e.g. large logo Data URL)
    try {
      localStorage.setItem(
        PROFILE_DRAFT_KEY,
        JSON.stringify({ ...payload, logoDataUrl: null })
      );
    } catch {
      // Ignore storage errors gracefully
    }
  }
}

export function clearBusinessProfileDraft(): void {
  localStorage.removeItem(PROFILE_DRAFT_KEY);
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/business-profile
 */
export async function fetchBusinessProfile(options?: {
  mode?: 'onboarding' | 'settings';
  simulateError?: boolean;
  simulateEmpty?: boolean;
}): Promise<BusinessProfilePayload> {
  await delay(400);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load your business profile right now. Please retry.',
      500,
      'PROFILE_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return {
      businessName: '',
      industry: '',
      cityAndState: '',
      websiteUrl: '',
      logoDataUrl: null,
      logoFileName: null,
      logoSizeBytes: null,
      primaryColor: '#0F766E',
      secondaryColor: '#F59E0B',
      brandVoices: [],
      aboutBusiness: '',
    };
  }

  const draft = loadBusinessProfileDraft();
  if (draft) {
    return draft;
  }

  const session = getAuthSession();
  if (options?.mode === 'settings' || session?.user.email === DEMO_CLIENT_USER.email) {
    return {
      businessName: session?.user.businessName ?? 'SpiceCraft Foods Pvt. Ltd.',
      industry: 'Retail',
      cityAndState: 'Kochi, Kerala',
      websiteUrl: 'https://spicecraft.in',
      logoDataUrl: null,
      logoFileName: null,
      logoSizeBytes: null,
      primaryColor: '#0F766E',
      secondaryColor: '#F59E0B',
      brandVoices: ['Friendly', 'Premium'],
      aboutBusiness:
        'We craft stone-ground Indian spice blends for home kitchens and boutique restaurants across India.',
    };
  }

  return {
    businessName: session?.user.businessName ?? '',
    industry: '',
    cityAndState: '',
    websiteUrl: '',
    logoDataUrl: null,
    logoFileName: null,
    logoSizeBytes: null,
    primaryColor: '#0F766E',
    secondaryColor: '#F59E0B',
    brandVoices: [],
    aboutBusiness: '',
  };
}

/**
 * Placeholder for Spring Boot endpoint: PUT /api/onboarding/business-profile
 */
export async function saveBusinessProfile(
  payload: BusinessProfilePayload
): Promise<{ saved: true; profile: BusinessProfilePayload; savedAt: string }> {
  await delay(550);
  if (payload.businessName.trim().toLowerCase() === 'error test') {
    throw new ApiError(
      'Could not save your business profile. Please check your details and try again.',
      500,
      'PROFILE_SAVE_FAILED'
    );
  }
  saveBusinessProfileDraft(payload);
  return {
    saved: true,
    profile: payload,
    savedAt: new Date().toISOString(),
  };
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/portal/dashboard
 */
export async function fetchDashboardData(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<DashboardData> {
  await delay(550);

  if (options?.simulateError) {
    throw new ApiError(
      'We could not load your monthly summary. Check your connection and retry.',
      500,
      'DASHBOARD_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return {
      subscription: {
        planName: 'Growth Pro Monthly',
        monthlyAmountINR: 18000,
        nextBillingDate: '2027-01-01T00:00:00.000Z',
        status: 'Active',
      },
      metrics: {
        postsThisMonth: 0,
        postsThisMonthTrend: {
          label: 'No posts yet',
          direction: 'neutral',
        },
        scheduledPosts: 0,
        scheduledPostsTrend: {
          label: '0 in queue',
          direction: 'neutral',
        },
        pendingApprovals: 0,
        pendingApprovalsTrend: {
          label: 'All caught up',
          direction: 'neutral',
        },
        totalReachLast30Days: 0,
        totalReachTrend: {
          label: 'Connect accounts to track',
          direction: 'neutral',
        },
        reportingMonth: 'December 2026',
      },
      connectedAccounts: [],
      posts: [],
    };
  }

  const pendingCount = mockPostsStore.filter(
    (p) => p.status === 'Pending approval'
  ).length;
  const scheduledCount = mockPostsStore.filter(
    (p) => p.status === 'Approved' || p.status === 'Pending approval'
  ).length;

  return {
    subscription: {
      planName: 'Growth Pro Monthly',
      monthlyAmountINR: 18000,
      nextBillingDate: '2027-01-01T00:00:00.000Z',
      status: 'Active',
    },
    metrics: {
      postsThisMonth: 18,
      postsThisMonthTrend: {
        label: '+3 vs last month',
        direction: 'up',
      },
      scheduledPosts: scheduledCount,
      scheduledPostsTrend: {
        label: '+2 this week',
        direction: 'up',
      },
      pendingApprovals: pendingCount,
      pendingApprovalsTrend: {
        label:
          pendingCount > 0
            ? `${pendingCount} awaiting review`
            : 'All reviewed',
        direction: pendingCount > 0 ? 'neutral' : 'up',
      },
      totalReachLast30Days: 142500,
      totalReachTrend: {
        label: '+18.4% vs prev 30 days',
        direction: 'up',
      },
      reportingMonth: 'December 2026',
    },
    connectedAccounts: [
      {
        id: 'acc_fb',
        platform: 'Facebook',
        handle: 'SpiceCraft India',
        status: 'Connected',
        lastSyncedAt: '2026-12-05T08:15:00.000Z',
      },
      {
        id: 'acc_ig',
        platform: 'Instagram',
        handle: '@spicecraft.india',
        status: 'Connected',
        lastSyncedAt: '2026-12-05T08:15:00.000Z',
      },
      {
        id: 'acc_wa',
        platform: 'WhatsApp Business',
        handle: '+91 98201 44120',
        status: 'Action needed',
        lastSyncedAt: '2026-12-03T11:30:00.000Z',
      },
    ],
    posts: [...mockPostsStore].sort(
      (a, b) =>
        new Date(a.scheduledDate).getTime() -
        new Date(b.scheduledDate).getTime()
    ),
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/portal/posts/:id/status
 */
export async function updatePostApproval(
  postId: string,
  status: 'Approved' | 'Changes requested',
  note?: string
): Promise<ContentPost> {
  await delay(350);
  const found = mockPostsStore.find((p) => p.id === postId);
  if (!found) {
    throw new ApiError('Post not found.', 404, 'NOT_FOUND');
  }
  found.status = status;

  const detail = MOCK_POST_DETAILS[postId];
  if (detail) {
    const nowIso = new Date().toISOString();
    detail.status = status;
    detail.timeline.push({
      id: `ev_${Date.now()}`,
      type: status === 'Approved' ? 'approved' : 'changes_requested',
      actorName: 'Ananya Sharma',
      actorRole: 'Client',
      timestamp: nowIso,
      summary:
        status === 'Approved'
          ? 'Approved post for scheduled publishing.'
          : 'Requested changes from the dashboard.',
      note: note?.trim() || undefined,
    });
    if (note?.trim()) {
      detail.comments.push({
        id: `cmt_${Date.now()}`,
        authorName: 'Ananya Sharma',
        authorRole: 'Client',
        createdAt: nowIso,
        body: note.trim(),
      });
    }
  }

  return { ...found };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/portal/posts
 */
export async function createDashboardPost(payload: {
  title: string;
  channel: PostPlatform;
  scheduledDateInput: string;
  scheduledTimeInput: string;
  caption: string;
}): Promise<ContentPost> {
  await delay(450);

  const scheduledIso = new Date(
    `${payload.scheduledDateInput}T${payload.scheduledTimeInput}:00+05:30`
  ).toISOString();
  const formattedTime = formatTime24To12IST(payload.scheduledTimeInput);
  const id = `post_${Date.now()}`;

  const defaultThumb =
    payload.channel === 'WhatsApp Business'
      ? '/src/assets/images/post_wholesale_catalog_1796541661668.jpg'
      : '/src/assets/images/post_festive_hampers_1796541660814.jpg';

  const newPost: ContentPost = {
    id,
    title: payload.title.trim(),
    channel: payload.channel,
    platforms: [payload.channel],
    scheduledDate: scheduledIso,
    scheduledTimeIST: formattedTime,
    caption: payload.caption.trim(),
    status: 'Pending approval',
    thumbnailUrl: defaultThumb,
    thumbnailAlt: `${payload.title.trim()} post preview`,
  };

  mockPostsStore = [...mockPostsStore, newPost];

  MOCK_POST_DETAILS[id] = {
    id,
    title: newPost.title,
    businessName: 'SpiceCraft India',
    businessHandle:
      payload.channel === 'WhatsApp Business'
        ? '+91 98201 44120'
        : '@spicecraft.india',
    platforms: [payload.channel],
    scheduledDate: scheduledIso,
    scheduledTimeIST: formattedTime,
    caption: newPost.caption,
    hashtags: '#SpiceCraftIndia',
    mediaUrl: defaultThumb,
    mediaAlt: newPost.thumbnailAlt ?? newPost.title,
    status: 'Pending approval',
    timeline: [
      {
        id: `ev_${Date.now()}`,
        type: 'created',
        actorName: 'Ananya Sharma',
        actorRole: 'Client',
        timestamp: new Date().toISOString(),
        summary: 'Created post request from client dashboard.',
      },
    ],
    comments: [],
  };

  return { ...newPost };
}

const MOCK_INVITATIONS: Record<string, Omit<InvitationDetails, 'token'>> = {
  inv_admin_2026: {
    businessName: 'SpiceCraft Foods Pvt. Ltd.',
    inviterName: 'Ananya Sharma',
    inviterEmail: 'ananya@spicecraft.in',
    invitedEmail: 'karthik@spicecraft.in',
    role: 'Admin',
    expiresAt: '2026-12-12T18:29:00.000Z',
  },
  inv_editor_2026: {
    businessName: 'SpiceCraft Foods Pvt. Ltd.',
    inviterName: 'Ananya Sharma',
    inviterEmail: 'ananya@spicecraft.in',
    invitedEmail: 'meera@spicecraft.in',
    role: 'Editor',
    expiresAt: '2026-12-12T18:29:00.000Z',
  },
  inv_viewer_2026: {
    businessName: 'Malabar Coffee Roasters',
    inviterName: 'Vikram Nair',
    inviterEmail: 'vikram@malabarroasters.in',
    invitedEmail: 'priya@malabarroasters.in',
    role: 'Viewer',
    expiresAt: '2026-12-14T18:29:00.000Z',
  },
};

/**
 * Placeholder for Spring Boot endpoint: GET /api/invitations/validate?token=...
 */
export async function fetchInvitationDetails(
  token: string | null | undefined
): Promise<InvitationDetails> {
  await delay(500);

  const normalized = token?.trim() ?? '';
  if (!normalized) {
    throw new ApiError(
      'This invitation link is missing a token. Please contact the account owner to send you a new invitation.',
      400,
      'INVITE_MISSING'
    );
  }
  if (normalized === 'expired' || normalized === 'expired_invite') {
    throw new ApiError(
      'This invitation has expired. Please contact the account owner to send you a new invitation.',
      410,
      'INVITE_EXPIRED'
    );
  }
  if (normalized === 'invalid' || normalized.startsWith('bad')) {
    throw new ApiError(
      'This invitation link is invalid or has already been used. Please contact the account owner for help.',
      404,
      'INVITE_INVALID'
    );
  }

  const preset = MOCK_INVITATIONS[normalized] ?? MOCK_INVITATIONS.inv_editor_2026;
  return {
    token: normalized,
    ...preset,
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/invitations/accept
 */
export async function acceptInvitation(payload: {
  token: string;
  name: string;
  password: string;
}): Promise<AuthSession> {
  await delay(650);

  const normalized = payload.token.trim();
  if (!normalized || normalized === 'expired' || normalized === 'expired_invite') {
    throw new ApiError(
      'This invitation has expired. Please contact the account owner for a new link.',
      410,
      'INVITE_EXPIRED'
    );
  }
  if (normalized === 'invalid' || normalized.startsWith('bad')) {
    throw new ApiError(
      'This invitation link is invalid or has already been used. Please contact the account owner.',
      404,
      'INVITE_INVALID'
    );
  }
  if (payload.name.trim().toLowerCase() === 'error test') {
    throw new ApiError(
      'Unable to complete your invitation right now. Please try again.',
      503,
      'SERVICE_UNAVAILABLE'
    );
  }

  const details = MOCK_INVITATIONS[normalized] ?? MOCK_INVITATIONS.inv_editor_2026;
  const user: AuthUser = {
    id: `usr_inv_${Date.now()}`,
    name: payload.name.trim(),
    email: details.invitedEmail,
    businessName: details.businessName,
    role: 'CLIENT',
  };

  const session: AuthSession = {
    token: createMockJwt(user),
    refreshToken: `ref_inv_${Date.now()}`,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    user,
  };

  saveAuthSession(session, true);
  return session;
}

const MOCK_META_PAGES: MetaPageOption[] = [
  {
    id: 'pg_spicecraft_main',
    pageName: 'SpiceCraft India',
    category: 'Food & Beverage',
    followersCount: 14820,
    linkedInstagram: {
      id: 'ig_spicecraft_main',
      username: '@spicecraft.india',
      followersCount: 22450,
    },
  },
  {
    id: 'pg_spicecraft_horeca',
    pageName: 'SpiceCraft Wholesale HoReCa',
    category: 'B2B Food Supplier',
    followersCount: 2140,
    linkedInstagram: null,
  },
  {
    id: 'pg_ananya_studio',
    pageName: "Ananya's Kitchen Studio",
    category: 'Culinary Workshops',
    followersCount: 5610,
    linkedInstagram: {
      id: 'ig_ananya_studio',
      username: '@ananyakitchen.in',
      followersCount: 8930,
    },
  },
];

let mockSocialAccountsStore: SocialAccountsState = {
  facebookStatus: 'Not connected',
  instagramStatus: 'Not connected',
  metaConnected: false,
  selectedPageId: null,
  connectedFacebookPageName: null,
  connectedInstagramHandle: null,
  lastSyncedAt: null,
  availablePages: [],
};

/**
 * Placeholder for Spring Boot endpoint: GET /api/integrations/social-accounts
 */
export async function fetchSocialAccountsState(options?: {
  scenario?: 'default' | 'needs_attention' | 'no_pages' | 'error';
}): Promise<SocialAccountsState> {
  await delay(450);

  if (options?.scenario === 'error') {
    throw new ApiError(
      'Unable to check your Meta account connection right now. Please retry.',
      500,
      'SOCIAL_LOAD_FAILED'
    );
  }

  if (options?.scenario === 'needs_attention') {
    return {
      facebookStatus: 'Connected',
      instagramStatus: 'Needs attention',
      metaConnected: true,
      selectedPageId: 'pg_spicecraft_horeca',
      connectedFacebookPageName: 'SpiceCraft Wholesale HoReCa',
      connectedInstagramHandle: null,
      lastSyncedAt: '2026-12-05T10:15:00.000Z',
      availablePages: [...MOCK_META_PAGES],
      attentionMessage:
        'Your Instagram Business token needs re-authorisation, or no Instagram Business profile is linked to this Facebook Page yet.',
    };
  }

  if (options?.scenario === 'no_pages') {
    return {
      facebookStatus: 'Not connected',
      instagramStatus: 'Not connected',
      metaConnected: true,
      selectedPageId: null,
      connectedFacebookPageName: null,
      connectedInstagramHandle: null,
      lastSyncedAt: null,
      availablePages: [],
    };
  }

  return {
    ...mockSocialAccountsStore,
    availablePages: [...mockSocialAccountsStore.availablePages],
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/integrations/meta/connect
 */
export async function connectWithMeta(options?: {
  simulateNoPages?: boolean;
  simulateError?: boolean;
}): Promise<SocialAccountsState> {
  await delay(750);

  if (options?.simulateError) {
    throw new ApiError(
      'Meta did not finish granting permissions. Please try again and allow access to your Pages.',
      502,
      'META_AUTH_FAILED'
    );
  }

  const pages = options?.simulateNoPages ? [] : [...MOCK_META_PAGES];
  mockSocialAccountsStore = {
    ...mockSocialAccountsStore,
    metaConnected: true,
    availablePages: pages,
    selectedPageId:
      mockSocialAccountsStore.selectedPageId ?? pages[0]?.id ?? null,
    attentionMessage: undefined,
  };

  return {
    ...mockSocialAccountsStore,
    availablePages: [...mockSocialAccountsStore.availablePages],
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/integrations/meta/select-page
 */
export async function confirmSocialPageSelection(
  pageId: string
): Promise<SocialAccountsState> {
  await delay(600);

  const chosen = MOCK_META_PAGES.find((p) => p.id === pageId);
  if (!chosen) {
    throw new ApiError(
      'Select a valid Facebook Page to continue.',
      400,
      'PAGE_NOT_FOUND'
    );
  }

  const nowIso = new Date().toISOString();
  mockSocialAccountsStore = {
    facebookStatus: 'Connected',
    instagramStatus: chosen.linkedInstagram ? 'Connected' : 'Needs attention',
    metaConnected: true,
    selectedPageId: chosen.id,
    connectedFacebookPageName: chosen.pageName,
    connectedInstagramHandle: chosen.linkedInstagram?.username ?? null,
    lastSyncedAt: nowIso,
    availablePages: [...MOCK_META_PAGES],
    attentionMessage: chosen.linkedInstagram
      ? undefined
      : `No Instagram Business profile is linked to "${chosen.pageName}" yet. Link one in Meta Business Suite or pick another Page.`,
  };

  return {
    ...mockSocialAccountsStore,
    availablePages: [...mockSocialAccountsStore.availablePages],
  };
}

let mockWhatsAppStore: WhatsAppConnectionState = {
  status: 'Not started',
  phoneNumber: null,
  otpSent: false,
  otpVerified: false,
  submittedAt: null,
  reviewedAt: null,
  rejectionReason: null,
};

/**
 * Placeholder for Spring Boot endpoint: GET /api/integrations/whatsapp
 */
export async function fetchWhatsAppStatus(options?: {
  scenario?:
    | 'not_started'
    | 'otp_sent'
    | 'verification_pending'
    | 'approved'
    | 'rejected'
    | 'error';
}): Promise<WhatsAppConnectionState> {
  await delay(450);

  if (options?.scenario === 'error') {
    throw new ApiError(
      'Unable to load your WhatsApp Business verification status right now. Please retry.',
      500,
      'WHATSAPP_LOAD_FAILED'
    );
  }

  if (options?.scenario === 'not_started') {
    mockWhatsAppStore = {
      status: 'Not started',
      phoneNumber: null,
      otpSent: false,
      otpVerified: false,
      submittedAt: null,
      reviewedAt: null,
      rejectionReason: null,
    };
  } else if (options?.scenario === 'otp_sent') {
    mockWhatsAppStore = {
      status: 'Not started',
      phoneNumber: '9820144120',
      otpSent: true,
      otpVerified: false,
      submittedAt: null,
      reviewedAt: null,
      rejectionReason: null,
    };
  } else if (options?.scenario === 'verification_pending') {
    mockWhatsAppStore = {
      status: 'Verification pending',
      phoneNumber: '9820144120',
      otpSent: true,
      otpVerified: true,
      submittedAt: '2026-12-03T06:30:00.000Z',
      reviewedAt: null,
      rejectionReason: null,
    };
  } else if (options?.scenario === 'approved') {
    mockWhatsAppStore = {
      status: 'Approved',
      phoneNumber: '9820144120',
      otpSent: true,
      otpVerified: true,
      submittedAt: '2026-11-24T06:30:00.000Z',
      reviewedAt: '2026-12-04T09:15:00.000Z',
      rejectionReason: null,
    };
  } else if (options?.scenario === 'rejected') {
    mockWhatsAppStore = {
      status: 'Rejected',
      phoneNumber: '9820144120',
      otpSent: true,
      otpVerified: true,
      submittedAt: '2026-11-28T06:30:00.000Z',
      reviewedAt: '2026-12-04T11:00:00.000Z',
      rejectionReason:
        'The business name on your Meta Business Manager profile does not match your GST certificate or website. Update your Meta display name and submit again.',
    };
  }

  return { ...mockWhatsAppStore };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/integrations/whatsapp/send-otp
 */
export async function sendWhatsAppOtp(
  phoneDigits: string
): Promise<WhatsAppConnectionState> {
  await delay(600);

  const cleaned = phoneDigits.trim();
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    throw new ApiError(
      'Enter a valid 10-digit Indian mobile number starting with 6 to 9.',
      400,
      'INVALID_PHONE'
    );
  }
  if (cleaned === '9000000000') {
    throw new ApiError(
      'Unable to send a verification code right now. Please try again in a minute.',
      503,
      'OTP_SEND_FAILED'
    );
  }

  mockWhatsAppStore = {
    status: 'Not started',
    phoneNumber: cleaned,
    otpSent: true,
    otpVerified: false,
    submittedAt: null,
    reviewedAt: null,
    rejectionReason: null,
  };

  return { ...mockWhatsAppStore };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/integrations/whatsapp/verify-otp
 */
export async function verifyWhatsAppOtp(payload: {
  phoneDigits: string;
  otp: string;
}): Promise<WhatsAppConnectionState> {
  await delay(650);

  if (payload.otp.trim() !== '123456') {
    throw new ApiError(
      'That verification code is incorrect. Enter the 6-digit code (demo: 123456) and try again.',
      400,
      'INVALID_OTP'
    );
  }

  mockWhatsAppStore = {
    status: 'Verification pending',
    phoneNumber: payload.phoneDigits.trim(),
    otpSent: true,
    otpVerified: true,
    submittedAt: new Date().toISOString(),
    reviewedAt: null,
    rejectionReason: null,
  };

  return { ...mockWhatsAppStore };
}

const POSTING_PREFS_KEY = 'growthnest_posting_preferences';

const DEFAULT_POSTING_PREFERENCES: PostingPreferencesPayload = {
  daysOfWeek: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
  postingTimes: ['10:00', '18:30'],
  languages: ['English', 'Hindi'],
  otherLanguage: '',
  postsPerWeek: 4,
  autoApprove: false,
};

/**
 * Placeholder for Spring Boot endpoint: GET /api/posting-preferences
 */
export async function fetchPostingPreferences(options?: {
  scenario?: 'default' | 'empty' | 'error';
}): Promise<PostingPreferencesPayload> {
  await delay(450);

  if (options?.scenario === 'error') {
    throw new ApiError(
      'Unable to load your posting preferences right now. Please retry.',
      500,
      'PREFS_LOAD_FAILED'
    );
  }

  if (options?.scenario === 'empty') {
    return {
      daysOfWeek: [],
      postingTimes: [],
      languages: [],
      otherLanguage: '',
      postsPerWeek: 1,
      autoApprove: false,
    };
  }

  try {
    const raw = localStorage.getItem(POSTING_PREFS_KEY);
    if (raw) {
      return JSON.parse(raw) as PostingPreferencesPayload;
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    ...DEFAULT_POSTING_PREFERENCES,
    daysOfWeek: [...DEFAULT_POSTING_PREFERENCES.daysOfWeek],
    postingTimes: [...DEFAULT_POSTING_PREFERENCES.postingTimes],
    languages: [...DEFAULT_POSTING_PREFERENCES.languages],
  };
}

/**
 * Placeholder for Spring Boot endpoint: PUT /api/posting-preferences
 */
export async function savePostingPreferences(
  payload: PostingPreferencesPayload
): Promise<{ saved: true; preferences: PostingPreferencesPayload; savedAt: string }> {
  await delay(550);

  try {
    localStorage.setItem(POSTING_PREFS_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }

  return {
    saved: true,
    preferences: payload,
    savedAt: new Date().toISOString(),
  };
}

const MOCK_POST_DETAILS: Record<string, PostDetail> = {
  post_101: {
    id: 'post_101',
    title: 'Weekend Masala Sampler Offer',
    businessName: 'SpiceCraft India',
    businessHandle: '@spicecraft.india',
    platforms: ['Instagram', 'Facebook'],
    scheduledDate: '2026-12-08T05:30:00.000Z',
    scheduledTimeIST: '11:00 AM IST',
    caption:
      'Order our 5-pack stone-ground spice box this weekend and get free shipping across India. Freshly packed in small batches in Kochi for everyday cooking.',
    hashtags: '#SpiceCraftIndia #IndianSpices #ArtisanalKitchen #SmallBatch',
    mediaUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    mediaAlt:
      'Five glass spice jars of star anise, cardamom, saffron, turmeric, and cinnamon arranged on a stone surface',
    status: 'Pending approval',
    timeline: [
      {
        id: 'ev_101_1',
        type: 'created',
        actorName: 'Rohan Mehta',
        actorRole: 'Agency team',
        timestamp: '2026-12-04T06:00:00.000Z',
        summary: 'Created draft post and uploaded product photography.',
      },
      {
        id: 'ev_101_2',
        type: 'edited',
        actorName: 'Neha Verma',
        actorRole: 'Agency team',
        timestamp: '2026-12-05T04:45:00.000Z',
        summary: 'Updated weekend shipping offer wording and scheduled for 08 Dec 2026.',
      },
      {
        id: 'ev_101_3',
        type: 'comment',
        actorName: 'Rohan Mehta',
        actorRole: 'Agency team',
        timestamp: '2026-12-05T05:10:00.000Z',
        summary: 'Added a note for review.',
        note: 'Ready for your approval before Monday morning.',
      },
    ],
    comments: [
      {
        id: 'cmt_101_1',
        authorName: 'Rohan Mehta',
        authorRole: 'Agency team',
        createdAt: '2026-12-05T05:10:00.000Z',
        body: 'Hi Ananya, we kept the caption short and focused on free shipping. Let us know if you want the price (₹799) added.',
      },
    ],
  },
  post_102: {
    id: 'post_102',
    title: 'Wholesale Catalogue Broadcast',
    businessName: 'SpiceCraft India',
    businessHandle: '+91 98201 44120',
    platforms: ['WhatsApp Business'],
    scheduledDate: '2026-12-10T04:30:00.000Z',
    scheduledTimeIST: '10:00 AM IST',
    caption:
      'Namaste! Our updated December wholesale price list for restaurant and hotel partners is now ready. Reply YES to receive the PDF catalogue directly on WhatsApp.',
    hashtags: '',
    mediaUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    mediaAlt:
      'Wholesale spice brochure surrounded by kraft spice pouches and whole spices',
    status: 'Pending approval',
    timeline: [
      {
        id: 'ev_102_1',
        type: 'created',
        actorName: 'Rohan Mehta',
        actorRole: 'Agency team',
        timestamp: '2026-12-05T07:00:00.000Z',
        summary: 'Drafted WhatsApp Business broadcast message for HoReCa buyers.',
      },
    ],
    comments: [],
  },
  post_103: {
    id: 'post_103',
    title: 'Behind the Scenes: Roasting Batch #42',
    businessName: 'SpiceCraft India',
    businessHandle: 'SpiceCraft India',
    platforms: ['Facebook', 'Instagram'],
    scheduledDate: '2026-12-12T12:00:00.000Z',
    scheduledTimeIST: '05:30 PM IST',
    caption:
      'Freshly sourced Guntur chillies and whole cumin roasted in small batches for consistent aroma, natural colour, and bold flavour in every spoon.',
    hashtags: '#BehindTheScenes #GunturChilli #SpiceCraftIndia',
    mediaUrl: '/src/assets/images/post_roasting_batch_1796541055615.jpg',
    mediaAlt:
      'Roasted red Guntur chillies and whole cumin seeds cooling in a hammered brass tray',
    status: 'Approved',
    timeline: [
      {
        id: 'ev_103_1',
        type: 'created',
        actorName: 'Neha Verma',
        actorRole: 'Agency team',
        timestamp: '2026-12-03T08:00:00.000Z',
        summary: 'Created post draft with kitchen photo.',
      },
      {
        id: 'ev_103_2',
        type: 'approved',
        actorName: 'Ananya Sharma',
        actorRole: 'Client',
        timestamp: '2026-12-04T11:30:00.000Z',
        summary: 'Approved post for scheduled publishing.',
      },
    ],
    comments: [
      {
        id: 'cmt_103_1',
        authorName: 'Ananya Sharma',
        authorRole: 'Client',
        createdAt: '2026-12-04T11:30:00.000Z',
        body: 'Looks authentic and warm. Approved!',
      },
    ],
  },
  post_104: {
    id: 'post_104',
    title: 'Corporate Festive Spice Hamper Launch',
    businessName: 'SpiceCraft India',
    businessHandle: '@spicecraft.india',
    platforms: ['Instagram', 'Facebook'],
    scheduledDate: '2026-12-07T06:00:00.000Z',
    scheduledTimeIST: '11:30 AM IST',
    caption:
      'Handcrafted teak gift hampers with Kashmiri saffron, green cardamom, and whole cloves—custom branding available for bulk corporate orders.',
    hashtags: '#CorporateGifting #SpiceCraftIndia #ArtisanalSpices',
    mediaUrl: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
    mediaAlt:
      'Wooden spice gift box with brass ribbon alongside cardamom, cloves, and saffron jars',
    status: 'Pending approval',
    timeline: [
      {
        id: 'ev_104_1',
        type: 'created',
        actorName: 'Neha Verma',
        actorRole: 'Agency team',
        timestamp: '2026-12-05T08:00:00.000Z',
        summary: 'Created corporate hamper showcase post for Monday morning.',
      },
    ],
    comments: [],
  },
  post_105: {
    id: 'post_105',
    title: 'Winter Chai & Cardamom Blend Guide',
    businessName: 'SpiceCraft India',
    businessHandle: '@spicecraft.india',
    platforms: ['Instagram'],
    scheduledDate: '2026-12-11T13:00:00.000Z',
    scheduledTimeIST: '06:30 PM IST',
    caption:
      'Pair single-origin Idukki green cardamom with crushed ginger for café-style masala chai at home. Restocked in 250g tins.',
    hashtags: '#MasalaChai #IdukkiCardamom #SpiceCraftIndia',
    mediaUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    mediaAlt: 'Assorted whole spices in glass jars for winter chai blends',
    status: 'Approved',
    timeline: [
      {
        id: 'ev_105_1',
        type: 'created',
        actorName: 'Rohan Mehta',
        actorRole: 'Agency team',
        timestamp: '2026-12-04T09:30:00.000Z',
        summary: 'Created seasonal chai pairing post.',
      },
      {
        id: 'ev_105_2',
        type: 'approved',
        actorName: 'Ananya Sharma',
        actorRole: 'Client',
        timestamp: '2026-12-05T06:15:00.000Z',
        summary: 'Approved post for scheduled publishing.',
      },
    ],
    comments: [],
  },
  post_106: {
    id: 'post_106',
    title: 'Mid-Month Restaurant Supply Restock',
    businessName: 'SpiceCraft India',
    businessHandle: 'SpiceCraft India',
    platforms: ['Facebook'],
    scheduledDate: '2026-12-15T05:30:00.000Z',
    scheduledTimeIST: '11:00 AM IST',
    caption:
      'Direct mill pricing on 5 kg and 10 kg bulk packs for hotels and cloud kitchens across Bengaluru, Mumbai, and Pune.',
    hashtags: '#HoReCaIndia #BulkSpices #SpiceCraftIndia',
    mediaUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    mediaAlt: 'Bulk spice kraft pouches and B2B wholesale brochure',
    status: 'Approved',
    timeline: [
      {
        id: 'ev_106_1',
        type: 'created',
        actorName: 'Rohan Mehta',
        actorRole: 'Agency team',
        timestamp: '2026-12-05T10:00:00.000Z',
        summary: 'Scheduled mid-month B2B restock reminder.',
      },
    ],
    comments: [],
  },
};

function syncDashboardPostSummary(detail: PostDetail): void {
  const existing = mockPostsStore.find((p) => p.id === detail.id);
  if (existing) {
    existing.title = detail.title;
    existing.caption = detail.caption;
    existing.scheduledDate = detail.scheduledDate;
    existing.scheduledTimeIST = detail.scheduledTimeIST;
    existing.status = detail.status;
    existing.channel = detail.platforms[0] ?? existing.channel;
    existing.platforms = [...detail.platforms];
  }

  const calEntry = mockCalendarPostsStore.find(
    (c) => c.linkedPostId === detail.id
  );
  if (calEntry) {
    calEntry.title = detail.title;
    calEntry.caption = detail.caption;
    calEntry.hashtags = detail.hashtags;
    calEntry.scheduledDateIso = detail.scheduledDate;
    calEntry.scheduledTimeIST = detail.scheduledTimeIST;
    // Derive YYYY-MM-DD in Asia/Kolkata (+05:30)
    const istDate = new Date(
      new Date(detail.scheduledDate).getTime() + 5.5 * 60 * 60 * 1000
    );
    const yyyy = istDate.getUTCFullYear();
    const mm = String(istDate.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(istDate.getUTCDate()).padStart(2, '0');
    calEntry.scheduledDateKey = `${yyyy}-${mm}-${dd}`;
    calEntry.platforms = detail.platforms.map((p) =>
      p === 'WhatsApp Business' ? 'WhatsApp' : p
    );
    calEntry.platform = calEntry.platforms[0] ?? calEntry.platform;
    if (detail.status === 'Approved') {
      calEntry.status = 'Scheduled';
    } else if (detail.status === 'Published') {
      calEntry.status = 'Published';
    } else if (detail.status === 'Rejected') {
      calEntry.status = 'Failed';
    } else {
      calEntry.status = 'Needs approval';
    }
  }
}

function formatTime24To12IST(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return '11:00 AM IST';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix} IST`;
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/posts/:id
 */
export async function fetchPostDetail(
  postId: string,
  options?: { simulateError?: boolean; simulateNotFound?: boolean }
): Promise<PostDetail> {
  await delay(450);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load this post right now. Check your connection and retry.',
      500,
      'POST_LOAD_FAILED'
    );
  }

  if (options?.simulateNotFound) {
    throw new ApiError('This post could not be found.', 404, 'POST_NOT_FOUND');
  }

  const found = MOCK_POST_DETAILS[postId];
  if (!found) {
    throw new ApiError('This post could not be found.', 404, 'POST_NOT_FOUND');
  }

  return {
    ...found,
    platforms: [...found.platforms],
    timeline: found.timeline.map((e) => ({ ...e })),
    comments: found.comments.map((c) => ({ ...c })),
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/posts/:id/decision
 */
export async function submitPostDecision(payload: {
  postId: string;
  decision: 'Approved' | 'Changes requested' | 'Rejected';
  note?: string;
  actorName: string;
}): Promise<PostDetail> {
  await delay(500);

  const post = MOCK_POST_DETAILS[payload.postId];
  if (!post) {
    throw new ApiError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const nowIso = new Date().toISOString();
  post.status = payload.decision;

  const eventType =
    payload.decision === 'Approved'
      ? 'approved'
      : payload.decision === 'Changes requested'
        ? 'changes_requested'
        : 'rejected';

  const summary =
    payload.decision === 'Approved'
      ? 'Approved post for scheduled publishing.'
      : payload.decision === 'Changes requested'
        ? 'Requested changes to this post.'
        : 'Rejected this post.';

  post.timeline.push({
    id: `ev_${Date.now()}`,
    type: eventType,
    actorName: payload.actorName,
    actorRole: 'Client',
    timestamp: nowIso,
    summary,
    note: payload.note?.trim() || undefined,
  });

  if (payload.note?.trim()) {
    post.comments.push({
      id: `cmt_${Date.now()}`,
      authorName: payload.actorName,
      authorRole: 'Client',
      createdAt: nowIso,
      body: payload.note.trim(),
    });
  }

  syncDashboardPostSummary(post);
  return {
    ...post,
    platforms: [...post.platforms],
    timeline: post.timeline.map((e) => ({ ...e })),
    comments: post.comments.map((c) => ({ ...c })),
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/posts/:id/comments
 */
export async function addPostComment(payload: {
  postId: string;
  body: string;
  authorName: string;
  authorRole: 'Agency team' | 'Client';
}): Promise<PostDetail> {
  await delay(400);

  const post = MOCK_POST_DETAILS[payload.postId];
  if (!post) {
    throw new ApiError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const nowIso = new Date().toISOString();
  const trimmed = payload.body.trim();

  post.comments.push({
    id: `cmt_${Date.now()}`,
    authorName: payload.authorName,
    authorRole: payload.authorRole,
    createdAt: nowIso,
    body: trimmed,
  });

  post.timeline.push({
    id: `ev_${Date.now()}_c`,
    type: 'comment',
    actorName: payload.authorName,
    actorRole: payload.authorRole,
    timestamp: nowIso,
    summary: 'Left a comment.',
    note: trimmed,
  });

  return {
    ...post,
    platforms: [...post.platforms],
    timeline: post.timeline.map((e) => ({ ...e })),
    comments: post.comments.map((c) => ({ ...c })),
  };
}

/**
 * Placeholder for Spring Boot endpoint: PUT /api/admin/posts/:id
 */
export async function editPostContent(payload: {
  postId: string;
  title: string;
  caption: string;
  hashtags: string;
  platforms: PostPlatform[];
  actorName: string;
}): Promise<PostDetail> {
  await delay(500);

  const post = MOCK_POST_DETAILS[payload.postId];
  if (!post) {
    throw new ApiError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  post.title = payload.title.trim();
  post.caption = payload.caption.trim();
  post.hashtags = payload.hashtags.trim();
  post.platforms = [...payload.platforms];

  post.timeline.push({
    id: `ev_${Date.now()}`,
    type: 'edited',
    actorName: payload.actorName,
    actorRole: 'Agency team',
    timestamp: new Date().toISOString(),
    summary: 'Edited post copy and target platforms.',
  });

  syncDashboardPostSummary(post);
  return {
    ...post,
    platforms: [...post.platforms],
    timeline: post.timeline.map((e) => ({ ...e })),
    comments: post.comments.map((c) => ({ ...c })),
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/admin/posts/:id/reschedule
 */
export async function reschedulePost(payload: {
  postId: string;
  dateYMD: string;
  time24: string;
  actorName: string;
}): Promise<PostDetail> {
  await delay(450);

  const post = MOCK_POST_DETAILS[payload.postId];
  if (!post) {
    throw new ApiError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const isoDate = new Date(`${payload.dateYMD}T${payload.time24}:00+05:30`).toISOString();
  const formattedTime = formatTime24To12IST(payload.time24);

  post.scheduledDate = isoDate;
  post.scheduledTimeIST = formattedTime;

  post.timeline.push({
    id: `ev_${Date.now()}`,
    type: 'rescheduled',
    actorName: payload.actorName,
    actorRole: 'Agency team',
    timestamp: new Date().toISOString(),
    summary: `Rescheduled post to ${formattedTime}.`,
  });

  syncDashboardPostSummary(post);
  return {
    ...post,
    platforms: [...post.platforms],
    timeline: post.timeline.map((e) => ({ ...e })),
    comments: post.comments.map((c) => ({ ...c })),
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/admin/posts/:id/publish-now
 */
export async function publishPostNow(payload: {
  postId: string;
  actorName: string;
}): Promise<PostDetail> {
  await delay(650);

  const post = MOCK_POST_DETAILS[payload.postId];
  if (!post) {
    throw new ApiError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const nowIso = new Date().toISOString();
  post.status = 'Published';
  post.scheduledDate = nowIso;
  post.scheduledTimeIST = formatTimeIST(nowIso);

  post.timeline.push({
    id: `ev_${Date.now()}`,
    type: 'published',
    actorName: payload.actorName,
    actorRole: 'Agency team',
    timestamp: nowIso,
    summary: `Published immediately to ${post.platforms.join(', ')}.`,
  });

  syncDashboardPostSummary(post);
  return {
    ...post,
    platforms: [...post.platforms],
    timeline: post.timeline.map((e) => ({ ...e })),
    comments: post.comments.map((c) => ({ ...c })),
  };
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/onboarding/checklist
 */
export async function fetchOnboardingChecklist(options?: {
  scenario?: 'live' | 'all_done' | 'incomplete' | 'empty' | 'error';
}): Promise<OnboardingChecklistState> {
  await delay(450);

  if (options?.scenario === 'error') {
    throw new ApiError(
      'Unable to load your setup checklist right now. Please retry.',
      500,
      'CHECKLIST_LOAD_FAILED'
    );
  }

  let profileDone = false;
  let socialDone = false;
  let whatsappDone = false;
  let prefsDone = false;
  let whatsappStatusText = 'Optional · Not connected';

  if (options?.scenario === 'all_done') {
    profileDone = true;
    socialDone = true;
    whatsappDone = false;
    prefsDone = true;
    whatsappStatusText = 'Optional · Not connected yet';
  } else if (options?.scenario === 'incomplete') {
    profileDone = true;
    socialDone = false;
    whatsappDone = false;
    prefsDone = false;
  } else if (options?.scenario === 'empty') {
    profileDone = false;
    socialDone = false;
    whatsappDone = false;
    prefsDone = false;
  } else {
    // Live inspection across local state / saved drafts
    const draftProfile = loadBusinessProfileDraft();
    profileDone = Boolean(
      draftProfile &&
        draftProfile.businessName.trim() &&
        draftProfile.industry &&
        draftProfile.cityAndState.trim() &&
        draftProfile.brandVoices.length > 0 &&
        draftProfile.aboutBusiness.trim()
    );

    socialDone = mockSocialAccountsStore.facebookStatus === 'Connected';

    if (mockWhatsAppStore.status === 'Approved') {
      whatsappDone = true;
      whatsappStatusText = 'Optional · Approved';
    } else if (mockWhatsAppStore.status === 'Verification pending') {
      whatsappDone = true;
      whatsappStatusText = 'Optional · Verification pending';
    } else if (mockWhatsAppStore.status === 'Rejected') {
      whatsappDone = false;
      whatsappStatusText = 'Optional · Needs attention';
    } else {
      whatsappDone = false;
      whatsappStatusText = 'Optional · Not connected';
    }

    try {
      const rawPrefs = localStorage.getItem(POSTING_PREFS_KEY);
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs) as PostingPreferencesPayload;
        prefsDone =
          parsed.daysOfWeek.length > 0 &&
          parsed.postingTimes.length > 0 &&
          parsed.languages.length > 0;
      }
    } catch {
      prefsDone = false;
    }
  }

  const items: OnboardingChecklistItem[] = [
    {
      id: 'business_profile',
      title: 'Business profile',
      description:
        'Add your business name, industry, city, logo, brand colours, and voice.',
      optional: false,
      completed: profileDone,
      statusLabel: profileDone ? 'Completed' : 'To do',
      actionLabel: profileDone ? 'Edit profile' : 'Complete profile',
      route: '/onboarding/business-profile',
    },
    {
      id: 'social_accounts',
      title: 'Social accounts connected',
      description:
        'Link your Facebook Page and Instagram Business account via Meta.',
      optional: false,
      completed: socialDone,
      statusLabel: socialDone ? 'Completed' : 'To do',
      actionLabel: socialDone ? 'Manage accounts' : 'Connect accounts',
      route: '/onboarding/social-accounts',
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp connected (optional)',
      description:
        'Verify your +91 WhatsApp Business number for broadcasts and customer replies.',
      optional: true,
      completed: whatsappDone,
      statusLabel: whatsappStatusText,
      actionLabel: whatsappDone ? 'Check status' : 'Connect WhatsApp',
      route: '/onboarding/whatsapp',
    },
    {
      id: 'posting_preferences',
      title: 'Posting preferences set',
      description:
        'Choose your posting days, IST time slots, languages, and weekly volume.',
      optional: false,
      completed: prefsDone,
      statusLabel: prefsDone ? 'Completed' : 'To do',
      actionLabel: prefsDone ? 'Edit preferences' : 'Set preferences',
      route: '/onboarding/posting-preferences',
    },
  ];

  const requiredItems = items.filter((item) => !item.optional);
  const requiredCompletedCount = requiredItems.filter(
    (item) => item.completed
  ).length;
  const requiredTotalCount = requiredItems.length;
  const progressPercent = Math.round(
    (requiredCompletedCount / requiredTotalCount) * 100
  );

  return {
    items,
    requiredCompletedCount,
    requiredTotalCount,
    allRequiredComplete: requiredCompletedCount === requiredTotalCount,
    progressPercent,
  };
}

export type CalendarPlatform = 'Facebook' | 'Instagram' | 'WhatsApp';

export type CalendarPostStatus =
  | 'Draft'
  | 'Scheduled'
  | 'Published'
  | 'Failed'
  | 'Needs approval';

export interface CalendarPostItem {
  id: string;
  linkedPostId?: string;
  title: string;
  platform: CalendarPlatform;
  platforms: CalendarPlatform[];
  scheduledDateKey: string; // YYYY-MM-DD in Asia/Kolkata
  scheduledDateIso: string;
  scheduledTimeIST: string;
  scheduledTime24: string; // HH:mm
  caption: string;
  hashtags: string;
  status: CalendarPostStatus;
  mediaUrl: string | null;
  mediaAlt: string;
  failureReason?: string;
}

let mockCalendarPostsStore: CalendarPostItem[] = [
  {
    id: 'cal_201',
    title: 'November Customer Testimonial Reel',
    platform: 'Instagram',
    platforms: ['Instagram', 'Facebook'],
    scheduledDateKey: '2026-12-02',
    scheduledDateIso: '2026-12-02T05:30:00.000Z',
    scheduledTimeIST: '11:00 AM IST',
    scheduledTime24: '11:00',
    caption:
      'Hear why Chef Vikram at Dakshin Bistro switched to SpiceCraft whole spices for consistent aroma across 3 kitchen locations.',
    hashtags: '#SpiceCraftIndia #ChefApproved #IndianKitchens',
    status: 'Published',
    mediaUrl: '/src/assets/images/post_roasting_batch_1796541055615.jpg',
    mediaAlt: 'Roasted red Guntur chillies and whole cumin seeds in brass tray',
  },
  {
    id: 'cal_202',
    title: 'Monthly Stockist Reminder Broadcast',
    platform: 'WhatsApp',
    platforms: ['WhatsApp'],
    scheduledDateKey: '2026-12-04',
    scheduledDateIso: '2026-12-04T04:30:00.000Z',
    scheduledTimeIST: '10:00 AM IST',
    scheduledTime24: '10:00',
    caption:
      'December dispatches from our Kochi facility are now open. Reply ORDER to lock in your weekly spice crate.',
    hashtags: '',
    status: 'Published',
    mediaUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    mediaAlt: 'Wholesale spice brochure with kraft spice pouches',
  },
  {
    id: 'cal_203',
    title: 'Weekend Story Poll: Favourite Masala',
    platform: 'Instagram',
    platforms: ['Instagram'],
    scheduledDateKey: '2026-12-05',
    scheduledDateIso: '2026-12-05T13:00:00.000Z',
    scheduledTimeIST: '06:30 PM IST',
    scheduledTime24: '18:30',
    caption:
      'Which blend goes into your Sunday curry—Malabar Garam Masala or Guntur Chilli? Vote in our Instagram poll.',
    hashtags: '#SundayCooking #SpiceCraftIndia',
    status: 'Failed',
    mediaUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    mediaAlt: 'Five glass spice jars arranged on a stone surface',
    failureReason:
      'Meta publishing token expired before 06:30 PM IST. Reconnect Instagram under Accounts and reschedule.',
  },
  {
    id: 'cal_104',
    linkedPostId: 'post_104',
    title: 'Corporate Festive Spice Hamper Launch',
    platform: 'Instagram',
    platforms: ['Instagram', 'Facebook'],
    scheduledDateKey: '2026-12-07',
    scheduledDateIso: '2026-12-07T06:00:00.000Z',
    scheduledTimeIST: '11:30 AM IST',
    scheduledTime24: '11:30',
    caption:
      'Handcrafted teak gift hampers with Kashmiri saffron, green cardamom, and whole cloves—custom branding available for bulk corporate orders.',
    hashtags: '#CorporateGifting #SpiceCraftIndia #ArtisanalSpices',
    status: 'Needs approval',
    mediaUrl: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
    mediaAlt:
      'Wooden spice gift box with brass ribbon alongside cardamom, cloves, and saffron jars',
  },
  {
    id: 'cal_101',
    linkedPostId: 'post_101',
    title: 'Weekend Masala Sampler Offer',
    platform: 'Instagram',
    platforms: ['Instagram', 'Facebook'],
    scheduledDateKey: '2026-12-08',
    scheduledDateIso: '2026-12-08T05:30:00.000Z',
    scheduledTimeIST: '11:00 AM IST',
    scheduledTime24: '11:00',
    caption:
      'Order our 5-pack stone-ground spice box this weekend and get free shipping across India. Freshly packed in small batches in Kochi.',
    hashtags: '#SpiceCraftIndia #IndianSpices #ArtisanalKitchen',
    status: 'Needs approval',
    mediaUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    mediaAlt: 'Five glass spice jars arranged on a stone surface',
  },
  {
    id: 'cal_204',
    title: 'Direct Mill Pricing Carousel Ideas',
    platform: 'Facebook',
    platforms: ['Facebook'],
    scheduledDateKey: '2026-12-09',
    scheduledDateIso: '2026-12-09T09:30:00.000Z',
    scheduledTimeIST: '03:00 PM IST',
    scheduledTime24: '15:00',
    caption:
      'Rough draft comparing 1 kg vs 5 kg catering packs for Bengaluru restaurants. Waiting on final INR pricing sheet.',
    hashtags: '#HoReCaIndia #SpiceCraftIndia',
    status: 'Draft',
    mediaUrl: null,
    mediaAlt: 'Draft post without media attached yet',
  },
  {
    id: 'cal_102',
    linkedPostId: 'post_102',
    title: 'Wholesale Catalogue Broadcast',
    platform: 'WhatsApp',
    platforms: ['WhatsApp'],
    scheduledDateKey: '2026-12-10',
    scheduledDateIso: '2026-12-10T04:30:00.000Z',
    scheduledTimeIST: '10:00 AM IST',
    scheduledTime24: '10:00',
    caption:
      'Updated December wholesale price list for HoReCa partners is now ready. Reply YES to receive the PDF catalogue directly on WhatsApp.',
    hashtags: '',
    status: 'Needs approval',
    mediaUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    mediaAlt:
      'Wholesale spice brochure surrounded by kraft spice pouches and whole spices',
  },
  {
    id: 'cal_105',
    linkedPostId: 'post_105',
    title: 'Winter Chai & Cardamom Blend Guide',
    platform: 'Instagram',
    platforms: ['Instagram'],
    scheduledDateKey: '2026-12-11',
    scheduledDateIso: '2026-12-11T13:00:00.000Z',
    scheduledTimeIST: '06:30 PM IST',
    scheduledTime24: '18:30',
    caption:
      'Pair single-origin Idukki green cardamom with crushed ginger for café-style masala chai at home. Restocked in 250g tins.',
    hashtags: '#MasalaChai #IdukkiCardamom #SpiceCraftIndia',
    status: 'Scheduled',
    mediaUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    mediaAlt: 'Assorted whole spices in glass jars for winter chai blends',
  },
  {
    id: 'cal_103',
    linkedPostId: 'post_103',
    title: 'Behind the Scenes: Roasting Batch #42',
    platform: 'Facebook',
    platforms: ['Facebook', 'Instagram'],
    scheduledDateKey: '2026-12-12',
    scheduledDateIso: '2026-12-12T12:00:00.000Z',
    scheduledTimeIST: '05:30 PM IST',
    scheduledTime24: '17:30',
    caption:
      'Freshly sourced Guntur chillies and whole cumin roasted in small batches for consistent aroma and colour.',
    hashtags: '#BehindTheScenes #GunturChilli #SpiceCraftIndia',
    status: 'Scheduled',
    mediaUrl: '/src/assets/images/post_roasting_batch_1796541055615.jpg',
    mediaAlt:
      'Roasted red Guntur chillies and whole cumin seeds cooling in a hammered brass tray',
  },
  {
    id: 'cal_106',
    linkedPostId: 'post_106',
    title: 'Mid-Month Restaurant Supply Restock',
    platform: 'Facebook',
    platforms: ['Facebook'],
    scheduledDateKey: '2026-12-15',
    scheduledDateIso: '2026-12-15T05:30:00.000Z',
    scheduledTimeIST: '11:00 AM IST',
    scheduledTime24: '11:00',
    caption:
      'Direct mill pricing on 5 kg and 10 kg bulk packs for hotels and cloud kitchens across Bengaluru, Mumbai, and Pune.',
    hashtags: '#HoReCaIndia #BulkSpices #SpiceCraftIndia',
    status: 'Scheduled',
    mediaUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    mediaAlt: 'Bulk spice kraft pouches and B2B wholesale brochure',
  },
  {
    id: 'cal_205',
    title: 'Year-End Corporate Gift Pre-Booking',
    platform: 'WhatsApp',
    platforms: ['WhatsApp'],
    scheduledDateKey: '2026-12-18',
    scheduledDateIso: '2026-12-18T05:00:00.000Z',
    scheduledTimeIST: '10:30 AM IST',
    scheduledTime24: '10:30',
    caption:
      'Draft broadcast offering early-bird discounts on orders above 25 wooden spice hampers.',
    hashtags: '',
    status: 'Draft',
    mediaUrl: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
    mediaAlt: 'Wooden spice gift hamper box',
  },
  {
    id: 'cal_206',
    title: 'Christmas Plum Cake Spice Mix Recipe',
    platform: 'Instagram',
    platforms: ['Instagram', 'Facebook'],
    scheduledDateKey: '2026-12-22',
    scheduledDateIso: '2026-12-22T06:30:00.000Z',
    scheduledTimeIST: '12:00 PM IST',
    scheduledTime24: '12:00',
    caption:
      'Warm cinnamon, nutmeg, cloves, and star anise freshly ground for holiday baking. Shop our festive baking bundle.',
    hashtags: '#HolidayBaking #CeylonCinnamon #SpiceCraftIndia',
    status: 'Scheduled',
    mediaUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    mediaAlt: 'Spices arranged on stone surface',
  },
];

/**
 * Placeholder for Spring Boot endpoint: GET /api/calendar/posts
 */
export async function fetchCalendarPosts(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<CalendarPostItem[]> {
  await delay(450);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load your content calendar right now. Please retry.',
      500,
      'CALENDAR_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return [];
  }

  return mockCalendarPostsStore
    .map((item) => ({ ...item, platforms: [...item.platforms] }))
    .sort(
      (a, b) =>
        new Date(a.scheduledDateIso).getTime() -
        new Date(b.scheduledDateIso).getTime()
    );
}

/**
 * Placeholder for Spring Boot endpoint: PATCH /api/calendar/posts/:id/reschedule
 */
export async function rescheduleCalendarPost(payload: {
  postId: string;
  newDateKey: string; // YYYY-MM-DD
  newTime24?: string;
}): Promise<CalendarPostItem> {
  await delay(400);

  const item = mockCalendarPostsStore.find((p) => p.id === payload.postId);
  if (!item) {
    throw new ApiError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const time24 = payload.newTime24 || item.scheduledTime24 || '11:00';
  const newIso = new Date(`${payload.newDateKey}T${time24}:00+05:30`).toISOString();
  const formattedTimeIST = formatTime24To12IST(time24);

  item.scheduledDateKey = payload.newDateKey;
  item.scheduledDateIso = newIso;
  item.scheduledTime24 = time24;
  item.scheduledTimeIST = formattedTimeIST;

  if (item.status === 'Failed') {
    item.status = 'Scheduled';
    item.failureReason = undefined;
  }

  // Keep linked post store in sync when applicable
  if (item.linkedPostId) {
    const dashPost = mockPostsStore.find((p) => p.id === item.linkedPostId);
    if (dashPost) {
      dashPost.scheduledDate = newIso;
      dashPost.scheduledTimeIST = formattedTimeIST;
    }
    const detail = MOCK_POST_DETAILS[item.linkedPostId];
    if (detail) {
      detail.scheduledDate = newIso;
      detail.scheduledTimeIST = formattedTimeIST;
      detail.timeline.push({
        id: `ev_${Date.now()}`,
        type: 'rescheduled',
        actorName: 'Ananya Sharma',
        actorRole: 'Client',
        timestamp: new Date().toISOString(),
        summary: `Rescheduled from content calendar to ${payload.newDateKey} at ${formattedTimeIST}.`,
      });
    }
  }

  return { ...item, platforms: [...item.platforms] };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/calendar/posts/:id/approve
 */
export async function approveCalendarPost(
  postId: string
): Promise<CalendarPostItem> {
  await delay(350);

  const item = mockCalendarPostsStore.find((p) => p.id === postId);
  if (!item) {
    throw new ApiError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  item.status = 'Scheduled';

  if (item.linkedPostId) {
    const dashPost = mockPostsStore.find((p) => p.id === item.linkedPostId);
    if (dashPost) {
      dashPost.status = 'Approved';
    }
    const detail = MOCK_POST_DETAILS[item.linkedPostId];
    if (detail) {
      detail.status = 'Approved';
      detail.timeline.push({
        id: `ev_${Date.now()}`,
        type: 'approved',
        actorName: 'Ananya Sharma',
        actorRole: 'Client',
        timestamp: new Date().toISOString(),
        summary: 'Approved post from content calendar.',
      });
    }
  }

  return { ...item, platforms: [...item.platforms] };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/calendar/posts
 */
export async function createCalendarPost(payload: {
  title: string;
  platform: CalendarPlatform;
  status: 'Draft' | 'Needs approval' | 'Scheduled';
  dateKey: string;
  time24: string;
  caption: string;
}): Promise<CalendarPostItem> {
  await delay(450);

  const iso = new Date(`${payload.dateKey}T${payload.time24}:00+05:30`).toISOString();
  const formattedTimeIST = formatTime24To12IST(payload.time24);
  const id = `cal_${Date.now()}`;
  const postId = `post_${Date.now()}`;

  const defaultMedia =
    payload.platform === 'WhatsApp'
      ? '/src/assets/images/post_wholesale_catalog_1796541661668.jpg'
      : '/src/assets/images/post_festive_hampers_1796541660814.jpg';

  const mappedPostPlatform: PostPlatform =
    payload.platform === 'WhatsApp' ? 'WhatsApp Business' : payload.platform;

  const newItem: CalendarPostItem = {
    id,
    linkedPostId: postId,
    title: payload.title.trim(),
    platform: payload.platform,
    platforms: [payload.platform],
    scheduledDateKey: payload.dateKey,
    scheduledDateIso: iso,
    scheduledTimeIST: formattedTimeIST,
    scheduledTime24: payload.time24,
    caption: payload.caption.trim(),
    hashtags: '#SpiceCraftIndia',
    status: payload.status,
    mediaUrl: payload.status === 'Draft' ? null : defaultMedia,
    mediaAlt: `${payload.title.trim()} preview`,
  };

  mockCalendarPostsStore = [...mockCalendarPostsStore, newItem];

  mockPostsStore = [
    ...mockPostsStore,
    {
      id: postId,
      title: newItem.title,
      channel: mappedPostPlatform,
      platforms: [mappedPostPlatform],
      scheduledDate: iso,
      scheduledTimeIST: formattedTimeIST,
      caption: newItem.caption,
      status:
        payload.status === 'Scheduled' ? 'Approved' : 'Pending approval',
      thumbnailUrl: newItem.mediaUrl,
      thumbnailAlt: newItem.mediaAlt,
    },
  ];

  MOCK_POST_DETAILS[postId] = {
    id: postId,
    title: newItem.title,
    businessName: 'SpiceCraft India',
    businessHandle:
      payload.platform === 'WhatsApp'
        ? '+91 98201 44120'
        : '@spicecraft.india',
    platforms: [mappedPostPlatform],
    scheduledDate: iso,
    scheduledTimeIST: formattedTimeIST,
    caption: newItem.caption,
    hashtags: newItem.hashtags,
    mediaUrl: newItem.mediaUrl,
    mediaAlt: newItem.mediaAlt,
    status: payload.status === 'Scheduled' ? 'Approved' : 'Pending approval',
    timeline: [
      {
        id: `ev_${Date.now()}`,
        type: 'created',
        actorName: 'Ananya Sharma',
        actorRole: 'Client',
        timestamp: new Date().toISOString(),
        summary: 'Created post from the content calendar.',
      },
    ],
    comments: [],
  };

  return { ...newItem, platforms: [...newItem.platforms] };
}

export interface CreatePostContext {
  businessName: string;
  instagramHandle: string;
  facebookPageName: string;
  suggestedHashtags: string[];
  defaultDateKey: string;
  defaultTime24: string;
}

export interface GeneratedAiImageResult {
  url: string;
  alt: string;
  promptUsed: string;
}

export interface CreateFullPostPayload {
  platforms: ('Facebook' | 'Instagram')[];
  caption: string;
  hashtags: string[];
  images: { id: string; url: string; alt: string }[];
  action: 'draft' | 'request_approval' | 'schedule';
  dateKey: string;
  time24: string;
}

export interface CreateFullPostResult {
  postId: string;
  calendarId: string;
  status: CalendarPostStatus;
  scheduledDateKey: string;
  scheduledTimeIST: string;
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/posts/composer-context
 */
export async function fetchCreatePostContext(options?: {
  simulateError?: boolean;
}): Promise<CreatePostContext> {
  await delay(400);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load your connected social accounts and hashtag suggestions. Please retry.',
      500,
      'COMPOSER_CONTEXT_FAILED'
    );
  }

  return {
    businessName: 'SpiceCraft India',
    instagramHandle: '@spicecraft.india',
    facebookPageName: 'SpiceCraft India',
    suggestedHashtags: [
      '#SpiceCraftIndia',
      '#IndianSpices',
      '#SmallBatch',
      '#ArtisanalKitchen',
      '#FestiveGifting',
      '#HoReCaIndia',
      '#MadeInIndia',
      '#KochiSpices',
    ],
    defaultDateKey: '2026-12-09',
    defaultTime24: '11:00',
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/media/generate-ai-image
 */
export async function generateAiPostImage(
  prompt: string,
  options?: { simulateError?: boolean }
): Promise<GeneratedAiImageResult> {
  await delay(950);

  const trimmed = prompt.trim();
  if (!trimmed) {
    throw new ApiError(
      'Describe the image you want to generate before clicking Generate.',
      400,
      'EMPTY_PROMPT'
    );
  }

  if (options?.simulateError) {
    throw new ApiError(
      'Image generation timed out. Please shorten your prompt and try again.',
      502,
      'AI_IMAGE_FAILED'
    );
  }

  const lower = trimmed.toLowerCase();
  let url = '/src/assets/images/post_festive_hampers_1796541660814.jpg';
  if (
    lower.includes('roast') ||
    lower.includes('chilli') ||
    lower.includes('brass') ||
    lower.includes('kitchen')
  ) {
    url = '/src/assets/images/post_roasting_batch_1796541055615.jpg';
  } else if (
    lower.includes('wholesale') ||
    lower.includes('pouch') ||
    lower.includes('bulk') ||
    lower.includes('brochure') ||
    lower.includes('catalogue')
  ) {
    url = '/src/assets/images/post_wholesale_catalog_1796541661668.jpg';
  } else if (
    lower.includes('jar') ||
    lower.includes('sampler') ||
    lower.includes('masala') ||
    lower.includes('chai') ||
    lower.includes('turmeric')
  ) {
    url = '/src/assets/images/post_spice_sampler_1796541055400.jpg';
  }

  return {
    url,
    alt: `AI-generated studio visual: ${trimmed}`,
    promptUsed: trimmed,
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/posts
 */
export async function submitCreatedPost(
  payload: CreateFullPostPayload
): Promise<CreateFullPostResult> {
  await delay(550);

  const dateKey = payload.dateKey || '2026-12-09';
  const time24 = payload.time24 || '11:00';
  const iso = new Date(`${dateKey}T${time24}:00+05:30`).toISOString();
  const formattedTimeIST = formatTime24To12IST(time24);

  const calendarId = `cal_${Date.now()}`;
  const postId = `post_${Date.now()}`;

  const firstLine =
    payload.caption
      .trim()
      .split('\n')[0]
      ?.slice(0, 56)
      .trim() || 'Untitled social post';

  const calendarStatus: CalendarPostStatus =
    payload.action === 'draft'
      ? 'Draft'
      : payload.action === 'schedule'
        ? 'Scheduled'
        : 'Needs approval';

  const postStatus: PostStatus =
    payload.action === 'schedule' ? 'Approved' : 'Pending approval';

  const primaryImage = payload.images[0] ?? null;
  const hashtagsJoined = payload.hashtags.join(' ');
  const primaryPlatform: CalendarPlatform =
    payload.platforms[0] ?? 'Instagram';

  const newCalItem: CalendarPostItem = {
    id: calendarId,
    linkedPostId: postId,
    title: firstLine,
    platform: primaryPlatform,
    platforms: [...payload.platforms],
    scheduledDateKey: dateKey,
    scheduledDateIso: iso,
    scheduledTimeIST: formattedTimeIST,
    scheduledTime24: time24,
    caption: payload.caption.trim(),
    hashtags: hashtagsJoined,
    status: calendarStatus,
    mediaUrl: primaryImage?.url ?? null,
    mediaAlt: primaryImage?.alt ?? `${firstLine} preview`,
  };

  mockCalendarPostsStore = [...mockCalendarPostsStore, newCalItem];

  const mappedPlatforms: PostPlatform[] = [...payload.platforms];
  if (payload.action !== 'draft') {
    mockPostsStore = [
      ...mockPostsStore,
      {
        id: postId,
        title: firstLine,
        channel: mappedPlatforms[0] ?? 'Instagram',
        platforms: mappedPlatforms,
        scheduledDate: iso,
        scheduledTimeIST: formattedTimeIST,
        caption: payload.caption.trim(),
        status: postStatus,
        thumbnailUrl: primaryImage?.url ?? null,
        thumbnailAlt: primaryImage?.alt ?? `${firstLine} preview`,
      },
    ];
  }

  MOCK_POST_DETAILS[postId] = {
    id: postId,
    title: firstLine,
    businessName: 'SpiceCraft India',
    businessHandle: '@spicecraft.india',
    platforms: mappedPlatforms,
    scheduledDate: iso,
    scheduledTimeIST: formattedTimeIST,
    caption: payload.caption.trim(),
    hashtags: hashtagsJoined,
    mediaUrl: primaryImage?.url ?? null,
    mediaAlt: primaryImage?.alt ?? `${firstLine} preview`,
    status: postStatus,
    timeline: [
      {
        id: `ev_${Date.now()}`,
        type: 'created',
        actorName: 'Ananya Sharma',
        actorRole: 'Client',
        timestamp: new Date().toISOString(),
        summary:
          payload.action === 'draft'
            ? 'Saved post as draft.'
            : payload.action === 'schedule'
              ? `Scheduled post for ${dateKey} at ${formattedTimeIST}.`
              : 'Submitted post for approval.',
      },
    ],
    comments: [],
  };

  return {
    postId,
    calendarId,
    status: calendarStatus,
    scheduledDateKey: dateKey,
    scheduledTimeIST: formattedTimeIST,
  };
}

export type MediaItemType = 'image' | 'video' | 'ai-generated';

export interface MediaLibraryItem {
  id: string;
  filename: string;
  type: MediaItemType;
  sizeBytes: number;
  sizeLabel: string;
  uploadedAt: string; // ISO string
  uploadedDateKey: string; // YYYY-MM-DD in Asia/Kolkata
  url: string;
  thumbnailUrl: string;
  alt: string;
  dimensions?: string;
  duration?: string;
}

export interface MediaLibraryResponse {
  items: MediaLibraryItem[];
  storageUsedBytes: number;
  storageQuotaBytes: number;
}

const STORAGE_QUOTA_BYTES = 5 * 1000 * 1000 * 1000; // 5 GB
const BASE_ARCHIVE_VIDEO_BYTES = 1_128_000_000; // Archived raw campaign footage included in account usage

function formatBytesCompact(bytes: number): string {
  if (bytes >= 1_000_000_000) {
    return `${(bytes / 1_000_000_000).toFixed(1)} GB`;
  }
  if (bytes >= 1_000_000) {
    return `${(bytes / 1_000_000).toFixed(1)} MB`;
  }
  if (bytes >= 1_000) {
    return `${Math.round(bytes / 1_000)} KB`;
  }
  return `${bytes} B`;
}

let mockMediaLibraryStore: MediaLibraryItem[] = [
  {
    id: 'med_01',
    filename: 'festive-wooden-hamper-hero.jpg',
    type: 'image',
    sizeBytes: 3_400_000,
    sizeLabel: '3.4 MB',
    uploadedAt: '2026-12-05T08:30:00.000Z',
    uploadedDateKey: '2026-12-05',
    url: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
    thumbnailUrl: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
    alt: 'Wooden spice gift box with brass ribbon and glass jars of cardamom, cloves, and saffron',
    dimensions: '1600 × 1200 px',
  },
  {
    id: 'med_02',
    filename: 'roasting-batch-42-reel.mp4',
    type: 'video',
    sizeBytes: 28_600_000,
    sizeLabel: '28.6 MB',
    uploadedAt: '2026-12-04T11:15:00.000Z',
    uploadedDateKey: '2026-12-04',
    url: '/src/assets/images/post_roasting_batch_1796541055615.jpg',
    thumbnailUrl: '/src/assets/images/post_roasting_batch_1796541055615.jpg',
    alt: 'Video frame of roasted Guntur chillies and whole cumin cooling in a hammered brass tray',
    dimensions: '1080 × 1920 px',
    duration: '0:24',
  },
  {
    id: 'med_03',
    filename: 'ai-stone-ground-sampler-concept.jpg',
    type: 'ai-generated',
    sizeBytes: 2_100_000,
    sizeLabel: '2.1 MB',
    uploadedAt: '2026-12-03T06:45:00.000Z',
    uploadedDateKey: '2026-12-03',
    url: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    thumbnailUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    alt: 'AI-generated visual of five glass spice jars on dark stone',
    dimensions: '1400 × 1050 px',
  },
  {
    id: 'med_04',
    filename: 'december-horeca-brochure-flatlay.jpg',
    type: 'image',
    sizeBytes: 4_200_000,
    sizeLabel: '4.2 MB',
    uploadedAt: '2026-12-01T09:20:00.000Z',
    uploadedDateKey: '2026-12-01',
    url: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    thumbnailUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
    alt: 'Overhead flat-lay of wholesale spice brochure and kraft spice pouches',
    dimensions: '1600 × 1200 px',
  },
  {
    id: 'med_05',
    filename: 'kochi-spice-mill-walkthrough.mp4',
    type: 'video',
    sizeBytes: 31_400_000,
    sizeLabel: '31.4 MB',
    uploadedAt: '2026-11-26T07:10:00.000Z',
    uploadedDateKey: '2026-11-26',
    url: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    thumbnailUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
    alt: 'Video frame from Kochi spice mill sorting and packing tour',
    dimensions: '1920 × 1080 px',
    duration: '0:42',
  },
  {
    id: 'med_06',
    filename: 'ai-diwali-corporate-gift-banner.jpg',
    type: 'ai-generated',
    sizeBytes: 2_300_000,
    sizeLabel: '2.3 MB',
    uploadedAt: '2026-11-19T12:00:00.000Z',
    uploadedDateKey: '2026-11-19',
    url: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
    thumbnailUrl: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
    alt: 'AI-generated corporate gifting box studio composition',
    dimensions: '1600 × 1200 px',
  },
];

function computeStorageUsedBytes(items: MediaLibraryItem[]): number {
  const itemsSum = items.reduce((acc, item) => acc + item.sizeBytes, 0);
  return BASE_ARCHIVE_VIDEO_BYTES + itemsSum;
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/media
 */
export async function fetchMediaLibrary(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<MediaLibraryResponse> {
  await delay(450);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load your media library right now. Check your connection and retry.',
      500,
      'MEDIA_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return {
      items: [],
      storageUsedBytes: 0,
      storageQuotaBytes: STORAGE_QUOTA_BYTES,
    };
  }

  const sorted = [...mockMediaLibraryStore].sort(
    (a, b) =>
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  );

  return {
    items: sorted,
    storageUsedBytes: computeStorageUsedBytes(sorted),
    storageQuotaBytes: STORAGE_QUOTA_BYTES,
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/media/upload
 */
export async function uploadMediaFiles(
  files: File[]
): Promise<{ uploaded: MediaLibraryItem[]; storageUsedBytes: number }> {
  await delay(600);

  const nowIso = new Date().toISOString();
  const uploaded: MediaLibraryItem[] = files.map((file, index) => {
    const isVideo = file.type.startsWith('video/');
    const objectUrl = URL.createObjectURL(file);
    return {
      id: `med_up_${Date.now()}_${index}`,
      filename: file.name,
      type: isVideo ? 'video' : 'image',
      sizeBytes: file.size || 1_850_000,
      sizeLabel: formatBytesCompact(file.size || 1_850_000),
      uploadedAt: nowIso,
      uploadedDateKey: '2026-12-06',
      url: objectUrl,
      thumbnailUrl: isVideo
        ? '/src/assets/images/post_roasting_batch_1796541055615.jpg'
        : objectUrl,
      alt: file.name.replace(/\.[^/.]+$/, ''),
      dimensions: isVideo ? '1080 × 1920 px' : '1600 × 1200 px',
      duration: isVideo ? '0:18' : undefined,
    };
  });

  mockMediaLibraryStore = [...uploaded, ...mockMediaLibraryStore];

  return {
    uploaded,
    storageUsedBytes: computeStorageUsedBytes(mockMediaLibraryStore),
  };
}

/**
 * Placeholder for Spring Boot endpoint: DELETE /api/media/:id
 */
export async function deleteMediaItem(
  mediaId: string
): Promise<{ deletedId: string; storageUsedBytes: number }> {
  await delay(350);

  const exists = mockMediaLibraryStore.some((item) => item.id === mediaId);
  if (!exists) {
    throw new ApiError('Media file not found.', 404, 'MEDIA_NOT_FOUND');
  }

  mockMediaLibraryStore = mockMediaLibraryStore.filter(
    (item) => item.id !== mediaId
  );

  return {
    deletedId: mediaId,
    storageUsedBytes: computeStorageUsedBytes(mockMediaLibraryStore),
  };
}

export type PostHistoryPlatform = 'Facebook' | 'Instagram' | 'WhatsApp';
export type PostHistoryStatus = 'Published' | 'Failed' | 'Deleted';

export interface PostHistoryItem {
  id: string;
  postId?: string;
  publishedAt: string; // ISO string
  dateKey: string; // YYYY-MM-DD in Asia/Kolkata
  platform: PostHistoryPlatform;
  caption: string;
  status: PostHistoryStatus;
  failureReason?: string;
  reach: number;
  likes: number;
  comments: number;
}

let mockPostHistoryStore: PostHistoryItem[] = [
  {
    id: 'hist_01',
    postId: 'post_101',
    publishedAt: '2026-12-05T13:00:00.000Z',
    dateKey: '2026-12-05',
    platform: 'Instagram',
    caption:
      'Meet our Malabar Gold Gift Box — five stone-ground spice blends packed in airtight glass jars for year-end gifting.',
    status: 'Published',
    reach: 18420,
    likes: 942,
    comments: 68,
  },
  {
    id: 'hist_02',
    postId: 'post_102',
    publishedAt: '2026-12-04T09:45:00.000Z',
    dateKey: '2026-12-04',
    platform: 'Facebook',
    caption:
      'Fresh batch of Guntur chillies and whole cumin slow-roasted at our Kochi mill this morning. Available in 500g and 2kg packs.',
    status: 'Failed',
    failureReason:
      'Meta Graph API error #190: Facebook Page access token expired. Reconnect your account to retry.',
    reach: 0,
    likes: 0,
    comments: 0,
  },
  {
    id: 'hist_03',
    postId: 'post_103',
    publishedAt: '2026-12-03T11:30:00.000Z',
    dateKey: '2026-12-03',
    platform: 'WhatsApp',
    caption:
      'December HoReCa wholesale price list is now open. Reply CATALOG for 5kg, 10kg, and 25kg restaurant supply rates.',
    status: 'Published',
    reach: 6240,
    likes: 318,
    comments: 44,
  },
  {
    id: 'hist_04',
    postId: 'post_104',
    publishedAt: '2026-12-02T07:15:00.000Z',
    dateKey: '2026-12-02',
    platform: 'Instagram',
    caption:
      'Why whole-spice cold grinding keeps volatile cardamom oils intact twice as long as high-heat commercial mills.',
    status: 'Published',
    reach: 24150,
    likes: 1284,
    comments: 93,
  },
  {
    id: 'hist_05',
    publishedAt: '2026-12-01T14:00:00.000Z',
    dateKey: '2026-12-01',
    platform: 'Instagram',
    caption:
      'Sunday winter recipe: Kashmiri Kahwa spiced with green cardamom pods, cinnamon bark, and Pampore saffron strands.',
    status: 'Failed',
    failureReason:
      'Instagram rejected image aspect ratio (3.1:1). Crop media between 4:5 and 1.91:1 before retrying.',
    reach: 0,
    likes: 0,
    comments: 0,
  },
  {
    id: 'hist_06',
    publishedAt: '2026-11-30T10:00:00.000Z',
    dateKey: '2026-11-30',
    platform: 'Facebook',
    caption:
      'Early-bird corporate hamper pricing ends tonight at 11:59 PM IST. Free branding sleeves on orders above 50 boxes.',
    status: 'Deleted',
    reach: 3410,
    likes: 94,
    comments: 7,
  },
  {
    id: 'hist_07',
    postId: 'post_105',
    publishedAt: '2026-11-29T12:30:00.000Z',
    dateKey: '2026-11-29',
    platform: 'Instagram',
    caption:
      'Behind the roast: inspecting Alleppey turmeric fingers before sun-drying and stone milling in small 40kg batches.',
    status: 'Published',
    reach: 15890,
    likes: 812,
    comments: 51,
  },
  {
    id: 'hist_08',
    publishedAt: '2026-11-28T08:00:00.000Z',
    dateKey: '2026-11-28',
    platform: 'WhatsApp',
    caption:
      'Festive dispatch reminder: place Kerala and Karnataka bulk orders before 4 PM for next-day cold-chain delivery.',
    status: 'Published',
    reach: 5120,
    likes: 204,
    comments: 29,
  },
  {
    id: 'hist_09',
    publishedAt: '2026-11-27T13:15:00.000Z',
    dateKey: '2026-11-27',
    platform: 'Facebook',
    caption:
      'Single-estate Tellicherry black peppercorns — graded bold TGSEB berries harvested in Wayanad.',
    status: 'Published',
    reach: 11240,
    likes: 430,
    comments: 32,
  },
  {
    id: 'hist_10',
    publishedAt: '2026-11-26T06:40:00.000Z',
    dateKey: '2026-11-26',
    platform: 'WhatsApp',
    caption:
      'New stock alert: Organic Idukki green cardamom 8mm bold pods are back in stock for bakery and chai partners.',
    status: 'Failed',
    failureReason:
      'WhatsApp template rate limit reached for this business number. Safe to retry now.',
    reach: 0,
    likes: 0,
    comments: 0,
  },
  {
    id: 'hist_11',
    publishedAt: '2026-11-25T11:45:00.000Z',
    dateKey: '2026-11-25',
    platform: 'Instagram',
    caption:
      'Three everyday pantry swaps using freshly cracked Malabar coriander seeds instead of stale pre-ground powder.',
    status: 'Published',
    reach: 21340,
    likes: 1140,
    comments: 84,
  },
  {
    id: 'hist_12',
    publishedAt: '2026-11-24T09:15:00.000Z',
    dateKey: '2026-11-24',
    platform: 'Facebook',
    caption:
      'Thank you Bengaluru! Over 600 chefs and home cooks visited our Indiranagar spice tasting counter this weekend.',
    status: 'Published',
    reach: 14670,
    likes: 615,
    comments: 47,
  },
  {
    id: 'hist_13',
    publishedAt: '2026-11-22T12:00:00.000Z',
    dateKey: '2026-11-22',
    platform: 'Instagram',
    caption:
      'Draft test: Flash Diwali clearance announcement (removed after pricing update).',
    status: 'Deleted',
    reach: 1290,
    likes: 38,
    comments: 2,
  },
  {
    id: 'hist_14',
    publishedAt: '2026-11-21T07:30:00.000Z',
    dateKey: '2026-11-21',
    platform: 'WhatsApp',
    caption:
      'Weekly trade bulletin: Malabar pepper and nutmeg harvest updates from our partner farms in Idukki.',
    status: 'Published',
    reach: 4890,
    likes: 196,
    comments: 19,
  },
  {
    id: 'hist_15',
    publishedAt: '2026-11-20T13:45:00.000Z',
    dateKey: '2026-11-20',
    platform: 'Instagram',
    caption:
      'Watch how we blend 14 whole spices for our signature Kerala Garam Masala — zero fillers, zero artificial colour.',
    status: 'Published',
    reach: 29480,
    likes: 1620,
    comments: 118,
  },
  {
    id: 'hist_16',
    publishedAt: '2026-11-18T10:20:00.000Z',
    dateKey: '2026-11-18',
    platform: 'Facebook',
    caption:
      'Now shipping nationwide in 48 hours via temperature-controlled courier partners across 18,000+ Indian pin codes.',
    status: 'Published',
    reach: 9820,
    likes: 356,
    comments: 24,
  },
  {
    id: 'hist_17',
    publishedAt: '2026-11-17T08:10:00.000Z',
    dateKey: '2026-11-17',
    platform: 'Instagram',
    caption:
      'Unboxing our brass mortar and pestle gift edition crafted by artisans in Moradabad.',
    status: 'Failed',
    failureReason:
      'Temporary media upload timeout from Meta CDN while processing video reel. Click Retry to republish.',
    reach: 0,
    likes: 0,
    comments: 0,
  },
  {
    id: 'hist_18',
    publishedAt: '2026-11-15T11:00:00.000Z',
    dateKey: '2026-11-15',
    platform: 'WhatsApp',
    caption:
      'Festive gift hampers: custom ribbon colours and handwritten Hindi or English greeting cards included.',
    status: 'Published',
    reach: 5730,
    likes: 280,
    comments: 36,
  },
  {
    id: 'hist_19',
    publishedAt: '2026-11-14T12:40:00.000Z',
    dateKey: '2026-11-14',
    platform: 'Facebook',
    caption:
      'How to store whole spices through humid coastal monsoons without losing aroma or crunch.',
    status: 'Published',
    reach: 12190,
    likes: 498,
    comments: 41,
  },
  {
    id: 'hist_20',
    publishedAt: '2026-11-12T09:00:00.000Z',
    dateKey: '2026-11-12',
    platform: 'Instagram',
    caption:
      'Morning chai ritual: crushed ginger, green cardamom, Assam CTC, and a pinch of nutmeg.',
    status: 'Published',
    reach: 19760,
    likes: 1095,
    comments: 72,
  },
  {
    id: 'hist_21',
    publishedAt: '2026-11-10T13:10:00.000Z',
    dateKey: '2026-11-10',
    platform: 'Facebook',
    caption:
      'Duplicate seasonal promo post removed by account manager before campaign launch.',
    status: 'Deleted',
    reach: 640,
    likes: 14,
    comments: 1,
  },
  {
    id: 'hist_22',
    publishedAt: '2026-11-08T07:50:00.000Z',
    dateKey: '2026-11-08',
    platform: 'Instagram',
    caption:
      'Sun-dried Byadagi chillies bring deep crimson colour and mild smoky sweetness to everyday dals and curries.',
    status: 'Published',
    reach: 16450,
    likes: 874,
    comments: 59,
  },
  {
    id: 'hist_23',
    publishedAt: '2026-11-06T10:30:00.000Z',
    dateKey: '2026-11-06',
    platform: 'WhatsApp',
    caption:
      'Hotel & catering sample kit: request 6 trial pouches of our signature biryani and tandoori masalas.',
    status: 'Published',
    reach: 4320,
    likes: 175,
    comments: 28,
  },
  {
    id: 'hist_24',
    publishedAt: '2026-11-04T12:15:00.000Z',
    dateKey: '2026-11-04',
    platform: 'Facebook',
    caption:
      'Partner spotlight: Meet the third-generation spice growers in Coorg supplying our wild honey and pepper.',
    status: 'Published',
    reach: 10840,
    likes: 412,
    comments: 35,
  },
  {
    id: 'hist_25',
    publishedAt: '2026-11-02T08:45:00.000Z',
    dateKey: '2026-11-02',
    platform: 'Instagram',
    caption:
      'Limited edition Diwali brass tin bundle — only 80 numbered sets left for Mumbai and Delhi NCR delivery.',
    status: 'Published',
    reach: 26810,
    likes: 1490,
    comments: 104,
  },
  {
    id: 'hist_26',
    publishedAt: '2026-11-01T06:30:00.000Z',
    dateKey: '2026-11-01',
    platform: 'Facebook',
    caption:
      'November harvest calendar: fresh turmeric, clove buds, and star anise arrivals at our Kochi warehouse.',
    status: 'Failed',
    failureReason:
      'Facebook link preview scraper returned 503 for external URL. Retry to publish without link card.',
    reach: 0,
    likes: 0,
    comments: 0,
  },
];

/**
 * Placeholder for Spring Boot endpoint: GET /api/posts/history
 */
export async function fetchPostHistory(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<PostHistoryItem[]> {
  await delay(450);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load post history from the publishing log. Please try again.',
      500,
      'POST_HISTORY_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return [];
  }

  return [...mockPostHistoryStore];
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/posts/history/:id/retry
 */
export async function retryFailedHistoryPost(
  historyId: string
): Promise<PostHistoryItem> {
  await delay(650);

  const index = mockPostHistoryStore.findIndex((item) => item.id === historyId);
  if (index === -1) {
    throw new ApiError('Post history entry not found.', 404, 'HISTORY_NOT_FOUND');
  }

  const target = mockPostHistoryStore[index];
  if (target.status !== 'Failed') {
    throw new ApiError(
      'Only failed posts can be retried.',
      400,
      'INVALID_RETRY_STATE'
    );
  }

  const updated: PostHistoryItem = {
    ...target,
    status: 'Published',
    failureReason: undefined,
    publishedAt: new Date().toISOString(),
    dateKey: '2026-12-06',
    reach: target.platform === 'Instagram' ? 1420 : target.platform === 'Facebook' ? 980 : 640,
    likes: target.platform === 'Instagram' ? 68 : target.platform === 'Facebook' ? 42 : 27,
    comments: target.platform === 'Instagram' ? 7 : 4,
  };

  mockPostHistoryStore = [
    ...mockPostHistoryStore.slice(0, index),
    updated,
    ...mockPostHistoryStore.slice(index + 1),
  ];

  return updated;
}

export interface MonthlyReachPoint {
  dateLabel: string;
  fullDate: string;
  reach: number;
}

export interface PlatformPostBreakdown {
  platform: PostHistoryPlatform;
  posts: number;
  sharePercent: number;
  color: string;
}

export interface BestPerformingPost {
  id: string;
  postId?: string;
  platform: PostHistoryPlatform;
  publishedAt: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
  reach: number;
  likes: number;
  comments: number;
  engagementRate: number;
}

export interface MonthlyReportSummaryMetric {
  value: string;
  trendLabel: string;
  trendDirection: 'up' | 'down' | 'neutral';
}

export interface MonthlyReportData {
  monthKey: string; // YYYY-MM
  monthLabel: string; // e.g. "November 2026"
  periodNote: string; // e.g. "01 Nov 2026 – 30 Nov 2026"
  autoSummary: string;
  postsPublished: number;
  totalReach: number;
  engagementRate: number;
  followerGrowth: number;
  metrics: {
    postsPublished: MonthlyReportSummaryMetric;
    totalReach: MonthlyReportSummaryMetric;
    engagementRate: MonthlyReportSummaryMetric;
    followerGrowth: MonthlyReportSummaryMetric;
  };
  reachOverTime: MonthlyReachPoint[];
  postsByPlatform: PlatformPostBreakdown[];
  bestPerformingPost: BestPerformingPost;
}

export const AVAILABLE_REPORT_MONTHS: { key: string; label: string }[] = [
  { key: '2026-12', label: 'December 2026 (to date)' },
  { key: '2026-11', label: 'November 2026' },
  { key: '2026-10', label: 'October 2026' },
  { key: '2026-09', label: 'September 2026' },
];

const MOCK_MONTHLY_REPORTS: Record<string, MonthlyReportData> = {
  '2026-12': {
    monthKey: '2026-12',
    monthLabel: 'December 2026',
    periodNote: '01 Dec 2026 – 06 Dec 2026 (month to date)',
    autoSummary:
      'So far in December 2026, you published 4 posts and reached 48,810 people across Instagram and WhatsApp. Your engagement rate is pacing at 5.8% (+0.4 pts above November), driven by strong interest in your cold-ground cardamom story.',
    postsPublished: 4,
    totalReach: 48810,
    engagementRate: 5.8,
    followerGrowth: 118,
    metrics: {
      postsPublished: {
        value: '4',
        trendLabel: '14 more scheduled this month',
        trendDirection: 'neutral',
      },
      totalReach: {
        value: '48,810',
        trendLabel: '+14.2% vs first 6 days of Nov',
        trendDirection: 'up',
      },
      engagementRate: {
        value: '5.8%',
        trendLabel: '+0.4 pts vs Nov 2026',
        trendDirection: 'up',
      },
      followerGrowth: {
        value: '+118',
        trendLabel: '+19% faster pace than Nov',
        trendDirection: 'up',
      },
    },
    reachOverTime: [
      { dateLabel: '01 Dec', fullDate: '01 Dec 2026', reach: 4200 },
      { dateLabel: '02 Dec', fullDate: '02 Dec 2026', reach: 16400 },
      { dateLabel: '03 Dec', fullDate: '03 Dec 2026', reach: 9120 },
      { dateLabel: '04 Dec', fullDate: '04 Dec 2026', reach: 5490 },
      { dateLabel: '05 Dec', fullDate: '05 Dec 2026', reach: 13600 },
      { dateLabel: '06 Dec', fullDate: '06 Dec 2026', reach: 8240 },
    ],
    postsByPlatform: [
      { platform: 'Instagram', posts: 2, sharePercent: 50, color: '#0F766E' },
      { platform: 'Facebook', posts: 1, sharePercent: 25, color: '#1D4ED8' },
      { platform: 'WhatsApp', posts: 1, sharePercent: 25, color: '#F59E0B' },
    ],
    bestPerformingPost: {
      id: 'hist_04',
      postId: 'post_104',
      platform: 'Instagram',
      publishedAt: '2026-12-02T07:15:00.000Z',
      caption:
        'Why whole-spice cold grinding keeps volatile cardamom oils intact twice as long as high-heat commercial mills.',
      imageUrl: '/src/assets/images/post_spice_sampler_1796541055400.jpg',
      imageAlt: 'Five glass spice jars arranged on dark stone surface',
      reach: 24150,
      likes: 1284,
      comments: 93,
      engagementRate: 5.7,
    },
  },
  '2026-11': {
    monthKey: '2026-11',
    monthLabel: 'November 2026',
    periodNote: '01 Nov 2026 – 30 Nov 2026',
    autoSummary:
      'In November 2026, you published 18 posts and reached 1,92,450 people across Instagram, Facebook, and WhatsApp. Your engagement rate rose to 5.4% (+0.6 pts vs October) and you added 412 net new followers, led by your Kerala Garam Masala blending reel.',
    postsPublished: 18,
    totalReach: 192450,
    engagementRate: 5.4,
    followerGrowth: 412,
    metrics: {
      postsPublished: {
        value: '18',
        trendLabel: '+3 posts vs Oct 2026',
        trendDirection: 'up',
      },
      totalReach: {
        value: '1,92,450',
        trendLabel: '+18.4% vs Oct 2026',
        trendDirection: 'up',
      },
      engagementRate: {
        value: '5.4%',
        trendLabel: '+0.6 pts vs Oct 2026',
        trendDirection: 'up',
      },
      followerGrowth: {
        value: '+412',
        trendLabel: '+24.1% net new followers',
        trendDirection: 'up',
      },
    },
    reachOverTime: [
      { dateLabel: '02 Nov', fullDate: '02 Nov 2026', reach: 14200 },
      { dateLabel: '05 Nov', fullDate: '05 Nov 2026', reach: 11800 },
      { dateLabel: '08 Nov', fullDate: '08 Nov 2026', reach: 17450 },
      { dateLabel: '11 Nov', fullDate: '11 Nov 2026', reach: 15900 },
      { dateLabel: '14 Nov', fullDate: '14 Nov 2026', reach: 19200 },
      { dateLabel: '17 Nov', fullDate: '17 Nov 2026', reach: 16300 },
      { dateLabel: '20 Nov', fullDate: '20 Nov 2026', reach: 29480 },
      { dateLabel: '23 Nov', fullDate: '23 Nov 2026', reach: 21100 },
      { dateLabel: '26 Nov', fullDate: '26 Nov 2026', reach: 22920 },
      { dateLabel: '29 Nov', fullDate: '29 Nov 2026', reach: 24100 },
    ],
    postsByPlatform: [
      { platform: 'Instagram', posts: 9, sharePercent: 50, color: '#0F766E' },
      { platform: 'Facebook', posts: 5, sharePercent: 28, color: '#1D4ED8' },
      { platform: 'WhatsApp', posts: 4, sharePercent: 22, color: '#F59E0B' },
    ],
    bestPerformingPost: {
      id: 'hist_15',
      postId: 'post_105',
      platform: 'Instagram',
      publishedAt: '2026-11-20T13:45:00.000Z',
      caption:
        'Watch how we blend 14 whole spices for our signature Kerala Garam Masala — zero fillers, zero artificial colour.',
      imageUrl: '/src/assets/images/post_roasting_batch_1796541055615.jpg',
      imageAlt: 'Freshly roasted whole spices cooling in a hammered brass tray',
      reach: 29480,
      likes: 1620,
      comments: 118,
      engagementRate: 5.9,
    },
  },
  '2026-10': {
    monthKey: '2026-10',
    monthLabel: 'October 2026',
    periodNote: '01 Oct 2026 – 31 Oct 2026',
    autoSummary:
      'In October 2026, you published 15 posts and reached 1,62,540 people during your pre-Diwali gifting campaign. Engagement held steady at 4.8% with 332 new followers, with your festive wooden hamper showcase generating the highest saves and shares.',
    postsPublished: 15,
    totalReach: 162540,
    engagementRate: 4.8,
    followerGrowth: 332,
    metrics: {
      postsPublished: {
        value: '15',
        trendLabel: '+2 posts vs Sep 2026',
        trendDirection: 'up',
      },
      totalReach: {
        value: '1,62,540',
        trendLabel: '+12.8% vs Sep 2026',
        trendDirection: 'up',
      },
      engagementRate: {
        value: '4.8%',
        trendLabel: '+0.3 pts vs Sep 2026',
        trendDirection: 'up',
      },
      followerGrowth: {
        value: '+332',
        trendLabel: '+15.7% net new followers',
        trendDirection: 'up',
      },
    },
    reachOverTime: [
      { dateLabel: '03 Oct', fullDate: '03 Oct 2026', reach: 10400 },
      { dateLabel: '06 Oct', fullDate: '06 Oct 2026', reach: 12100 },
      { dateLabel: '09 Oct', fullDate: '09 Oct 2026', reach: 13800 },
      { dateLabel: '12 Oct', fullDate: '12 Oct 2026', reach: 15600 },
      { dateLabel: '15 Oct', fullDate: '15 Oct 2026', reach: 18400 },
      { dateLabel: '18 Oct', fullDate: '18 Oct 2026', reach: 16900 },
      { dateLabel: '21 Oct', fullDate: '21 Oct 2026', reach: 21500 },
      { dateLabel: '24 Oct', fullDate: '24 Oct 2026', reach: 23240 },
      { dateLabel: '27 Oct', fullDate: '27 Oct 2026', reach: 16100 },
      { dateLabel: '30 Oct', fullDate: '30 Oct 2026', reach: 14500 },
    ],
    postsByPlatform: [
      { platform: 'Instagram', posts: 7, sharePercent: 47, color: '#0F766E' },
      { platform: 'Facebook', posts: 5, sharePercent: 33, color: '#1D4ED8' },
      { platform: 'WhatsApp', posts: 3, sharePercent: 20, color: '#F59E0B' },
    ],
    bestPerformingPost: {
      id: 'hist_oct_top',
      postId: 'post_101',
      platform: 'Instagram',
      publishedAt: '2026-10-24T12:00:00.000Z',
      caption:
        'Early corporate Diwali hampers are packing fast — handcrafted teak boxes with Kashmiri saffron and Malabar cardamom.',
      imageUrl: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
      imageAlt: 'Wooden festive spice gift hamper tied with brass ribbon',
      reach: 25120,
      likes: 1340,
      comments: 98,
      engagementRate: 5.7,
    },
  },
  '2026-09': {
    monthKey: '2026-09',
    monthLabel: 'September 2026',
    periodNote: '01 Sep 2026 – 30 Sep 2026',
    autoSummary:
      'In September 2026, you published 13 posts and reached 1,44,100 people across your connected accounts. Your engagement rate averaged 4.5% with 287 new followers, anchored by your autumn HoReCa wholesale catalogue launch.',
    postsPublished: 13,
    totalReach: 144100,
    engagementRate: 4.5,
    followerGrowth: 287,
    metrics: {
      postsPublished: {
        value: '13',
        trendLabel: 'Steady vs Aug 2026',
        trendDirection: 'neutral',
      },
      totalReach: {
        value: '1,44,100',
        trendLabel: '+6.4% vs Aug 2026',
        trendDirection: 'up',
      },
      engagementRate: {
        value: '4.5%',
        trendLabel: '-0.1 pts vs Aug 2026',
        trendDirection: 'down',
      },
      followerGrowth: {
        value: '+287',
        trendLabel: '+9.2% net new followers',
        trendDirection: 'up',
      },
    },
    reachOverTime: [
      { dateLabel: '02 Sep', fullDate: '02 Sep 2026', reach: 9600 },
      { dateLabel: '05 Sep', fullDate: '05 Sep 2026', reach: 11200 },
      { dateLabel: '09 Sep', fullDate: '09 Sep 2026', reach: 12900 },
      { dateLabel: '12 Sep', fullDate: '12 Sep 2026', reach: 15800 },
      { dateLabel: '16 Sep', fullDate: '16 Sep 2026', reach: 14400 },
      { dateLabel: '19 Sep', fullDate: '19 Sep 2026', reach: 16900 },
      { dateLabel: '23 Sep', fullDate: '23 Sep 2026', reach: 18600 },
      { dateLabel: '26 Sep', fullDate: '26 Sep 2026', reach: 15100 },
      { dateLabel: '29 Sep', fullDate: '29 Sep 2026', reach: 14800 },
      { dateLabel: '30 Sep', fullDate: '30 Sep 2026', reach: 14800 },
    ],
    postsByPlatform: [
      { platform: 'Instagram', posts: 6, sharePercent: 46, color: '#0F766E' },
      { platform: 'Facebook', posts: 4, sharePercent: 31, color: '#1D4ED8' },
      { platform: 'WhatsApp', posts: 3, sharePercent: 23, color: '#F59E0B' },
    ],
    bestPerformingPost: {
      id: 'hist_sep_top',
      postId: 'post_103',
      platform: 'Facebook',
      publishedAt: '2026-09-23T10:30:00.000Z',
      caption:
        'Autumn HoReCa wholesale catalogue is live — direct mill pricing on 5kg and 25kg restaurant pouches across India.',
      imageUrl: '/src/assets/images/post_wholesale_catalog_1796541661668.jpg',
      imageAlt: 'Overhead flat-lay of wholesale spice brochure and kraft pouches',
      reach: 19840,
      likes: 742,
      comments: 61,
      engagementRate: 4.1,
    },
  },
};

/**
 * Placeholder for Spring Boot endpoint: GET /api/reports/monthly?month=YYYY-MM
 */
export async function fetchMonthlyReport(
  monthKey: string,
  options?: { simulateEmpty?: boolean; simulateError?: boolean }
): Promise<MonthlyReportData | null> {
  await delay(450);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to generate the monthly performance report right now. Please try again.',
      500,
      'REPORT_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return null;
  }

  return MOCK_MONTHLY_REPORTS[monthKey] ?? MOCK_MONTHLY_REPORTS['2026-11'];
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/reports/monthly/share
 */
export async function createMonthlyReportShareLink(
  monthKey: string
): Promise<{ shareUrl: string; expiresAtLabel: string }> {
  await delay(300);

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://portal.growthnest.in';
  const token = `gn_${monthKey.replace('-', '')}_8f4a2c`;

  return {
    shareUrl: `${origin}/reports/monthly?month=${encodeURIComponent(monthKey)}&share=${token}`,
    expiresAtLabel: 'Valid for 30 days',
  };
}

export type SubscriptionPlanId = 'starter' | 'professional' | 'enterprise';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: 'Starter' | 'Professional' | 'Enterprise';
  tierRank: number;
  audienceLabel: string;
  monthlyPriceInr: number;
  includedFeatures: string[];
  matrix: {
    postsPerMonth: string;
    socialChannels: string;
    aiImageCredits: string;
    mediaStorage: string;
    approvalWorkflow: string;
    monthlyReports: string;
    whatsappBroadcasts: string;
    supportSla: string;
  };
}

export interface PaymentMethodOnFile {
  brand: 'Visa' | 'Mastercard' | 'RuPay';
  maskedNumber: string;
  last4: string;
  expiryMonth: string;
  expiryYear: string;
  cardholderName: string;
}

export interface PendingPlanChange {
  targetPlanId: SubscriptionPlanId;
  targetPlanName: 'Starter' | 'Professional' | 'Enterprise';
  targetPriceInr: number;
  effectiveDate: string; // ISO date
  changeType: 'downgrade';
}

export interface SubscriptionDetails {
  currentPlanId: SubscriptionPlanId;
  nextBillingDate: string; // ISO date
  billingCycleNote: string;
  pendingPlanChange: PendingPlanChange | null;
  paymentMethod: PaymentMethodOnFile;
  plans: SubscriptionPlan[];
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tierRank: 1,
    audienceLabel: 'For early-stage businesses',
    monthlyPriceInr: 4999,
    includedFeatures: [
      'Up to 12 scheduled posts per month',
      'Facebook Page & Instagram Business connection',
      '1 GB media library storage',
      'Standard client approval workflow',
      'Monthly PDF summary report',
    ],
    matrix: {
      postsPerMonth: '12 posts / month',
      socialChannels: '2 channels (FB + IG)',
      aiImageCredits: '10 AI images / month',
      mediaStorage: '1 GB storage',
      approvalWorkflow: '1-step client approval',
      monthlyReports: 'Standard PDF summary',
      whatsappBroadcasts: 'Not included',
      supportSla: 'Email support (48 hrs)',
    },
  },
  {
    id: 'professional',
    name: 'Professional',
    tierRank: 2,
    audienceLabel: 'For scaling operations',
    monthlyPriceInr: 11999,
    includedFeatures: [
      'Up to 30 scheduled posts per month',
      'Facebook, Instagram & WhatsApp Business',
      '5 GB media library storage',
      '40 AI-generated campaign images / month',
      'Multilingual captions (EN, HI, GU, MR)',
      'Shareable monthly report links & CSV export',
    ],
    matrix: {
      postsPerMonth: '30 posts / month',
      socialChannels: '3 channels (FB + IG + WA)',
      aiImageCredits: '40 AI images / month',
      mediaStorage: '5 GB storage',
      approvalWorkflow: 'Client + manager sign-off',
      monthlyReports: 'PDF + shareable web link',
      whatsappBroadcasts: 'Included (up to 1,000/mo)',
      supportSla: 'Priority WhatsApp & email (12 hrs)',
    },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tierRank: 3,
    audienceLabel: 'For multi-brand & agency teams',
    monthlyPriceInr: 24999,
    includedFeatures: [
      'Unlimited scheduled posts & custom cadences',
      'Up to 10 brand channels across FB, IG & WA',
      '25 GB media library storage',
      '150 AI-generated campaign images / month',
      'Dedicated account strategist & custom SLA',
      'Automated retry monitoring & audit logs',
    ],
    matrix: {
      postsPerMonth: 'Unlimited posts',
      socialChannels: 'Up to 10 brand channels',
      aiImageCredits: '150 AI images / month',
      mediaStorage: '25 GB storage',
      approvalWorkflow: 'Multi-stage role permissions',
      monthlyReports: 'White-label PDF + scheduled send',
      whatsappBroadcasts: 'Included (up to 10,000/mo)',
      supportSla: 'Dedicated account lead (4 hrs)',
    },
  },
];

let mockSubscriptionState: {
  currentPlanId: SubscriptionPlanId;
  nextBillingDate: string;
  billingCycleNote: string;
  pendingPlanChange: PendingPlanChange | null;
  paymentMethod: PaymentMethodOnFile;
} = {
  currentPlanId: 'professional',
  nextBillingDate: '2027-01-01T00:00:00.000Z',
  billingCycleNote: 'Billed monthly on the 1st · GST tax invoice emailed automatically',
  pendingPlanChange: null,
  paymentMethod: {
    brand: 'Visa',
    maskedNumber: '•••• •••• •••• 4289',
    last4: '4289',
    expiryMonth: '09',
    expiryYear: '2029',
    cardholderName: 'Ananya Menon',
  },
};

/**
 * Placeholder for Spring Boot endpoint: GET /api/billing/subscription
 */
export async function fetchSubscription(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<SubscriptionDetails | null> {
  await delay(450);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load your subscription and billing details right now. Please try again.',
      500,
      'SUBSCRIPTION_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return null;
  }

  return {
    ...mockSubscriptionState,
    plans: SUBSCRIPTION_PLANS,
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/billing/subscription/change
 */
export async function changeSubscriptionPlan(
  targetPlanId: SubscriptionPlanId
): Promise<{
  subscription: SubscriptionDetails;
  message: string;
}> {
  await delay(600);

  const currentPlan = SUBSCRIPTION_PLANS.find(
    (p) => p.id === mockSubscriptionState.currentPlanId
  );
  const targetPlan = SUBSCRIPTION_PLANS.find((p) => p.id === targetPlanId);

  if (!currentPlan || !targetPlan) {
    throw new ApiError('Selected plan was not found.', 404, 'PLAN_NOT_FOUND');
  }

  if (currentPlan.id === targetPlan.id) {
    throw new ApiError(
      'You are already subscribed to this plan.',
      400,
      'SAME_PLAN_SELECTED'
    );
  }

  const isUpgrade = targetPlan.tierRank > currentPlan.tierRank;

  if (isUpgrade) {
    mockSubscriptionState = {
      ...mockSubscriptionState,
      currentPlanId: targetPlan.id,
      pendingPlanChange: null,
    };

    return {
      subscription: {
        ...mockSubscriptionState,
        plans: SUBSCRIPTION_PLANS,
      },
      message: `Upgraded to ${targetPlan.name}. Your new limits are active immediately.`,
    };
  }

  mockSubscriptionState = {
    ...mockSubscriptionState,
    pendingPlanChange: {
      targetPlanId: targetPlan.id,
      targetPlanName: targetPlan.name,
      targetPriceInr: targetPlan.monthlyPriceInr,
      effectiveDate: mockSubscriptionState.nextBillingDate,
      changeType: 'downgrade',
    },
  };

  return {
    subscription: {
      ...mockSubscriptionState,
      plans: SUBSCRIPTION_PLANS,
    },
    message: `Downgrade to ${targetPlan.name} scheduled for your next billing date.`,
  };
}

/**
 * Placeholder for Spring Boot endpoint: DELETE /api/billing/subscription/pending-change
 */
export async function cancelScheduledPlanChange(): Promise<SubscriptionDetails> {
  await delay(350);

  mockSubscriptionState = {
    ...mockSubscriptionState,
    pendingPlanChange: null,
  };

  return {
    ...mockSubscriptionState,
    plans: SUBSCRIPTION_PLANS,
  };
}

export interface UpdatePaymentMethodInput {
  cardholderName: string;
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
}

/**
 * Placeholder for Spring Boot endpoint: PUT /api/billing/payment-method
 */
export async function updatePaymentMethod(
  input: UpdatePaymentMethodInput
): Promise<SubscriptionDetails> {
  await delay(550);

  const digits = input.cardNumber.replace(/\D/g, '');
  if (digits.length < 12 || digits.length > 19) {
    throw new ApiError(
      'Please enter a valid card number.',
      400,
      'INVALID_CARD_NUMBER'
    );
  }

  const last4 = digits.slice(-4);
  const brand: PaymentMethodOnFile['brand'] = digits.startsWith('5')
    ? 'Mastercard'
    : digits.startsWith('6')
      ? 'RuPay'
      : 'Visa';

  const normalizedYear =
    input.expiryYear.length === 2
      ? `20${input.expiryYear}`
      : input.expiryYear;

  mockSubscriptionState = {
    ...mockSubscriptionState,
    paymentMethod: {
      brand,
      maskedNumber: `•••• •••• •••• ${last4}`,
      last4,
      expiryMonth: input.expiryMonth.padStart(2, '0'),
      expiryYear: normalizedYear,
      cardholderName: input.cardholderName.trim(),
    },
  };

  return {
    ...mockSubscriptionState,
    plans: SUBSCRIPTION_PLANS,
  };
}

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  issuedAt: string; // ISO string
  dateKey: string; // YYYY-MM-DD in Asia/Kolkata
  dueDate: string; // ISO string
  description: string;
  subtotalInr: number;
  gstAmountInr: number; // 18% GST
  totalAmountInr: number;
  status: InvoiceStatus;
  paidAt?: string;
}

export interface InvoicesResponse {
  invoices: InvoiceItem[];
  paymentMethodSummary: string;
}

function makeInvoice(
  id: string,
  invoiceNumber: string,
  issuedAt: string,
  dateKey: string,
  dueDate: string,
  description: string,
  subtotalInr: number,
  status: InvoiceStatus,
  paidAt?: string
): InvoiceItem {
  const gstAmountInr = Math.round(subtotalInr * 0.18);
  return {
    id,
    invoiceNumber,
    issuedAt,
    dateKey,
    dueDate,
    description,
    subtotalInr,
    gstAmountInr,
    totalAmountInr: subtotalInr + gstAmountInr,
    status,
    paidAt,
  };
}

let mockInvoicesStore: InvoiceItem[] = [
  makeInvoice(
    'inv_08',
    'INV-2026-1201',
    '2026-12-01T04:30:00.000Z',
    '2026-12-01',
    '2026-12-10T00:00:00.000Z',
    'Professional Plan — December 2026 Monthly Retainer',
    11999,
    'Pending'
  ),
  makeInvoice(
    'inv_07',
    'INV-2026-1115',
    '2026-11-15T06:00:00.000Z',
    '2026-11-15',
    '2026-11-25T00:00:00.000Z',
    'Festive Reel Production & WhatsApp Broadcast Add-on',
    3500,
    'Overdue'
  ),
  makeInvoice(
    'inv_06',
    'INV-2026-1101',
    '2026-11-01T04:30:00.000Z',
    '2026-11-01',
    '2026-11-08T00:00:00.000Z',
    'Professional Plan — November 2026 Monthly Retainer',
    11999,
    'Paid',
    '2026-11-02T05:14:00.000Z'
  ),
  makeInvoice(
    'inv_05',
    'INV-2026-1001',
    '2026-10-01T04:30:00.000Z',
    '2026-10-01',
    '2026-10-08T00:00:00.000Z',
    'Professional Plan — October 2026 Monthly Retainer',
    11999,
    'Paid',
    '2026-10-02T06:02:00.000Z'
  ),
  makeInvoice(
    'inv_04',
    'INV-2026-0901',
    '2026-09-01T04:30:00.000Z',
    '2026-09-01',
    '2026-09-08T00:00:00.000Z',
    'Professional Plan — September 2026 Monthly Retainer',
    11999,
    'Paid',
    '2026-09-01T11:20:00.000Z'
  ),
  makeInvoice(
    'inv_03',
    'INV-2026-0818',
    '2026-08-18T07:00:00.000Z',
    '2026-08-18',
    '2026-08-25T00:00:00.000Z',
    'Onam Campaign Creative Shoot & Multilingual Copywriting',
    6500,
    'Paid',
    '2026-08-21T09:10:00.000Z'
  ),
  makeInvoice(
    'inv_02',
    'INV-2026-0801',
    '2026-08-01T04:30:00.000Z',
    '2026-08-01',
    '2026-08-08T00:00:00.000Z',
    'Starter Plan — August 2026 Monthly Retainer',
    4999,
    'Paid',
    '2026-08-02T05:00:00.000Z'
  ),
  makeInvoice(
    'inv_01',
    'INV-2026-0701',
    '2026-07-01T04:30:00.000Z',
    '2026-07-01',
    '2026-07-08T00:00:00.000Z',
    'Starter Plan — July 2026 Monthly Retainer',
    4999,
    'Paid',
    '2026-07-02T04:48:00.000Z'
  ),
];

/**
 * Placeholder for Spring Boot endpoint: GET /api/billing/invoices
 */
export async function fetchInvoices(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<InvoicesResponse> {
  await delay(450);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load your GST invoices right now. Please try again.',
      500,
      'INVOICES_LOAD_FAILED'
    );
  }

  const paymentMethodSummary = `${mockSubscriptionState.paymentMethod.brand} ${mockSubscriptionState.paymentMethod.maskedNumber}`;

  if (options?.simulateEmpty) {
    return {
      invoices: [],
      paymentMethodSummary,
    };
  }

  return {
    invoices: [...mockInvoicesStore],
    paymentMethodSummary,
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/billing/invoices/:id/pay
 */
export async function payInvoice(invoiceId: string): Promise<InvoiceItem> {
  await delay(650);

  const index = mockInvoicesStore.findIndex((inv) => inv.id === invoiceId);
  if (index === -1) {
    throw new ApiError('Invoice not found.', 404, 'INVOICE_NOT_FOUND');
  }

  const target = mockInvoicesStore[index];
  if (target.status === 'Paid') {
    throw new ApiError('This invoice is already paid.', 400, 'ALREADY_PAID');
  }

  const updated: InvoiceItem = {
    ...target,
    status: 'Paid',
    paidAt: new Date().toISOString(),
  };

  mockInvoicesStore = [
    ...mockInvoicesStore.slice(0, index),
    updated,
    ...mockInvoicesStore.slice(index + 1),
  ];

  return updated;
}

export interface UserSettingsProfile {
  fullName: string;
  email: string;
  mobile: string; // 10-digit Indian mobile number
  avatarUrl: string | null;
}

export interface ActiveSessionItem {
  id: string;
  deviceLabel: string;
  browser: string;
  location: string;
  ipAddress: string;
  lastActiveAt: string; // ISO string
  isCurrent: boolean;
}

export interface NotificationPreferences {
  emailOnPostApproval: boolean;
  emailOnFailedPosts: boolean;
  emailWeeklySummary: boolean;
}

export interface AccountSettingsData {
  profile: UserSettingsProfile;
  twoFactorEnabled: boolean;
  activeSessions: ActiveSessionItem[];
  notifications: NotificationPreferences;
}

let mockAccountSettingsStore: AccountSettingsData = {
  profile: {
    fullName: 'Ananya Menon',
    email: 'ananya@spicecraft.in',
    mobile: '9847012345',
    avatarUrl: null,
  },
  twoFactorEnabled: false,
  activeSessions: [
    {
      id: 'sess_current',
      deviceLabel: 'MacBook Pro · macOS',
      browser: 'Chrome 131',
      location: 'Kochi, Kerala',
      ipAddress: '103.42.198.14',
      lastActiveAt: '2026-12-06T08:40:00.000Z',
      isCurrent: true,
    },
    {
      id: 'sess_mobile',
      deviceLabel: 'iPhone 15 · iOS 18',
      browser: 'Safari Mobile',
      location: 'Kochi, Kerala',
      ipAddress: '49.37.211.89',
      lastActiveAt: '2026-12-05T14:22:00.000Z',
      isCurrent: false,
    },
    {
      id: 'sess_office',
      deviceLabel: 'Studio Workstation · Windows 11',
      browser: 'Microsoft Edge',
      location: 'Bengaluru, Karnataka',
      ipAddress: '122.172.84.210',
      lastActiveAt: '2026-12-03T06:15:00.000Z',
      isCurrent: false,
    },
  ],
  notifications: {
    emailOnPostApproval: true,
    emailOnFailedPosts: true,
    emailWeeklySummary: true,
  },
};

/**
 * Placeholder for Spring Boot endpoint: GET /api/settings/account
 */
export async function fetchAccountSettings(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<AccountSettingsData | null> {
  await delay(400);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load your account settings right now. Please try again.',
      500,
      'SETTINGS_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return null;
  }

  return {
    profile: { ...mockAccountSettingsStore.profile },
    twoFactorEnabled: mockAccountSettingsStore.twoFactorEnabled,
    activeSessions: [...mockAccountSettingsStore.activeSessions],
    notifications: { ...mockAccountSettingsStore.notifications },
  };
}

/**
 * Placeholder for Spring Boot endpoint: PUT /api/settings/profile
 */
export async function saveAccountProfile(
  profile: UserSettingsProfile
): Promise<UserSettingsProfile> {
  await delay(450);

  mockAccountSettingsStore = {
    ...mockAccountSettingsStore,
    profile: { ...profile },
  };

  return { ...mockAccountSettingsStore.profile };
}

/**
 * Placeholder for Spring Boot endpoint: PUT /api/settings/security/password
 */
export async function updateAccountPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ updatedAt: string }> {
  await delay(550);

  if (input.currentPassword.length < 4) {
    throw new ApiError(
      'Current password is incorrect.',
      400,
      'INVALID_CURRENT_PASSWORD'
    );
  }

  return {
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Placeholder for Spring Boot endpoint: PUT /api/settings/security/2fa
 */
export async function updateTwoFactorAuth(
  enabled: boolean
): Promise<{ twoFactorEnabled: boolean }> {
  await delay(350);

  mockAccountSettingsStore = {
    ...mockAccountSettingsStore,
    twoFactorEnabled: enabled,
  };

  return { twoFactorEnabled: mockAccountSettingsStore.twoFactorEnabled };
}

/**
 * Placeholder for Spring Boot endpoint: DELETE /api/settings/security/sessions/:id
 */
export async function revokeActiveSession(
  sessionId: string
): Promise<ActiveSessionItem[]> {
  await delay(400);

  mockAccountSettingsStore = {
    ...mockAccountSettingsStore,
    activeSessions: mockAccountSettingsStore.activeSessions.filter(
      (s) => s.id !== sessionId
    ),
  };

  return [...mockAccountSettingsStore.activeSessions];
}

/**
 * Placeholder for Spring Boot endpoint: PUT /api/settings/notifications
 */
export async function saveNotificationPreferences(
  notifications: NotificationPreferences
): Promise<NotificationPreferences> {
  await delay(400);

  mockAccountSettingsStore = {
    ...mockAccountSettingsStore,
    notifications: { ...notifications },
  };

  return { ...mockAccountSettingsStore.notifications };
}

export type AdminClientPackage = 'Starter' | 'Professional' | 'Enterprise';
export type AdminClientStatus = 'Active' | 'Trial' | 'Paused' | 'Churned';

export interface AdminClientItem {
  id: string;
  businessName: string;
  city: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  contactMobile: string;
  packageTier: AdminClientPackage;
  monthlyPriceInr: number;
  status: AdminClientStatus;
  nextRenewalDate: string | null; // ISO string
  outstandingInr: number;
  connectedAccounts: {
    facebook: boolean;
    instagram: boolean;
    whatsapp: boolean;
  };
  postsThisMonth: number;
  joinedAt: string; // ISO string
}

const PACKAGE_PRICING_INR: Record<AdminClientPackage, number> = {
  Starter: 4999,
  Professional: 11999,
  Enterprise: 24999,
};

let mockAdminClientsStore: AdminClientItem[] = [
  {
    id: 'cli_01',
    businessName: 'SpiceCraft Foods Pvt. Ltd.',
    city: 'Kochi, Kerala',
    industry: 'Food & Spices',
    contactName: 'Ananya Menon',
    contactEmail: 'ananya@spicecraft.in',
    contactMobile: '+91 98470 12345',
    packageTier: 'Professional',
    monthlyPriceInr: 11999,
    status: 'Active',
    nextRenewalDate: '2027-01-01T00:00:00.000Z',
    outstandingInr: 18289,
    connectedAccounts: { facebook: true, instagram: true, whatsapp: true },
    postsThisMonth: 18,
    joinedAt: '2026-07-01T00:00:00.000Z',
  },
  {
    id: 'cli_02',
    businessName: 'Kaveri Heritage Jewellers',
    city: 'Bengaluru, Karnataka',
    industry: 'Jewellery & Retail',
    contactName: 'Raghavendra Rao',
    contactEmail: 'raghav@kaverijewels.in',
    contactMobile: '+91 98801 44210',
    packageTier: 'Enterprise',
    monthlyPriceInr: 24999,
    status: 'Active',
    nextRenewalDate: '2026-12-18T00:00:00.000Z',
    outstandingInr: 0,
    connectedAccounts: { facebook: true, instagram: true, whatsapp: true },
    postsThisMonth: 34,
    joinedAt: '2026-03-18T00:00:00.000Z',
  },
  {
    id: 'cli_03',
    businessName: 'FabVastra Handlooms',
    city: 'Ahmedabad, Gujarat',
    industry: 'Apparel & Textiles',
    contactName: 'Meera Patel',
    contactEmail: 'meera@fabvastra.com',
    contactMobile: '+91 98250 77412',
    packageTier: 'Professional',
    monthlyPriceInr: 11999,
    status: 'Active',
    nextRenewalDate: '2026-12-22T00:00:00.000Z',
    outstandingInr: 0,
    connectedAccounts: { facebook: true, instagram: true, whatsapp: false },
    postsThisMonth: 21,
    joinedAt: '2026-05-22T00:00:00.000Z',
  },
  {
    id: 'cli_04',
    businessName: 'Arogya Ayurveda Wellness',
    city: 'Pune, Maharashtra',
    industry: 'Healthcare & Wellness',
    contactName: 'Dr. Siddharth Kulkarni',
    contactEmail: 'siddharth@arogyaayurveda.in',
    contactMobile: '+91 97654 31890',
    packageTier: 'Starter',
    monthlyPriceInr: 4999,
    status: 'Trial',
    nextRenewalDate: '2026-12-15T00:00:00.000Z',
    outstandingInr: 0,
    connectedAccounts: { facebook: true, instagram: true, whatsapp: false },
    postsThisMonth: 6,
    joinedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'cli_05',
    businessName: 'Deccan Roasters & Café',
    city: 'Hyderabad, Telangana',
    industry: 'Hospitality & F&B',
    contactName: 'Zoya Khan',
    contactEmail: 'zoya@deccanroasters.in',
    contactMobile: '+91 99490 55201',
    packageTier: 'Professional',
    monthlyPriceInr: 11999,
    status: 'Active',
    nextRenewalDate: '2026-12-28T00:00:00.000Z',
    outstandingInr: 14159,
    connectedAccounts: { facebook: false, instagram: true, whatsapp: true },
    postsThisMonth: 16,
    joinedAt: '2026-06-28T00:00:00.000Z',
  },
  {
    id: 'cli_06',
    businessName: 'Malabar Timber & Interiors',
    city: 'Kozhikode, Kerala',
    industry: 'Home & Architecture',
    contactName: 'Nikhil Varma',
    contactEmail: 'nikhil@malabarinteriors.in',
    contactMobile: '+91 94470 88213',
    packageTier: 'Enterprise',
    monthlyPriceInr: 24999,
    status: 'Active',
    nextRenewalDate: '2027-01-05T00:00:00.000Z',
    outstandingInr: 0,
    connectedAccounts: { facebook: true, instagram: true, whatsapp: true },
    postsThisMonth: 28,
    joinedAt: '2026-04-05T00:00:00.000Z',
  },
  {
    id: 'cli_07',
    businessName: 'Nizam Heritage Sweets',
    city: 'Jaipur, Rajasthan',
    industry: 'Food & Confectionery',
    contactName: 'Vikram Rathore',
    contactEmail: 'vikram@nizamsweets.in',
    contactMobile: '+91 98290 61124',
    packageTier: 'Starter',
    monthlyPriceInr: 4999,
    status: 'Paused',
    nextRenewalDate: '2027-01-12T00:00:00.000Z',
    outstandingInr: 5899,
    connectedAccounts: { facebook: true, instagram: false, whatsapp: false },
    postsThisMonth: 0,
    joinedAt: '2026-02-12T00:00:00.000Z',
  },
  {
    id: 'cli_08',
    businessName: 'GreenLeaf Organic Mart',
    city: 'Chennai, Tamil Nadu',
    industry: 'Grocery & D2C',
    contactName: 'Priya Subramanian',
    contactEmail: 'priya@greenleaforganics.in',
    contactMobile: '+91 98400 72341',
    packageTier: 'Professional',
    monthlyPriceInr: 11999,
    status: 'Trial',
    nextRenewalDate: '2026-12-19T00:00:00.000Z',
    outstandingInr: 0,
    connectedAccounts: { facebook: true, instagram: true, whatsapp: true },
    postsThisMonth: 8,
    joinedAt: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'cli_09',
    businessName: 'Udaipur Craft Studio',
    city: 'Udaipur, Rajasthan',
    industry: 'Artisanal Décor',
    contactName: 'Kavita Sisodia',
    contactEmail: 'kavita@udaipurcraft.com',
    contactMobile: '+91 99280 30119',
    packageTier: 'Starter',
    monthlyPriceInr: 4999,
    status: 'Active',
    nextRenewalDate: '2026-12-26T00:00:00.000Z',
    outstandingInr: 0,
    connectedAccounts: { facebook: true, instagram: true, whatsapp: false },
    postsThisMonth: 11,
    joinedAt: '2026-08-26T00:00:00.000Z',
  },
  {
    id: 'cli_10',
    businessName: 'Sahyadri Dairy Co-op',
    city: 'Nashik, Maharashtra',
    industry: 'FMCG & Dairy',
    contactName: 'Amol Deshmukh',
    contactEmail: 'amol@sahyadridairy.in',
    contactMobile: '+91 98220 91455',
    packageTier: 'Starter',
    monthlyPriceInr: 4999,
    status: 'Churned',
    nextRenewalDate: null,
    outstandingInr: 0,
    connectedAccounts: { facebook: true, instagram: false, whatsapp: false },
    postsThisMonth: 0,
    joinedAt: '2026-01-15T00:00:00.000Z',
  },
];

/**
 * Placeholder for Spring Boot endpoint: GET /api/admin/clients
 */
export async function fetchAdminClients(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<AdminClientItem[]> {
  await delay(450);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load client directory right now. Please try again.',
      500,
      'ADMIN_CLIENTS_LOAD_FAILED'
    );
  }

  if (options?.simulateEmpty) {
    return [];
  }

  return [...mockAdminClientsStore];
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/admin/clients/:id
 */
export async function fetchAdminClientById(
  clientId: string
): Promise<AdminClientItem> {
  await delay(300);

  const client = mockAdminClientsStore.find((c) => c.id === clientId);
  if (!client) {
    throw new ApiError('Client business not found.', 404, 'CLIENT_NOT_FOUND');
  }

  return { ...client };
}

export interface CreateAdminClientInput {
  businessName: string;
  city: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  contactMobile: string;
  packageTier: AdminClientPackage;
  status: 'Active' | 'Trial';
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/admin/clients
 */
export async function createAdminClient(
  input: CreateAdminClientInput
): Promise<AdminClientItem> {
  await delay(550);

  const digits = input.contactMobile.replace(/\D/g, '');
  const formattedMobile =
    digits.length === 10
      ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
      : input.contactMobile.trim();

  const created: AdminClientItem = {
    id: `cli_${Date.now()}`,
    businessName: input.businessName.trim(),
    city: input.city.trim(),
    industry: input.industry.trim() || 'Retail & D2C',
    contactName: input.contactName.trim(),
    contactEmail: input.contactEmail.trim(),
    contactMobile: formattedMobile,
    packageTier: input.packageTier,
    monthlyPriceInr: PACKAGE_PRICING_INR[input.packageTier],
    status: input.status,
    nextRenewalDate:
      input.status === 'Trial'
        ? '2026-12-20T00:00:00.000Z'
        : '2027-01-06T00:00:00.000Z',
    outstandingInr: 0,
    connectedAccounts: {
      facebook: false,
      instagram: false,
      whatsapp: false,
    },
    postsThisMonth: 0,
    joinedAt: new Date().toISOString(),
  };

  mockAdminClientsStore = [created, ...mockAdminClientsStore];
  return created;
}

/**
 * Placeholder for Spring Boot endpoint: PATCH /api/admin/clients/:id/status
 */
export async function updateAdminClientStatus(
  clientId: string,
  status: AdminClientStatus
): Promise<AdminClientItem> {
  await delay(400);

  const index = mockAdminClientsStore.findIndex((c) => c.id === clientId);
  if (index === -1) {
    throw new ApiError('Client business not found.', 404, 'CLIENT_NOT_FOUND');
  }

  const target = mockAdminClientsStore[index];
  const updated: AdminClientItem = {
    ...target,
    status,
    nextRenewalDate:
      status === 'Churned'
        ? null
        : target.nextRenewalDate ?? '2027-01-06T00:00:00.000Z',
  };

  mockAdminClientsStore = [
    ...mockAdminClientsStore.slice(0, index),
    updated,
    ...mockAdminClientsStore.slice(index + 1),
  ];

  return updated;
}

export interface AdminClientContact {
  id: string;
  name: string;
  role: string;
  email: string;
  mobile: string;
  isPrimary: boolean;
}

export interface AdminClientChannelDetail {
  platform: 'Facebook' | 'Instagram' | 'WhatsApp';
  connected: boolean;
  handle: string;
  tokenExpiresAt: string | null; // ISO string
  daysUntilExpiry: number | null;
  isMetaToken: boolean;
}

export interface AdminClientNoteItem {
  id: string;
  author: string;
  authorRole: string;
  createdAt: string; // ISO string
  body: string;
}

export interface AdminClientTicketItem {
  id: string;
  ticketNumber: string;
  subject: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In progress' | 'Resolved';
  updatedAt: string;
  assignedTo: string;
}

export interface AdminClientDetailData {
  client: AdminClientItem;
  keyContacts: AdminClientContact[];
  channels: AdminClientChannelDetail[];
  contentStats: {
    postsThisMonth: number;
    monthlyTarget: number;
    approvalRatePercent: number;
    avgApprovalHours: number;
    scheduledNext7Days: number;
    recentPosts: {
      id: string;
      postId?: string;
      caption: string;
      platform: string;
      status: string;
      date: string;
    }[];
  };
  billing: {
    invoices: InvoiceItem[];
    payments: {
      id: string;
      paidAt: string;
      invoiceNumber: string;
      amountInr: number;
      method: string;
    }[];
  };
  notes: AdminClientNoteItem[];
  tickets: AdminClientTicketItem[];
}

const REFERENCE_TODAY_MS = new Date('2026-12-06T00:00:00.000Z').getTime();

function computeDaysUntil(isoDate: string | null): number | null {
  if (!isoDate) return null;
  const diffMs = new Date(isoDate).getTime() - REFERENCE_TODAY_MS;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

const mockClientNotesStore: Record<string, AdminClientNoteItem[]> = {
  cli_01: [
    {
      id: 'note_01',
      author: 'Priya Sharma',
      authorRole: 'Account Strategist',
      createdAt: '2026-12-05T07:20:00.000Z',
      body: 'Client confirmed December festive hamper shoot assets are approved for Instagram and Facebook carousels.',
    },
    {
      id: 'note_02',
      author: 'Arjun Nair',
      authorRole: 'Operations Lead',
      createdAt: '2026-12-02T11:10:00.000Z',
      body: 'Meta Page user access token expires on 10 Dec 2026 — reminded Ananya to re-authenticate before Friday.',
    },
  ],
};

const mockClientTicketsStore: Record<string, AdminClientTicketItem[]> = {
  cli_01: [
    {
      id: 'tkt_01',
      ticketNumber: 'TKT-2048',
      subject: 'Meta Page token refresh prompt on Facebook connector',
      priority: 'High',
      status: 'In progress',
      updatedAt: '2026-12-05T09:15:00.000Z',
      assignedTo: 'Arjun Nair',
    },
    {
      id: 'tkt_02',
      ticketNumber: 'TKT-2031',
      subject: 'Add Malayalam holiday caption option for Onam replay campaign',
      priority: 'Low',
      status: 'Resolved',
      updatedAt: '2026-11-28T06:45:00.000Z',
      assignedTo: 'Priya Sharma',
    },
  ],
};

function buildDefaultNotes(client: AdminClientItem): AdminClientNoteItem[] {
  return [
    {
      id: `note_init_${client.id}`,
      author: 'Priya Sharma',
      authorRole: 'Account Strategist',
      createdAt: '2026-12-01T08:00:00.000Z',
      body: `Monthly check-in completed with ${client.contactName}. Content calendar synced for ${client.packageTier} deliverables.`,
    },
  ];
}

function buildDefaultTickets(client: AdminClientItem): AdminClientTicketItem[] {
  return [
    {
      id: `tkt_init_${client.id}`,
      ticketNumber: `TKT-${2060 + (client.id.charCodeAt(client.id.length - 1) % 30)}`,
      subject: `Verify Q4 posting time slots for ${client.businessName}`,
      priority: 'Medium',
      status: 'Open',
      updatedAt: '2026-12-04T10:30:00.000Z',
      assignedTo: 'Priya Sharma',
    },
  ];
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/admin/clients/:id/detail
 */
export async function fetchAdminClientDetail(
  clientId: string,
  options?: { simulateError?: boolean }
): Promise<AdminClientDetailData> {
  await delay(400);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to load client workspace details right now. Please try again.',
      500,
      'CLIENT_DETAIL_LOAD_FAILED'
    );
  }

  const client = mockAdminClientsStore.find((c) => c.id === clientId);
  if (!client) {
    throw new ApiError('Client business not found.', 404, 'CLIENT_NOT_FOUND');
  }

  if (!mockClientNotesStore[client.id]) {
    mockClientNotesStore[client.id] = buildDefaultNotes(client);
  }
  if (!mockClientTicketsStore[client.id]) {
    mockClientTicketsStore[client.id] = buildDefaultTickets(client);
  }

  const slug = client.businessName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 14);

  // Give cli_01, cli_03, and cli_05 a Meta token expiring within 7 days so warning badge is testable
  const fbExpiry = !client.connectedAccounts.facebook
    ? null
    : client.id === 'cli_01'
      ? '2026-12-10T00:00:00.000Z'
      : client.id === 'cli_05'
        ? '2026-12-11T00:00:00.000Z'
        : '2027-01-24T00:00:00.000Z';

  const igExpiry = !client.connectedAccounts.instagram
    ? null
    : client.id === 'cli_03'
      ? '2026-12-09T00:00:00.000Z'
      : '2027-01-28T00:00:00.000Z';

  const waExpiry = !client.connectedAccounts.whatsapp
    ? null
    : '2027-06-30T00:00:00.000Z';

  const channels: AdminClientChannelDetail[] = [
    {
      platform: 'Facebook',
      connected: client.connectedAccounts.facebook,
      handle: client.connectedAccounts.facebook
        ? `${client.businessName} Page`
        : 'Not connected',
      tokenExpiresAt: fbExpiry,
      daysUntilExpiry: computeDaysUntil(fbExpiry),
      isMetaToken: true,
    },
    {
      platform: 'Instagram',
      connected: client.connectedAccounts.instagram,
      handle: client.connectedAccounts.instagram
        ? `@${slug}.in`
        : 'Not connected',
      tokenExpiresAt: igExpiry,
      daysUntilExpiry: computeDaysUntil(igExpiry),
      isMetaToken: true,
    },
    {
      platform: 'WhatsApp',
      connected: client.connectedAccounts.whatsapp,
      handle: client.connectedAccounts.whatsapp
        ? client.contactMobile
        : 'Not connected',
      tokenExpiresAt: waExpiry,
      daysUntilExpiry: computeDaysUntil(waExpiry),
      isMetaToken: false,
    },
  ];

  const monthlyTarget =
    client.packageTier === 'Enterprise'
      ? 40
      : client.packageTier === 'Professional'
        ? 30
        : 12;

  const clientInvoices: InvoiceItem[] =
    client.id === 'cli_01'
      ? [...mockInvoicesStore]
      : [
          makeInvoice(
            `inv_${client.id}_dec`,
            `INV-2026-12${client.id.slice(-2)}`,
            '2026-12-01T04:30:00.000Z',
            '2026-12-01',
            '2026-12-10T00:00:00.000Z',
            `${client.packageTier} Plan — December 2026 Monthly Retainer`,
            client.monthlyPriceInr,
            client.outstandingInr > 0 ? 'Overdue' : 'Paid',
            client.outstandingInr > 0 ? undefined : '2026-12-02T05:15:00.000Z'
          ),
          makeInvoice(
            `inv_${client.id}_nov`,
            `INV-2026-11${client.id.slice(-2)}`,
            '2026-11-01T04:30:00.000Z',
            '2026-11-01',
            '2026-11-08T00:00:00.000Z',
            `${client.packageTier} Plan — November 2026 Monthly Retainer`,
            client.monthlyPriceInr,
            'Paid',
            '2026-11-02T06:00:00.000Z'
          ),
        ];

  const payments = clientInvoices
    .filter((inv) => inv.status === 'Paid')
    .map((inv) => ({
      id: `pay_${inv.id}`,
      paidAt: inv.paidAt ?? inv.issuedAt,
      invoiceNumber: inv.invoiceNumber,
      amountInr: inv.totalAmountInr,
      method: 'Visa •••• 4289',
    }));

  return {
    client: { ...client },
    keyContacts: [
      {
        id: `cnt_1_${client.id}`,
        name: client.contactName,
        role: 'Primary Decision Maker',
        email: client.contactEmail,
        mobile: client.contactMobile,
        isPrimary: true,
      },
      {
        id: `cnt_2_${client.id}`,
        name: 'Karthik Subramanian',
        role: 'Brand Coordinator',
        email: `marketing@${slug}.in`,
        mobile: '+91 98451 66702',
        isPrimary: false,
      },
    ],
    channels,
    contentStats: {
      postsThisMonth: client.postsThisMonth,
      monthlyTarget,
      approvalRatePercent: client.status === 'Churned' ? 0 : 94,
      avgApprovalHours: 3.8,
      scheduledNext7Days: client.status === 'Active' ? 6 : 2,
      recentPosts: [
        {
          id: 'cp_1',
          postId: 'post_101',
          caption: `${client.businessName} — December spotlight reel & seasonal showcase.`,
          platform: 'Instagram',
          status: 'Published',
          date: '2026-12-05T13:00:00.000Z',
        },
        {
          id: 'cp_2',
          postId: 'post_102',
          caption: `Customer highlight and product craft story for ${client.city}.`,
          platform: 'Facebook',
          status: 'Needs approval',
          date: '2026-12-08T09:30:00.000Z',
        },
        {
          id: 'cp_3',
          postId: 'post_103',
          caption: 'Mid-month festive catalogue announcement for wholesale & repeat buyers.',
          platform: 'WhatsApp',
          status: 'Scheduled',
          date: '2026-12-10T11:00:00.000Z',
        },
      ],
    },
    billing: {
      invoices: clientInvoices,
      payments,
    },
    notes: [...mockClientNotesStore[client.id]],
    tickets: [...mockClientTicketsStore[client.id]],
  };
}

/**
 * Placeholder for Spring Boot endpoint: PATCH /api/admin/clients/:id/package
 */
export async function changeAdminClientPackage(
  clientId: string,
  packageTier: AdminClientPackage
): Promise<AdminClientItem> {
  await delay(450);

  const index = mockAdminClientsStore.findIndex((c) => c.id === clientId);
  if (index === -1) {
    throw new ApiError('Client business not found.', 404, 'CLIENT_NOT_FOUND');
  }

  const updated: AdminClientItem = {
    ...mockAdminClientsStore[index],
    packageTier,
    monthlyPriceInr: PACKAGE_PRICING_INR[packageTier],
  };

  mockAdminClientsStore = [
    ...mockAdminClientsStore.slice(0, index),
    updated,
    ...mockAdminClientsStore.slice(index + 1),
  ];

  return updated;
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/admin/clients/:id/payment-reminder
 */
export async function sendPaymentReminder(
  clientId: string
): Promise<{ sentTo: string; note: AdminClientNoteItem }> {
  await delay(500);

  const client = mockAdminClientsStore.find((c) => c.id === clientId);
  if (!client) {
    throw new ApiError('Client business not found.', 404, 'CLIENT_NOT_FOUND');
  }

  const note: AdminClientNoteItem = {
    id: `note_rem_${Date.now()}`,
    author: 'Billing Automation',
    authorRole: 'Admin Action',
    createdAt: new Date().toISOString(),
    body: `Sent payment reminder to ${client.contactEmail} (${client.contactMobile}) for ${client.outstandingInr > 0 ? `outstanding balance of ₹${client.outstandingInr.toLocaleString('en-IN')}` : 'upcoming renewal invoice'}.`,
  };

  mockClientNotesStore[clientId] = [
    note,
    ...(mockClientNotesStore[clientId] ?? buildDefaultNotes(client)),
  ];

  return {
    sentTo: client.contactEmail,
    note,
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/admin/clients/:id/notes
 */
export async function addAdminClientNote(
  clientId: string,
  body: string,
  authorName: string
): Promise<AdminClientNoteItem> {
  await delay(350);

  const client = mockAdminClientsStore.find((c) => c.id === clientId);
  if (!client) {
    throw new ApiError('Client business not found.', 404, 'CLIENT_NOT_FOUND');
  }

  const note: AdminClientNoteItem = {
    id: `note_${Date.now()}`,
    author: authorName || 'Agency Admin',
    authorRole: 'Account Manager',
    createdAt: new Date().toISOString(),
    body: body.trim(),
  };

  mockClientNotesStore[clientId] = [
    note,
    ...(mockClientNotesStore[clientId] ?? buildDefaultNotes(client)),
  ];

  return note;
}

/**
 * Placeholder for Spring Boot endpoint: PATCH /api/admin/clients/:id/tickets/:ticketId
 */
export async function updateAdminTicketStatus(
  clientId: string,
  ticketId: string,
  status: AdminClientTicketItem['status']
): Promise<AdminClientTicketItem[]> {
  await delay(300);

  const list = mockClientTicketsStore[clientId] ?? [];
  mockClientTicketsStore[clientId] = list.map((t) =>
    t.id === ticketId
      ? { ...t, status, updatedAt: new Date().toISOString() }
      : t
  );

  return [...mockClientTicketsStore[clientId]];
}

export type AutomationRunStatus = 'Success' | 'Failed' | 'Running';

export interface AutomationWorkflowRun {
  id: string;
  executionId: string;
  clientId: string;
  clientName: string;
  workflowName: string;
  status: AutomationRunStatus;
  durationMs: number | null;
  startedAt: string;
  errorCode: string | null;
  nodeName: string | null;
  errorMessage: string | null;
  retryCount: number;
}

export interface AutomationHealthSummary {
  workflowsRunning: number;
  failedLast24h: number;
  tokensExpiringWithin7Days: number;
  postsWaitingToPublish: number;
  lastUpdatedAt: string;
}

export interface AutomationHealthResponse {
  summary: AutomationHealthSummary;
  runs: AutomationWorkflowRun[];
}

let mockAutomationRunsStore: AutomationWorkflowRun[] = [
  {
    id: 'run_01',
    executionId: 'n8n-exec-9184',
    clientId: 'cli_01',
    clientName: 'Kaveri Silk Emporium',
    workflowName: 'Instagram Carousel Auto-Publisher',
    status: 'Running',
    durationMs: null,
    startedAt: '2026-12-06T09:39:42.000Z',
    errorCode: null,
    nodeName: null,
    errorMessage: null,
    retryCount: 0,
  },
  {
    id: 'run_02',
    executionId: 'n8n-exec-9183',
    clientId: 'cli_04',
    clientName: 'Deccan Roastery Co.',
    workflowName: 'WhatsApp Broadcast Digest',
    status: 'Running',
    durationMs: null,
    startedAt: '2026-12-06T09:38:15.000Z',
    errorCode: null,
    nodeName: null,
    errorMessage: null,
    retryCount: 0,
  },
  {
    id: 'run_03',
    executionId: 'n8n-exec-9180',
    clientId: 'cli_01',
    clientName: 'Kaveri Silk Emporium',
    workflowName: 'Meta Page Token Auto-Refresh',
    status: 'Failed',
    durationMs: 3420,
    startedAt: '2026-12-06T09:14:08.000Z',
    errorCode: 'META_OAUTH_190',
    nodeName: 'HTTP Request · Exchange Long-Lived Token',
    errorMessage:
      'Meta Graph API error (#190): Error validating access token — User session has expired or permissions were revoked by Page admin. Re-authentication required before scheduled post #409.',
    retryCount: 0,
  },
  {
    id: 'run_04',
    executionId: 'n8n-exec-9176',
    clientId: 'cli_03',
    clientName: 'Banjara Spice Kitchen',
    workflowName: 'Instagram Reel Auto-Publisher',
    status: 'Failed',
    durationMs: 14850,
    startedAt: '2026-12-06T08:05:22.000Z',
    errorCode: 'IG_MEDIA_TIMEOUT',
    nodeName: 'Meta Graph · Poll Container Status',
    errorMessage:
      'Video container processing exceeded 12s polling budget (status: IN_PROGRESS) for 1080p MP4 reel (42.6 MB). Media upload URL remains cached and can be safely retried.',
    retryCount: 0,
  },
  {
    id: 'run_05',
    executionId: 'n8n-exec-9172',
    clientId: 'cli_02',
    clientName: 'Aarav Dental Studio',
    workflowName: 'Facebook Page Post Scheduler',
    status: 'Success',
    durationMs: 1840,
    startedAt: '2026-12-06T07:30:04.000Z',
    errorCode: null,
    nodeName: null,
    errorMessage: null,
    retryCount: 0,
  },
  {
    id: 'run_06',
    executionId: 'n8n-exec-9168',
    clientId: 'cli_05',
    clientName: 'Veda Ayurveda Clinic',
    workflowName: 'Facebook Carousel Auto-Publisher',
    status: 'Failed',
    durationMs: 4190,
    startedAt: '2026-12-06T05:45:11.000Z',
    errorCode: 'HTTP_429_RATE_LIMIT',
    nodeName: 'Facebook Graph · Publish Carousel Batch',
    errorMessage:
      'HTTP 429 Too Many Requests from graph.facebook.com/v21.0: Application request limit reached while attaching media item 3 of 4. Exponential backoff window cleared.',
    retryCount: 1,
  },
  {
    id: 'run_07',
    executionId: 'n8n-exec-9163',
    clientId: 'cli_06',
    clientName: 'Narmada Textiles',
    workflowName: 'Monthly Analytics Snapshot',
    status: 'Success',
    durationMs: 6210,
    startedAt: '2026-12-06T04:00:02.000Z',
    errorCode: null,
    nodeName: null,
    errorMessage: null,
    retryCount: 0,
  },
  {
    id: 'run_08',
    executionId: 'n8n-exec-9157',
    clientId: 'cli_04',
    clientName: 'Deccan Roastery Co.',
    workflowName: 'Instagram Story & Caption Sync',
    status: 'Success',
    durationMs: 2150,
    startedAt: '2026-12-06T01:15:39.000Z',
    errorCode: null,
    nodeName: null,
    errorMessage: null,
    retryCount: 0,
  },
  {
    id: 'run_09',
    executionId: 'n8n-exec-9149',
    clientId: 'cli_02',
    clientName: 'Aarav Dental Studio',
    workflowName: 'Client Approval Reminder (WhatsApp)',
    status: 'Success',
    durationMs: 980,
    startedAt: '2026-12-05T15:40:18.000Z',
    errorCode: null,
    nodeName: null,
    errorMessage: null,
    retryCount: 0,
  },
  {
    id: 'run_10',
    executionId: 'n8n-exec-9141',
    clientId: 'cli_03',
    clientName: 'Banjara Spice Kitchen',
    workflowName: 'Facebook Page Insights Collector',
    status: 'Success',
    durationMs: 3110,
    startedAt: '2026-12-05T11:20:00.000Z',
    errorCode: null,
    nodeName: null,
    errorMessage: null,
    retryCount: 0,
  },
];

function buildAutomationSummary(
  runs: AutomationWorkflowRun[]
): AutomationHealthSummary {
  const workflowsRunning = runs.filter((r) => r.status === 'Running').length;
  const failedLast24h = runs.filter((r) => r.status === 'Failed').length;

  // Matches Meta tokens expiring within 7 days (cli_01 FB, cli_03 IG, cli_05 FB)
  const tokensExpiringWithin7Days = mockAdminClientsStore.filter(
    (c) =>
      c.status !== 'Churned' &&
      (c.id === 'cli_01' || c.id === 'cli_03' || c.id === 'cli_05')
  ).length;

  const postsWaitingToPublish = 14;

  return {
    workflowsRunning,
    failedLast24h,
    tokensExpiringWithin7Days,
    postsWaitingToPublish,
    lastUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Placeholder for Spring Boot endpoint: GET /api/admin/automation/health
 */
export async function fetchAutomationHealth(options?: {
  simulateEmpty?: boolean;
  simulateError?: boolean;
}): Promise<AutomationHealthResponse> {
  await delay(350);

  if (options?.simulateError) {
    throw new ApiError(
      'Unable to reach the n8n execution worker service. Please retry in a moment.',
      503,
      'N8N_HEALTH_UNAVAILABLE'
    );
  }

  if (options?.simulateEmpty) {
    return {
      summary: {
        workflowsRunning: 0,
        failedLast24h: 0,
        tokensExpiringWithin7Days: 0,
        postsWaitingToPublish: 0,
        lastUpdatedAt: new Date().toISOString(),
      },
      runs: [],
    };
  }

  return {
    summary: buildAutomationSummary(mockAutomationRunsStore),
    runs: mockAutomationRunsStore.map((r) => ({ ...r })),
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/admin/automation/runs/:runId/retry
 */
export async function retryAutomationRun(
  runId: string
): Promise<AutomationWorkflowRun> {
  await delay(550);

  const index = mockAutomationRunsStore.findIndex((r) => r.id === runId);
  if (index === -1) {
    throw new ApiError('Workflow run not found.', 404, 'RUN_NOT_FOUND');
  }

  const existing = mockAutomationRunsStore[index];
  const retried: AutomationWorkflowRun = {
    ...existing,
    status: 'Success',
    durationMs: 2140,
    startedAt: new Date().toISOString(),
    errorCode: null,
    nodeName: null,
    errorMessage: null,
    retryCount: existing.retryCount + 1,
  };

  mockAutomationRunsStore = [
    retried,
    ...mockAutomationRunsStore.slice(0, index),
    ...mockAutomationRunsStore.slice(index + 1),
  ];

  return { ...retried };
}

export interface DemoBookingPayload {
  name: string;
  businessName: string;
  industry: string;
  city: string;
  mobileNumber: string;
  email: string;
  preferredDate: string;
  preferredTimeSlot: string;
  message: string;
}

export interface DemoBookingConfirmation {
  referenceId: string;
  submittedAt: string;
  booking: DemoBookingPayload;
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/public/demo-requests
 */
export async function submitDemoBooking(
  payload: DemoBookingPayload
): Promise<DemoBookingConfirmation> {
  await delay(500);

  const normalizedEmail = payload.email.trim().toLowerCase();
  if (normalizedEmail === 'error@growthnest.in') {
    throw new ApiError(
      'Unable to submit your demo request right now. Please try again or reach us on WhatsApp.',
      503,
      'DEMO_BOOKING_FAILED'
    );
  }

  return {
    referenceId: `DEMO-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    submittedAt: new Date().toISOString(),
    booking: {
      ...payload,
      name: payload.name.trim(),
      businessName: payload.businessName.trim(),
      city: payload.city.trim(),
      mobileNumber: payload.mobileNumber.replace(/\D/g, '').slice(0, 10),
      email: normalizedEmail,
      message: payload.message.trim(),
    },
  };
}












