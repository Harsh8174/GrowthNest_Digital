import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  LifeBuoy,
  Loader2,
  LogOut,
  Mail,
  MessageSquarePlus,
  PauseCircle,
  Phone,
  PlayCircle,
  RefreshCw,
  Repeat,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Label } from '@/src/components/ui/label';
import {
  formatDateIST,
  formatINR,
  formatTimeIST,
} from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  addAdminClientNote,
  AdminClientDetailData,
  AdminClientPackage,
  AdminClientTicketItem,
  ApiError,
  changeAdminClientPackage,
  clearAuthSession,
  fetchAdminClientDetail,
  getAuthSession,
  sendPaymentReminder,
  updateAdminClientStatus,
  updateAdminTicketStatus,
} from '@/src/services/api';

type DetailTab = 'overview' | 'content' | 'billing' | 'notes' | 'support';
type PreviewScenario = 'populated' | 'error';

const PACKAGES: {
  tier: AdminClientPackage;
  priceInr: number;
  summary: string;
}[] = [
  {
    tier: 'Starter',
    priceInr: 4999,
    summary: '12 posts/mo · Facebook & Instagram · 1 GB media',
  },
  {
    tier: 'Professional',
    priceInr: 11999,
    summary: '30 posts/mo · FB, IG & WhatsApp · 5 GB media',
  },
  {
    tier: 'Enterprise',
    priceInr: 24999,
    summary: 'Unlimited posts · Up to 10 channels · 25 GB media',
  },
];

