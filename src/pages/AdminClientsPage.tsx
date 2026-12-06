import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  LogOut,
  PauseCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatDateIST, formatINR } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  AdminClientItem,
  AdminClientPackage,
  AdminClientStatus,
  ApiError,
  clearAuthSession,
  createAdminClient,
  fetchAdminClients,
  getAuthSession,
} from '@/src/services/api';

type PreviewScenario = 'populated' | 'empty' | 'error';
type StatusFilter = 'All' | AdminClientStatus;
type PackageFilter = 'All' | AdminClientPackage;
type SortColumn =
  | 'businessName'
  | 'packageTier'
  | 'status'
  | 'nextRenewalDate'
  | 'outstandingInr';
type SortDirection = 'asc' | 'desc';

const STATUS_OPTIONS: StatusFilter[] = [
  'All',
  'Active',
  'Trial',
  'Paused',
  'Churned',
];

const PACKAGE_OPTIONS: PackageFilter[] = [
  'All',
  'Starter',
  'Professional',
  'Enterprise',
];

const PACKAGE_RANK: Record<AdminClientPackage, number> = {
  Starter: 1,
  Professional: 2,
  Enterprise: 3,
};

function FacebookIcon({ connected }: { connected: boolean }) {
  return (
    <span
      title={connected ? 'Facebook Page connected' : 'Facebook not connected'}
      aria-label={
        connected ? 'Facebook Page connected' : 'Facebook not connected'
      }
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-md border',
        connected
          ? 'border-blue-200 bg-blue-50 text-[#1877F2]'
          : 'border-slate-200 bg-slate-50 text-slate-300'
      )}
    >
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.4v8h3.1z" />
      </svg>
    </span>
  );
}

function InstagramIcon({ connected }: { connected: boolean }) {
  return (
    <span
      title={
        connected ? 'Instagram Business connected' : 'Instagram not connected'
      }
      aria-label={
        connected ? 'Instagram Business connected' : 'Instagram not connected'
      }
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-md border',
        connected
          ? 'border-pink-200 bg-pink-50 text-[#E1306C]'
          : 'border-slate-200 bg-slate-50 text-slate-300'
      )}
    >
      <svg
        className="h-3.5 w-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    </span>
  );
}

function WhatsAppIcon({ connected }: { connected: boolean }) {
  return (
    <span
      title={
        connected ? 'WhatsApp Business connected' : 'WhatsApp not connected'
      }
      aria-label={
        connected ? 'WhatsApp Business connected' : 'WhatsApp not connected'
      }
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-md border',
        connected
          ? 'border-emerald-200 bg-emerald-50 text-[#16A34A]'
          : 'border-slate-200 bg-slate-50 text-slate-300'
      )}
    >
      <svg
        className="h-3.5 w-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    </span>
  );
}

function ClientStatusDisplay({ status }: { status: AdminClientStatus }) {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Active
      </span>
    );
  }
  if (status === 'Trial') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E] whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Trial
      </span>
    );
  }
  if (status === 'Paused') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <PauseCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Paused
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
      <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Churned
    </span>
  );
}

function SortIcon({
  column,
  activeColumn,
  direction,
}: {
  column: SortColumn;
  activeColumn: SortColumn;
  direction: SortDirection;
}) {
  if (column !== activeColumn) {
    return (
      <ArrowUpDown
        className="h-3.5 w-3.5 text-slate-400 shrink-0"
        aria-hidden="true"
      />
    );
  }
  return direction === 'asc' ? (
    <ArrowUp className="h-3.5 w-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
  ) : (
    <ArrowDown
      className="h-3.5 w-3.5 text-[#0F766E] shrink-0"
      aria-hidden="true"
    />
  );
}

