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

export interface ContentPost {
  id: string;
  title: string;
  channel: 'Facebook' | 'Instagram' | 'WhatsApp Business';
  scheduledDate: string;
  scheduledTimeIST: string;
  caption: string;
  status: 'Pending approval' | 'Approved' | 'Changes requested';
}

export interface DashboardData {
  subscription: {
    planName: string;
    monthlyAmountINR: number;
    nextBillingDate: string;
    status: 'Active';
  };
  metrics: {
    totalReach: number;
    qualifiedEnquiries: number;
    monthlyAdSpendINR: number;
    postsPublished: number;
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
    id: 'post_101',
    title: 'Weekend Masala Sampler Offer',
    channel: 'Instagram',
    scheduledDate: '2026-12-08T05:30:00.000Z',
    scheduledTimeIST: '11:00 AM IST',
    caption: 'Order our 5-pack stone-ground spice box this weekend and get free shipping across India.',
    status: 'Pending approval',
  },
  {
    id: 'post_102',
    title: 'Wholesale Catalogue Broadcast',
    channel: 'WhatsApp Business',
    scheduledDate: '2026-12-10T04:30:00.000Z',
    scheduledTimeIST: '10:00 AM IST',
    caption: 'Updated December wholesale price list for HoReCa partners is now ready. Reply YES for PDF.',
    status: 'Pending approval',
  },
  {
    id: 'post_103',
    title: 'Behind the Scenes: Roasting Batch #42',
    channel: 'Facebook',
    scheduledDate: '2026-12-12T12:00:00.000Z',
    scheduledTimeIST: '05:30 PM IST',
    caption: 'Freshly sourced Guntur chillies roasted in small batches for consistent aroma and colour.',
    status: 'Approved',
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
        totalReach: 0,
        qualifiedEnquiries: 0,
        monthlyAdSpendINR: 0,
        postsPublished: 0,
        reportingMonth: 'December 2026',
      },
      connectedAccounts: [],
      posts: [],
    };
  }

  return {
    subscription: {
      planName: 'Growth Pro Monthly',
      monthlyAmountINR: 18000,
      nextBillingDate: '2027-01-01T00:00:00.000Z',
      status: 'Active',
    },
    metrics: {
      totalReach: 142500,
      qualifiedEnquiries: 348,
      monthlyAdSpendINR: 100000,
      postsPublished: 18,
      reportingMonth: 'November 2026',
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
    posts: [...mockPostsStore],
  };
}

/**
 * Placeholder for Spring Boot endpoint: POST /api/portal/posts/:id/status
 */
export async function updatePostApproval(
  postId: string,
  status: 'Approved' | 'Changes requested'
): Promise<ContentPost> {
  await delay(350);
  const found = mockPostsStore.find((p) => p.id === postId);
  if (!found) {
    throw new ApiError('Post not found.', 404, 'NOT_FOUND');
  }
  found.status = status;
  return { ...found };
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