export function AdminClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const session = getAuthSession();

  const [scenario, setScenario] = useState<PreviewScenario>('populated');
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [detail, setDetail] = useState<AdminClientDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Change Package modal
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] =
    useState<AdminClientPackage>('Professional');
  const [isSavingPackage, setIsSavingPackage] = useState(false);

  // Pause / Resume confirmation modal
  const [isPauseModalOpen, setIsPauseModalOpen] = useState(false);
  const [isUpdatingPause, setIsUpdatingPause] = useState(false);

  // Send payment reminder
  const [isSendingReminder, setIsSendingReminder] = useState(false);

  // Notes form
  const [noteInput, setNoteInput] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [isAddingNote, setIsAddingNote] = useState(false);

  // Support ticket status updating
  const [updatingTicketId, setUpdatingTicketId] = useState<string | null>(null);

  const loadDetail = useCallback(
    async (mode: PreviewScenario) => {
      if (!id) {
        setLoadError('Missing client ID.');
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await fetchAdminClientDetail(id, {
          simulateError: mode === 'error',
        });
        setDetail(data);
        setSelectedPackage(data.client.packageTier);
      } catch (err) {
        if (err instanceof ApiError) {
          setLoadError(err.message);
        } else {
          setLoadError('Unable to load client details. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    loadDetail(scenario);
  }, [loadDetail, scenario]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPackageModalOpen && !isSavingPackage) {
          setIsPackageModalOpen(false);
        } else if (isPauseModalOpen && !isUpdatingPause) {
          setIsPauseModalOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isPackageModalOpen,
    isSavingPackage,
    isPauseModalOpen,
    isUpdatingPause,
  ]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const expiringMetaChannels = useMemo(() => {
    if (!detail) return [];
    return detail.channels.filter(
      (ch) =>
        ch.connected &&
        ch.isMetaToken &&
        ch.daysUntilExpiry !== null &&
        ch.daysUntilExpiry <= 7
    );
  }, [detail]);

  const handleConfirmPackageChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setIsSavingPackage(true);
    setActionError(null);
    setActionBanner(null);
    try {
      const updatedClient = await changeAdminClientPackage(
        detail.client.id,
        selectedPackage
      );
      setDetail((prev) => (prev ? { ...prev, client: updatedClient } : prev));
      setIsPackageModalOpen(false);
      setActionBanner(
        `Package updated to ${updatedClient.packageTier} (${formatINR(updatedClient.monthlyPriceInr)}/mo).`
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Unable to change package. Please try again.');
      }
    } finally {
      setIsSavingPackage(false);
    }
  };

  const handleConfirmPauseToggle = async () => {
    if (!detail) return;
    const isCurrentlyPaused = detail.client.status === 'Paused';
    const nextStatus = isCurrentlyPaused ? 'Active' : 'Paused';

    setIsUpdatingPause(true);
    setActionError(null);
    setActionBanner(null);
    try {
      const updatedClient = await updateAdminClientStatus(
        detail.client.id,
        nextStatus
      );
      setDetail((prev) => (prev ? { ...prev, client: updatedClient } : prev));
      setIsPauseModalOpen(false);
      setActionBanner(
        nextStatus === 'Paused'
          ? `${updatedClient.businessName} has been paused. Scheduled posts are held until resumed.`
          : `${updatedClient.businessName} is now Active again.`
      );
    } catch {
      setActionError('Unable to update account status. Please try again.');
    } finally {
      setIsUpdatingPause(false);
    }
  };

  const handleSendPaymentReminder = async () => {
    if (!detail) return;
    setIsSendingReminder(true);
    setActionError(null);
    setActionBanner(null);
    try {
      const result = await sendPaymentReminder(detail.client.id);
      setDetail((prev) =>
        prev ? { ...prev, notes: [result.note, ...prev.notes] } : prev
      );
      setActionBanner(
        `Payment reminder sent to ${result.sentTo} and logged in internal notes.`
      );
    } catch {
      setActionError('Could not send payment reminder. Please try again.');
    } finally {
      setIsSendingReminder(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setNoteError(null);
    if (!noteInput.trim()) {
      setNoteError('Enter a note before saving.');
      return;
    }

    setIsAddingNote(true);
    try {
      const created = await addAdminClientNote(
        detail.client.id,
        noteInput,
        session?.user.name ?? 'Agency Admin'
      );
      setDetail((prev) =>
        prev ? { ...prev, notes: [created, ...prev.notes] } : prev
      );
      setNoteInput('');
      setActionBanner('Internal note added.');
    } catch {
      setNoteError('Could not save note. Please try again.');
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleTicketStatusChange = async (
    ticketId: string,
    nextStatus: AdminClientTicketItem['status']
  ) => {
    if (!detail) return;
    setUpdatingTicketId(ticketId);
    try {
      const updatedTickets = await updateAdminTicketStatus(
        detail.client.id,
        ticketId,
        nextStatus
      );
      setDetail((prev) =>
        prev ? { ...prev, tickets: updatedTickets } : prev
      );
      setActionBanner(`Ticket status updated to ${nextStatus}.`);
    } catch {
      setActionError('Could not update ticket status.');
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const tabs: { id: DetailTab; label: string; count?: number }[] = detail
    ? [
        { id: 'overview', label: 'Overview' },
        { id: 'content', label: 'Content' },
        { id: 'billing', label: 'Billing', count: detail.billing.invoices.length },
        { id: 'notes', label: 'Notes', count: detail.notes.length },
        { id: 'support', label: 'Support', count: detail.tickets.length },
      ]
    : [
        { id: 'overview', label: 'Overview' },
        { id: 'content', label: 'Content' },
        { id: 'billing', label: 'Billing' },
        { id: 'notes', label: 'Notes' },
        { id: 'support', label: 'Support' },
      ];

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
        {/* Back Breadcrumb + Scenario Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/admin/clients"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F766E]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All client businesses
          </Link>

          <div className="flex items-center gap-2">
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 text-xs"
              role="group"
              aria-label="Preview state"
            >
              {(['populated', 'error'] as PreviewScenario[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setActionBanner(null);
                    setActionError(null);
                    setScenario(mode);
                  }}
                  className={cn(
                    'rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0',
                    scenario === mode
                      ? 'bg-[#0F766E] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {mode === 'populated' ? 'Active' : 'Error'}
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadDetail(scenario)}
              disabled={isLoading}
              className="h-8 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Feedback Banners */}
        {actionBanner && (
          <Alert variant="success">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <AlertTitle>Updated</AlertTitle>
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

        {actionError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <AlertTitle>Action failed</AlertTitle>
                <AlertDescription>{actionError}</AlertDescription>
              </div>
              <button
                type="button"
                onClick={() => setActionError(null)}
                aria-label="Dismiss error"
                className="p-1 text-red-800 hover:text-red-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </Alert>
        )}

        {/* Error State */}
        {loadError ? (
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <AlertTitle>Could not load client detail</AlertTitle>
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
            <div className="mt-4 flex gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => loadDetail(scenario)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Try again
              </Button>
              <Button asChild size="sm">
                <Link to="/admin/clients">Back to clients</Link>
              </Button>
            </div>
          </section>
        ) : isLoading || !detail ? (
          /* Loading Skeletons */
          <div
            aria-busy="true"
            aria-label="Loading client details"
            className="space-y-6 animate-pulse"
          >
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
              <div className="h-7 w-72 rounded bg-slate-200" />
              <div className="h-4 w-56 rounded bg-slate-100" />
              <div className="flex gap-3 pt-2">
                <div className="h-9 w-36 rounded bg-slate-200" />
                <div className="h-9 w-32 rounded bg-slate-200" />
                <div className="h-9 w-48 rounded bg-slate-200" />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 h-64" />
          </div>
        ) : (
          <>
            {/* Client Header Card */}
            <section
              aria-label="Client summary header"
              className="rounded-lg border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                      {detail.client.businessName}
                    </h1>

                    {/* Warning badge if any Meta token expires within 7 days */}
                    {expiringMetaChannels.length > 0 && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 tabular-nums"
                      >
                        <AlertTriangle
                          className="h-3.5 w-3.5 text-[#F59E0B] shrink-0"
                          aria-hidden="true"
                        />
                        {expiringMetaChannels.length === 1
                          ? `${expiringMetaChannels[0].platform} Meta token expires in ${expiringMetaChannels[0].daysUntilExpiry} days`
                          : `${expiringMetaChannels.length} Meta tokens expire within 7 days`}
                      </span>
                    )}
                  </div>

                  {/* Package, Status, MRR metadata row */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
                    <span>
                      Package:{' '}
                      <strong className="font-semibold text-slate-900">
                        {detail.client.packageTier}
                      </strong>
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      Status:{' '}
                      <strong
                        className={cn(
                          'font-semibold',
                          detail.client.status === 'Active'
                            ? 'text-emerald-700'
                            : detail.client.status === 'Trial'
                              ? 'text-[#0F766E]'
                              : detail.client.status === 'Paused'
                                ? 'text-amber-700'
                                : 'text-red-700'
                        )}
                      >
                        {detail.client.status}
                      </strong>
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-nums">
                      MRR:{' '}
                      <strong className="font-semibold text-slate-900">
                        {detail.client.status === 'Churned'
                          ? formatINR(0)
                          : formatINR(detail.client.monthlyPriceInr)}
                      </strong>
                      <span className="text-xs text-slate-500"> / mo</span>
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>{detail.client.city}</span>
                  </div>
                </div>

                {/* Header Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedPackage(detail.client.packageTier);
                      setIsPackageModalOpen(true);
                    }}
                    className="whitespace-nowrap shrink-0"
                  >
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    Change package
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsPauseModalOpen(true)}
                    className={cn(
                      'whitespace-nowrap shrink-0',
                      detail.client.status === 'Paused'
                        ? 'border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                        : 'border-amber-300 text-amber-900 hover:bg-amber-50'
                    )}
                  >
                    {detail.client.status === 'Paused' ? (
                      <>
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Resume account
                      </>
                    ) : (
                      <>
                        <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Pause account
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSendPaymentReminder}
                    disabled={isSendingReminder}
                    className="whitespace-nowrap shrink-0"
                  >
                    {isSendingReminder ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        Sending reminder
                      </>
                    ) : (
                      <>
                        <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                        Send reminder for payment
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div
                role="tablist"
                aria-label="Client detail sections"
                className="mt-6 flex items-center gap-6 overflow-x-auto border-t border-slate-200 pt-1"
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'relative py-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 -mb-px',
                        isActive
                          ? 'border-[#0F766E] text-[#0F766E]'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      )}
                    >
                      {tab.label}
                      {tab.count !== undefined && (
                        <span className="ml-1.5 text-xs text-slate-400 tabular-nums">
                          ({tab.count})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Key Contacts */}
                <section className="lg:col-span-5 rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="text-base font-semibold text-slate-900">
                      Key contacts
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Stakeholders receiving approvals and billing alerts
                    </p>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {detail.keyContacts.map((contact) => (
                      <div key={contact.id} className="p-5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">
                            {contact.name}
                          </p>
                          <span className="text-xs text-slate-500">
                            {contact.role}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs text-slate-600">
                          <p className="flex items-center gap-2">
                            <Mail
                              className="h-3.5 w-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                            <span>{contact.email}</span>
                          </p>
                          <p className="flex items-center gap-2 tabular-nums">
                            <Phone
                              className="h-3.5 w-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                            <span>{contact.mobile}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Connected Accounts with Token Expiry Dates */}
                <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Connected accounts & token expiry
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        OAuth access tokens expiring within 7 days are flagged for renewal
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {detail.channels.map((channel) => {
                      const isExpiringSoon =
                        channel.connected &&
                        channel.isMetaToken &&
                        channel.daysUntilExpiry !== null &&
                        channel.daysUntilExpiry <= 7;

                      return (
                        <div
                          key={channel.platform}
                          className={cn(
                            'flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between',
                            isExpiringSoon && 'bg-amber-50/40'
                          )}
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-slate-900">
                                {channel.platform}
                              </p>
                              <span className="text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <span
                                className={cn(
                                  'text-xs font-medium',
                                  channel.connected
                                    ? 'text-[#0F766E]'
                                    : 'text-slate-400'
                                )}
                              >
                                {channel.connected ? 'Connected' : 'Not connected'}
                              </span>
                              {isExpiringSoon && (
                                <span className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900 tabular-nums">
                                  <AlertTriangle
                                    className="h-3 w-3 text-[#F59E0B]"
                                    aria-hidden="true"
                                  />
                                  Expires in {channel.daysUntilExpiry} days
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600">
                              {channel.handle}
                            </p>
                          </div>

                          <div className="text-left sm:text-right">
                            <p className="text-xs text-slate-500">
                              Token expiry
                            </p>
                            <p
                              className={cn(
                                'mt-0.5 text-sm font-medium tabular-nums',
                                isExpiringSoon
                                  ? 'text-amber-900'
                                  : 'text-slate-800'
                              )}
                            >
                              {channel.tokenExpiresAt
                                ? formatDateIST(channel.tokenExpiresAt)
                                : '—'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: CONTENT */}
            {activeTab === 'content' && (
              <div className="space-y-6">
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">
                      Posts this month
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                      {detail.contentStats.postsThisMonth}
                      <span className="text-sm font-normal text-slate-500">
                        {' '}
                        / {detail.contentStats.monthlyTarget}
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Deliverables published or queued in Dec 2026
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">
                      Approval rate
                    </p>
                    <p className="mt-2 text-2xl font-bold text-[#0F766E] tabular-nums">
                      {detail.contentStats.approvalRatePercent}%
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Approved on first submission
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">
                      Avg approval turnaround
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                      {detail.contentStats.avgApprovalHours} hrs
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Time from request to client sign-off
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">
                      Scheduled next 7 days
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                      {detail.contentStats.scheduledNext7Days}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Ready in publishing queue
                    </p>
                  </div>
                </section>

                <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-3">
                    <h2 className="text-base font-semibold text-slate-900">
                      Recent client posts
                    </h2>
                    <Link
                      to="/calendar"
                      className="text-xs font-medium text-[#0F766E] hover:underline"
                    >
                      Open calendar
                    </Link>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {detail.contentStats.recentPosts.map((post) => (
                      <div
                        key={post.id}
                        className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {post.caption}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {post.platform} · {formatDateIST(post.date)} ·{' '}
                            {post.status}
                          </p>
                        </div>
                        {post.postId && (
                          <Link
                            to={`/posts/${post.postId}`}
                            className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap shrink-0"
                          >
                            View post
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 3: BILLING */}
            {activeTab === 'billing' && (
              <div className="space-y-6">
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">
                      Current monthly retainer
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                      {formatINR(detail.client.monthlyPriceInr)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {detail.client.packageTier} plan (excl. 18% GST)
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">
                      Outstanding balance
                    </p>
                    <p
                      className={cn(
                        'mt-2 text-2xl font-bold tabular-nums',
                        detail.client.outstandingInr > 0
                          ? 'text-red-700'
                          : 'text-slate-900'
                      )}
                    >
                      {formatINR(detail.client.outstandingInr)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {detail.client.outstandingInr > 0
                        ? 'Action required — reminder recommended'
                        : 'All issued invoices settled'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">
                      Next renewal date
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                      {detail.client.nextRenewalDate
                        ? formatDateIST(detail.client.nextRenewalDate)
                        : '—'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Asia/Kolkata billing cycle
                    </p>
                  </div>
                </section>

                {/* Invoices List */}
                <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FileText
                        className="h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <h2 className="text-base font-semibold text-slate-900">
                        Invoices
                      </h2>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                          <th scope="col" className="px-5 py-3">
                            Invoice #
                          </th>
                          <th scope="col" className="px-5 py-3">
                            Date
                          </th>
                          <th scope="col" className="px-5 py-3">
                            Description
                          </th>
                          <th scope="col" className="px-5 py-3 text-right">
                            Total (incl. 18% GST)
                          </th>
                          <th scope="col" className="px-5 py-3">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {detail.billing.invoices.map((inv) => (
                          <tr key={inv.id}>
                            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                              {inv.invoiceNumber}
                            </td>
                            <td className="px-5 py-3.5 text-slate-700 tabular-nums whitespace-nowrap">
                              {formatDateIST(inv.issuedAt)}
                            </td>
                            <td className="px-5 py-3.5 text-slate-800">
                              {inv.description}
                            </td>
                            <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                              {formatINR(inv.totalAmountInr)}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <span
                                className={cn(
                                  'text-xs font-medium',
                                  inv.status === 'Paid'
                                    ? 'text-emerald-700'
                                    : inv.status === 'Overdue'
                                      ? 'text-red-700'
                                      : 'text-amber-700'
                                )}
                              >
                                {inv.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Payments List */}
                <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div className="border-b border-slate-200 px-5 py-4 flex items-center gap-2">
                    <CreditCard
                      className="h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    <h2 className="text-base font-semibold text-slate-900">
                      Recent payments
                    </h2>
                  </div>

                  {detail.billing.payments.length === 0 ? (
                    <p className="px-5 py-6 text-sm text-slate-500">
                      No settled payments recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {detail.billing.payments.map((pmt) => (
                        <div
                          key={pmt.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
                        >
                          <div>
                            <p className="font-medium text-slate-900 tabular-nums">
                              {pmt.invoiceNumber} · {pmt.method}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              Settled {formatDateIST(pmt.paidAt)}
                            </p>
                          </div>
                          <span className="font-semibold text-emerald-700 tabular-nums">
                            {formatINR(pmt.amountInr)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 4: NOTES */}
            {activeTab === 'notes' && (
              <div className="space-y-6">
                <section className="rounded-lg border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-semibold text-slate-900">
                    Add internal note
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Visible only to GrowthNest agency team members.
                  </p>

                  <form onSubmit={handleAddNote} className="mt-4 space-y-3">
                    {noteError && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" aria-hidden="true" />
                        <AlertDescription>{noteError}</AlertDescription>
                      </Alert>
                    )}

                    <Label htmlFor="admin-internal-note" className="sr-only">
                      Internal note
                    </Label>
                    <textarea
                      id="admin-internal-note"
                      rows={3}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Log call notes, renewal follow-ups, or token refresh reminders..."
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                    />

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        size="sm"
                        disabled={isAddingNote}
                      >
                        {isAddingNote ? (
                          <>
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                            Saving note
                          </>
                        ) : (
                          <>
                            <MessageSquarePlus
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Add note
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </section>

                <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div className="border-b border-slate-200 px-6 py-4">
                    <h2 className="text-base font-semibold text-slate-900">
                      Internal notes thread
                    </h2>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {detail.notes.map((note) => (
                      <article key={note.id} className="p-6 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">
                              {note.author}
                            </span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-500">
                              {note.authorRole}
                            </span>
                          </div>
                          <span className="text-slate-500 tabular-nums">
                            {formatDateIST(note.createdAt)} ·{' '}
                            {formatTimeIST(note.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700">
                          {note.body}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 5: SUPPORT */}
            {activeTab === 'support' && (
              <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 px-6 py-4 flex items-center gap-2">
                  <LifeBuoy
                    className="h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Support tickets
                    </h2>
                    <p className="text-xs text-slate-500">
                      Client escalations and integration requests
                    </p>
                  </div>
                </div>

                {detail.tickets.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-slate-500">
                    No support tickets filed for this client.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {detail.tickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              {ticket.ticketNumber}
                            </span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={cn(
                                'font-medium',
                                ticket.priority === 'High'
                                  ? 'text-red-700'
                                  : ticket.priority === 'Medium'
                                    ? 'text-amber-700'
                                    : 'text-slate-600'
                              )}
                            >
                              {ticket.priority} priority
                            </span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-500">
                              Assigned to {ticket.assignedTo}
                            </span>
                          </div>

                          <p className="text-sm font-medium text-slate-900">
                            {ticket.subject}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            Updated {formatDateIST(ticket.updatedAt)} ·{' '}
                            {formatTimeIST(ticket.updatedAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Label
                            htmlFor={`ticket-status-${ticket.id}`}
                            className="sr-only"
                          >
                            Status for {ticket.ticketNumber}
                          </Label>
                          <select
                            id={`ticket-status-${ticket.id}`}
                            value={ticket.status}
                            disabled={updatingTicketId === ticket.id}
                            onChange={(e) =>
                              handleTicketStatusChange(
                                ticket.id,
                                e.target.value as AdminClientTicketItem['status']
                              )
                            }
                            className="h-9 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                          >
                            <option value="Open">Open</option>
                            <option value="In progress">In progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {/* Change Package Modal */}
      {isPackageModalOpen && detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="change-package-title"
          onClick={() => {
            if (!isSavingPackage) setIsPackageModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="change-package-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Change client package
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Update monthly retainer plan for {detail.client.businessName}.
                </p>
              </div>
              <button
                type="button"
                disabled={isSavingPackage}
                onClick={() => setIsPackageModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPackageChange} className="mt-4 space-y-3">
              {PACKAGES.map((pkg) => {
                const isSelected = selectedPackage === pkg.tier;
                return (
                  <label
                    key={pkg.tier}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors',
                      isSelected
                        ? 'border-[#0F766E] bg-teal-50/40'
                        : 'border-slate-200 hover:bg-slate-50'
                    )}
                  >
                    <input
                      type="radio"
                      name="clientPackage"
                      value={pkg.tier}
                      checked={isSelected}
                      onChange={() => setSelectedPackage(pkg.tier)}
                      className="mt-1 h-4 w-4 accent-[#0F766E]"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {pkg.tier}
                        </span>
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatINR(pkg.priceInr)}/mo
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {pkg.summary}
                      </p>
                    </div>
                  </label>
                );
              })}

              <div className="flex flex-col-reverse gap-2.5 pt-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPackageModalOpen(false)}
                  disabled={isSavingPackage}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    isSavingPackage ||
                    selectedPackage === detail.client.packageTier
                  }
                >
                  {isSavingPackage ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Updating package
                    </>
                  ) : (
                    'Save package'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pause / Resume Account Modal */}
      {isPauseModalOpen && detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-account-title"
          onClick={() => {
            if (!isUpdatingPause) setIsPauseModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="pause-account-title"
                className="text-lg font-semibold text-slate-900"
              >
                {detail.client.status === 'Paused'
                  ? `Resume ${detail.client.businessName}?`
                  : `Pause ${detail.client.businessName}?`}
              </h2>
              <button
                type="button"
                disabled={isUpdatingPause}
                onClick={() => setIsPauseModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {detail.client.status === 'Paused'
                ? 'Resuming this account restores scheduled social publishing and reactivates monthly retainer billing.'
                : 'Pausing this account temporarily holds all scheduled posts and pauses automated monthly billing until you resume it.'}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPauseModalOpen(false)}
                disabled={isUpdatingPause}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirmPauseToggle}
                disabled={isUpdatingPause}
              >
                {isUpdatingPause ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Updating status
                  </>
                ) : detail.client.status === 'Paused' ? (
                  'Resume account'
                ) : (
                  'Confirm pause'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