export function AdminClientsPage() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [clients, setClients] = useState<AdminClientItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Search, Filters, Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [packageFilter, setPackageFilter] = useState<PackageFilter>('All');
  const [sortColumn, setSortColumn] = useState<SortColumn>('businessName');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Add Client Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newBusinessName, setNewBusinessName] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newIndustry, setNewIndustry] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactMobile, setNewContactMobile] = useState('');
  const [newPackageTier, setNewPackageTier] =
    useState<AdminClientPackage>('Professional');
  const [newStatus, setNewStatus] = useState<'Active' | 'Trial'>('Trial');
  const [addFormError, setAddFormError] = useState<string | null>(null);
  const [isCreatingClient, setIsCreatingClient] = useState(false);

  const loadClients = useCallback(async (mode: PreviewScenario) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchAdminClients({
        simulateEmpty: mode === 'empty',
        simulateError: mode === 'error',
      });
      setClients(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load client directory. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClients(scenario);
  }, [loadClients, scenario]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isAddModalOpen && !isCreatingClient) {
        setIsAddModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAddModalOpen, isCreatingClient]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const mrrSummary = useMemo(() => {
    let totalMrr = 0;
    let activeCount = 0;
    let trialCount = 0;
    let totalOutstanding = 0;

    for (const c of clients) {
      if (c.status === 'Active') {
        totalMrr += c.monthlyPriceInr;
        activeCount += 1;
      } else if (c.status === 'Trial') {
        trialCount += 1;
      }
      totalOutstanding += c.outstandingInr;
    }

    return {
      totalMrr,
      activeCount,
      trialCount,
      totalOutstanding,
    };
  }, [clients]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    packageFilter !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPackageFilter('All');
  };

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection(column === 'outstandingInr' ? 'desc' : 'asc');
    }
  };

  const filteredAndSortedClients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = clients.filter((client) => {
      if (statusFilter !== 'All' && client.status !== statusFilter) {
        return false;
      }
      if (packageFilter !== 'All' && client.packageTier !== packageFilter) {
        return false;
      }
      if (query) {
        const haystack =
          `${client.businessName} ${client.contactName} ${client.city} ${client.contactEmail}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortColumn) {
        case 'businessName':
          cmp = a.businessName.localeCompare(b.businessName);
          break;
        case 'packageTier':
          cmp = PACKAGE_RANK[a.packageTier] - PACKAGE_RANK[b.packageTier];
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'nextRenewalDate': {
          const timeA = a.nextRenewalDate
            ? new Date(a.nextRenewalDate).getTime()
            : Number.MAX_SAFE_INTEGER;
          const timeB = b.nextRenewalDate
            ? new Date(b.nextRenewalDate).getTime()
            : Number.MAX_SAFE_INTEGER;
          cmp = timeA - timeB;
          break;
        }
        case 'outstandingInr':
          cmp = a.outstandingInr - b.outstandingInr;
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [
    clients,
    searchQuery,
    statusFilter,
    packageFilter,
    sortColumn,
    sortDirection,
  ]);

  const openAddClientModal = () => {
    setNewBusinessName('');
    setNewCity('');
    setNewIndustry('');
    setNewContactName('');
    setNewContactEmail('');
    setNewContactMobile('');
    setNewPackageTier('Professional');
    setNewStatus('Trial');
    setAddFormError(null);
    setIsAddModalOpen(true);
  };

  const handleAddClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddFormError(null);

    if (!newBusinessName.trim()) {
      setAddFormError('Enter the client business name.');
      return;
    }
    if (!newCity.trim()) {
      setAddFormError('Enter the business city.');
      return;
    }
    if (!newContactName.trim()) {
      setAddFormError('Enter the primary contact name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newContactEmail.trim())) {
      setAddFormError('Enter a valid contact email address.');
      return;
    }
    const mobileDigits = newContactMobile.replace(/\D/g, '');
    if (mobileDigits.length !== 10) {
      setAddFormError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsCreatingClient(true);
    try {
      const created = await createAdminClient({
        businessName: newBusinessName,
        city: newCity,
        industry: newIndustry,
        contactName: newContactName,
        contactEmail: newContactEmail,
        contactMobile: mobileDigits,
        packageTier: newPackageTier,
        status: newStatus,
      });

      setClients((prev) => [created, ...prev]);
      setIsAddModalOpen(false);
      setActionBanner(
        `Added ${created.businessName} (${created.packageTier} · ${created.status}).`
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setAddFormError(err.message);
      } else {
        setAddFormError('Could not add client business. Please try again.');
      }
    } finally {
      setIsCreatingClient(false);
    }
  };

  const getAriaSort = (
    column: SortColumn
  ): 'ascending' | 'descending' | 'none' => {
    if (sortColumn !== column) return 'none';
    return sortDirection === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link to="/admin/clients" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/admin/clients"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Clients
            </Link>
            <Link
              to="/admin/automation"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Automation
            </Link>
            <Link
              to="/dashboard"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Client portal
            </Link>
            <Link
              to="/reports/monthly"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Reports
            </Link>
            <Link
              to="/settings"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Settings
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {session ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Log out
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/login')}
                className="whitespace-nowrap shrink-0"
              >
                Log in
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 space-y-6">
        {/* Page Heading & Actions */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Agency admin</span>
              <span aria-hidden="true">·</span>
              <span>Client businesses & recurring revenue</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Client businesses
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Monitor active retainers, renewal dates, outstanding INR balances, and connected social channels across all accounts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 text-xs"
              role="group"
              aria-label="Preview state"
            >
              {(['populated', 'empty', 'error'] as PreviewScenario[]).map(
                (mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setActionBanner(null);
                      setScenario(mode);
                    }}
                    className={cn(
                      'rounded px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0',
                      scenario === mode
                        ? 'bg-[#0F766E] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    {mode === 'populated'
                      ? 'Active'
                      : mode === 'empty'
                        ? 'Empty'
                        : 'Error'}
                  </button>
                )
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadClients(scenario)}
              disabled={isLoading}
              className="h-9 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')}
                aria-hidden="true"
              />
              Refresh
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={openAddClientModal}
              className="h-9 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add client
            </Button>
          </div>
        </div>

        {/* Action Banner */}
        {actionBanner && (
          <Alert variant="success">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <AlertTitle>Client updated</AlertTitle>
                <AlertDescription>{actionBanner}</AlertDescription>
              </div>
              <button
                type="button"
                onClick={() => setActionBanner(null)}
                aria-label="Dismiss notification"
                className="p-1 text-emerald-800 hover:text-emerald-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </Alert>
        )}

        {/* Top MRR Summary Strip */}
        {!loadError && (
          <section
            aria-label="Revenue and client summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-600">
                Total MRR (Monthly recurring revenue)
              </p>
              {isLoading ? (
                <div className="mt-2.5 h-8 w-36 rounded bg-slate-200 animate-pulse" />
              ) : (
                <>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {formatINR(mrrSummary.totalMrr)}
                  </p>
                  <p className="mt-1.5 text-xs text-[#0F766E] font-medium tabular-nums">
                    From {mrrSummary.activeCount} active{' '}
                    {mrrSummary.activeCount === 1 ? 'retainer' : 'retainers'}
                  </p>
                </>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-600">
                Client accounts
              </p>
              {isLoading ? (
                <div className="mt-2.5 h-8 w-24 rounded bg-slate-200 animate-pulse" />
              ) : (
                <>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {clients.length}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                    {mrrSummary.activeCount} active · {mrrSummary.trialCount} in trial
                  </p>
                </>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-600">
                Total outstanding
              </p>
              {isLoading ? (
                <div className="mt-2.5 h-8 w-32 rounded bg-slate-200 animate-pulse" />
              ) : (
                <>
                  <p
                    className={cn(
                      'mt-2 text-2xl font-bold tracking-tight tabular-nums',
                      mrrSummary.totalOutstanding > 0
                        ? 'text-amber-700'
                        : 'text-slate-900'
                    )}
                  >
                    {formatINR(mrrSummary.totalOutstanding)}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Pending & overdue invoices across clients
                  </p>
                </>
              )}
            </div>
          </section>
        )}

        {/* Search & Filter Toolbar */}
        <section
          aria-label="Search and filter clients"
          className="rounded-lg border border-slate-200 bg-white p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <Label htmlFor="admin-client-search" className="text-xs text-slate-600">
                Search
              </Label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  id="admin-client-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search business name, contact, or city..."
                  className="h-9 pl-9 text-sm"
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              <Label htmlFor="admin-status-filter" className="text-xs text-slate-600">
                Status
              </Label>
              <select
                id="admin-status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as StatusFilter)
                }
                className="mt-1.5 flex h-9 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'All' ? 'All statuses' : opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <Label htmlFor="admin-package-filter" className="text-xs text-slate-600">
                Package
              </Label>
              <select
                id="admin-package-filter"
                value={packageFilter}
                onChange={(e) =>
                  setPackageFilter(e.target.value as PackageFilter)
                }
                className="mt-1.5 flex h-9 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              >
                {PACKAGE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'All' ? 'All packages' : opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-1 flex lg:justify-end">
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-9 text-xs text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* Client Directory Table */}
        <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          {loadError ? (
            <div className="p-6">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Could not load client businesses</AlertTitle>
                <AlertDescription>{loadError}</AlertDescription>
              </Alert>
              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => loadClients(scenario)}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Try again
                </Button>
              </div>
            </div>
          ) : isLoading ? (
            <div
              aria-busy="true"
              aria-label="Loading client businesses"
              className="divide-y divide-slate-200 animate-pulse"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-4 px-5 py-4 items-center"
                >
                  <div className="col-span-4 space-y-1.5">
                    <div className="h-4 w-48 rounded bg-slate-200" />
                    <div className="h-3 w-32 rounded bg-slate-100" />
                  </div>
                  <div className="col-span-2">
                    <div className="h-4 w-24 rounded bg-slate-200" />
                  </div>
                  <div className="col-span-2">
                    <div className="h-4 w-16 rounded bg-slate-200" />
                  </div>
                  <div className="col-span-2">
                    <div className="h-4 w-24 rounded bg-slate-100" />
                  </div>
                  <div className="col-span-2 flex justify-end">
                    <div className="h-4 w-20 rounded bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredAndSortedClients.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                {hasActiveFilters
                  ? 'No client businesses match your filters'
                  : 'No client businesses added yet'}
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                {hasActiveFilters
                  ? 'Try clearing your search query or switching status and package filters.'
                  : 'Add your first client business to start managing packages, channels, and renewals.'}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                {hasActiveFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                  >
                    Reset filters
                  </Button>
                ) : (
                  <Button type="button" size="sm" onClick={openAddClientModal}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add client
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Sortable Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                      <th
                        scope="col"
                        aria-sort={getAriaSort('businessName')}
                        className="px-5 py-3.5 whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('businessName')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline"
                        >
                          Business name
                          <SortIcon
                            column="businessName"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('packageTier')}
                        className="px-5 py-3.5 whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('packageTier')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline"
                        >
                          Package
                          <SortIcon
                            column="packageTier"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('status')}
                        className="px-5 py-3.5 whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('status')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline"
                        >
                          Status
                          <SortIcon
                            column="status"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('nextRenewalDate')}
                        className="px-5 py-3.5 whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('nextRenewalDate')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline"
                        >
                          Next renewal date
                          <SortIcon
                            column="nextRenewalDate"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={getAriaSort('outstandingInr')}
                        className="px-5 py-3.5 text-right whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort('outstandingInr')}
                          className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 focus-visible:outline-none focus-visible:underline ml-auto"
                        >
                          Outstanding (INR)
                          <SortIcon
                            column="outstandingInr"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                        Connected accounts
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {filteredAndSortedClients.map((client) => (
                      <tr
                        key={client.id}
                        tabIndex={0}
                        role="link"
                        aria-label={`View details for ${client.businessName}`}
                        onClick={() => navigate(`/admin/clients/${client.id}`)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate(`/admin/clients/${client.id}`);
                          }
                        }}
                        className="cursor-pointer transition-colors hover:bg-slate-50/90 focus-visible:bg-teal-50/40 focus-visible:outline-none"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                            <span>{client.businessName}</span>
                            <ChevronRight
                              className="h-3.5 w-3.5 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {client.contactName} · {client.city}
                          </div>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="font-medium text-slate-900">
                            {client.packageTier}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            {formatINR(client.monthlyPriceInr)}/mo
                          </div>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <ClientStatusDisplay status={client.status} />
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-slate-700 tabular-nums">
                          {client.nextRenewalDate
                            ? formatDateIST(client.nextRenewalDate)
                            : '—'}
                        </td>

                        <td className="px-5 py-4 text-right whitespace-nowrap tabular-nums">
                          <span
                            className={cn(
                              'font-semibold',
                              client.outstandingInr > 0
                                ? 'text-red-700'
                                : 'text-slate-600'
                            )}
                          >
                            {formatINR(client.outstandingInr)}
                          </span>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <FacebookIcon
                              connected={client.connectedAccounts.facebook}
                            />
                            <InstagramIcon
                              connected={client.connectedAccounts.instagram}
                            />
                            <WhatsAppIcon
                              connected={client.connectedAccounts.whatsapp}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile List */}
              <div className="divide-y divide-slate-200 md:hidden">
                {filteredAndSortedClients.map((client) => (
                  <Link
                    key={client.id}
                    to={`/admin/clients/${client.id}`}
                    className="block p-4 space-y-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {client.businessName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {client.contactName} · {client.city}
                        </p>
                      </div>
                      <ClientStatusDisplay status={client.status} />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
                      <span>
                        <strong className="text-slate-900">
                          {client.packageTier}
                        </strong>{' '}
                        ({formatINR(client.monthlyPriceInr)}/mo)
                      </span>
                      <span>
                        Renewal:{' '}
                        {client.nextRenewalDate
                          ? formatDateIST(client.nextRenewalDate)
                          : '—'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-1.5">
                        <FacebookIcon
                          connected={client.connectedAccounts.facebook}
                        />
                        <InstagramIcon
                          connected={client.connectedAccounts.instagram}
                        />
                        <WhatsAppIcon
                          connected={client.connectedAccounts.whatsapp}
                        />
                      </div>

                      <span
                        className={cn(
                          'text-xs font-semibold tabular-nums',
                          client.outstandingInr > 0
                            ? 'text-red-700'
                            : 'text-slate-600'
                        )}
                      >
                        Due: {formatINR(client.outstandingInr)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      {/* Add Client Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-client-modal-title"
          onClick={() => {
            if (!isCreatingClient) setIsAddModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="add-client-modal-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Add client business
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Onboard a new Indian SMB client and assign their monthly retainer plan.
                </p>
              </div>
              <button
                type="button"
                disabled={isCreatingClient}
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddClientSubmit} className="mt-5 space-y-4">
              {addFormError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{addFormError}</AlertDescription>
                </Alert>
              )}

              <div>
                <Label htmlFor="new-client-business">Business name</Label>
                <Input
                  id="new-client-business"
                  type="text"
                  value={newBusinessName}
                  onChange={(e) => setNewBusinessName(e.target.value)}
                  placeholder="Malabar Spice Kitchen"
                  className="mt-1.5"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="new-client-city">City & State</Label>
                  <Input
                    id="new-client-city"
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="Kochi, Kerala"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="new-client-industry">Industry</Label>
                  <Input
                    id="new-client-industry"
                    type="text"
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    placeholder="Food & Spices"
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="new-client-contact">Primary contact</Label>
                  <Input
                    id="new-client-contact"
                    type="text"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    placeholder="Rohan Nair"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="new-client-email">Contact email</Label>
                  <Input
                    id="new-client-email"
                    type="email"
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                    placeholder="rohan@malabarkitchen.in"
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="new-client-mobile">Mobile number</Label>
                <div className="mt-1.5 flex">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-600 tabular-nums">
                    +91
                  </span>
                  <Input
                    id="new-client-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={newContactMobile}
                    onChange={(e) =>
                      setNewContactMobile(
                        e.target.value.replace(/\D/g, '').slice(0, 10)
                      )
                    }
                    placeholder="9847011223"
                    className="rounded-l-none tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="new-client-package">Package</Label>
                  <select
                    id="new-client-package"
                    value={newPackageTier}
                    onChange={(e) =>
                      setNewPackageTier(e.target.value as AdminClientPackage)
                    }
                    className="mt-1.5 flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    <option value="Starter">Starter (₹4,999/mo)</option>
                    <option value="Professional">
                      Professional (₹11,999/mo)
                    </option>
                    <option value="Enterprise">Enterprise (₹24,999/mo)</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="new-client-status">Initial status</Label>
                  <select
                    id="new-client-status"
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(e.target.value as 'Active' | 'Trial')
                    }
                    className="mt-1.5 flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    <option value="Trial">Trial (14 days)</option>
                    <option value="Active">Active (Billed monthly)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={isCreatingClient}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreatingClient}>
                  {isCreatingClient ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Adding client
                    </>
                  ) : (
                    'Add client'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
