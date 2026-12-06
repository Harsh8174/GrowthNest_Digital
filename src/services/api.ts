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

export interface BusinessProfilePayload {
  businessName: string;
  industry: string;
  city: string;
  gstin?: string;
  monthlyBudgetINR: number;
  websiteOrHandle?: string;
}

export interface ConnectedAccount {
  id: string;
  platform: 'Facebook' | 'Instagram' | 'WhatsApp Business';
  handle: string;
  status: 'Connected' | 'Action needed';
  lastSyncedAt: string;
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
 */
export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  await delay(600);
  if (!email.includes('@')) {
    throw new ApiError('Enter a valid email address.', 400, 'VALIDATION_ERROR');
  }
  return {
    message: `If an account exists for ${email.trim()}, we have sent a password reset link.`,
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

/**
 * Placeholder for Spring Boot endpoint: PUT /api/onboarding/business-profile
 */
export async function saveBusinessProfile(
  payload: BusinessProfilePayload
): Promise<{ saved: true; profile: BusinessProfilePayload }> {
  await delay(600);
  if (payload.businessName.trim().toLowerCase() === 'error test') {
    throw new ApiError(
      'Could not save your business profile. Please try again.',
      500,
      'PROFILE_SAVE_FAILED'
    );
  }
  return {
    saved: true,
    profile: payload,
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
