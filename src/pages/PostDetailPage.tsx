import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  ImageOff,
  Loader2,
  LogOut,
  MessageSquare,
  RotateCcw,
  Send,
  X,
  XCircle,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Checkbox } from '@/src/components/ui/checkbox';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { formatDateIST, formatTimeIST } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';
import {
  addPostComment,
  ApiError,
  clearAuthSession,
  editPostContent,
  fetchPostDetail,
  getAuthSession,
  PostDetail,
  PostPlatform,
  PostStatus,
  PostTimelineEvent,
  publishPostNow,
  reschedulePost,
  submitPostDecision,
} from '@/src/services/api';

type ViewMode = 'active' | 'not_found' | 'error';

const ALL_PLATFORMS: PostPlatform[] = [
  'Instagram',
  'Facebook',
  'WhatsApp Business',
];

function PostStatusBadge({ status }: { status: PostStatus }) {
  if (status === 'Approved') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-[#0F766E] whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Approved
      </span>
    );
  }
  if (status === 'Published') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 whitespace-nowrap shrink-0">
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        Published
      </span>
    );
  }
  if (status === 'Changes requested') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 whitespace-nowrap shrink-0">
        <Edit3 className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
        Changes requested
      </span>
    );
  }
  if (status === 'Rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 whitespace-nowrap shrink-0">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      Pending approval
    </span>
  );
}

function TimelineIcon({ type }: { type: PostTimelineEvent['type'] }) {
  switch (type) {
    case 'approved':
    case 'published':
      return <CheckCircle2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />;
    case 'changes_requested':
      return <Edit3 className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />;
    case 'rejected':
      return <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />;
    case 'comment':
      return <MessageSquare className="h-4 w-4 text-slate-600" aria-hidden="true" />;
    case 'rescheduled':
      return <CalendarClock className="h-4 w-4 text-slate-600" aria-hidden="true" />;
    default:
      return <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />;
  }
}

export function PostDetailPage() {
  const { id = 'post_101' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const session = getAuthSession();

  const [roleMode, setRoleMode] = useState<'CLIENT' | 'AGENCY_ADMIN'>(
    session?.user.role === 'AGENCY_ADMIN' ? 'AGENCY_ADMIN' : 'CLIENT'
  );
  const [viewMode, setViewMode] = useState<ViewMode>('active');

  const [post, setPost] = useState<PostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isActing, setIsActing] = useState(false);

  // Client Request Changes inline form
  const [showChangesBox, setShowChangesBox] = useState(false);
  const [changesNote, setChangesNote] = useState('');
  const [changesError, setChangesError] = useState<string | undefined>();

  // Client Reject inline confirmation/reason
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Comments thread state
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | undefined>();
  const [isPostingComment, setIsPostingComment] = useState(false);

  // Admin Edit modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editHashtags, setEditHashtags] = useState('');
  const [editPlatforms, setEditPlatforms] = useState<PostPlatform[]>([]);
  const [editFormError, setEditFormError] = useState<string | null>(null);

  // Admin Reschedule modal
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('2026-12-09');
  const [rescheduleTime, setRescheduleTime] = useState('11:00');
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  // Admin Publish Now confirmation modal
  const [showPublishModal, setShowPublishModal] = useState(false);

  const loadPost = useCallback(async (postId: string, mode: ViewMode) => {
    setIsLoading(true);
    setLoadError(null);
    setIsNotFound(false);
    setActionError(null);
    setActionFeedback(null);
    setImageFailed(false);
    setShowChangesBox(false);
    setShowRejectBox(false);

    try {
      const data = await fetchPostDetail(postId, {
        simulateError: mode === 'error',
        simulateNotFound: mode === 'not_found',
      });
      setPost(data);
    } catch (err) {
      setPost(null);
      if (err instanceof ApiError && err.status === 404) {
        setIsNotFound(true);
      } else if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Unable to load post details. Please retry.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPost(id, viewMode);
  }, [id, viewMode, loadPost]);

  const actorName =
    roleMode === 'AGENCY_ADMIN'
      ? 'Rohan Mehta'
      : session?.user.name ?? 'Ananya Sharma';

  const handleApprove = async () => {
    if (!post) return;
    setActionError(null);
    setActionFeedback(null);
    setIsActing(true);
    try {
      const updated = await submitPostDecision({
        postId: post.id,
        decision: 'Approved',
        actorName,
      });
      setPost(updated);
      setShowChangesBox(false);
      setShowRejectBox(false);
      setActionFeedback('Post approved for scheduled publishing.');
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Unable to approve post.'
      );
    } finally {
      setIsActing(false);
    }
  };

  const handleSubmitChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    if (!changesNote.trim()) {
      setChangesError('Describe the changes you would like.');
      return;
    }
    setChangesError(undefined);
    setActionError(null);
    setActionFeedback(null);
    setIsActing(true);
    try {
      const updated = await submitPostDecision({
        postId: post.id,
        decision: 'Changes requested',
        note: changesNote,
        actorName,
      });
      setPost(updated);
      setChangesNote('');
      setShowChangesBox(false);
      setActionFeedback('Your change request was sent to the GrowthNest team.');
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Unable to submit change request.'
      );
    } finally {
      setIsActing(false);
    }
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    setActionError(null);
    setActionFeedback(null);
    setIsActing(true);
    try {
      const updated = await submitPostDecision({
        postId: post.id,
        decision: 'Rejected',
        note: rejectReason.trim() || 'Post rejected by client.',
        actorName,
      });
      setPost(updated);
      setRejectReason('');
      setShowRejectBox(false);
      setActionFeedback('Post marked as rejected.');
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Unable to reject post.'
      );
    } finally {
      setIsActing(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    if (!commentText.trim()) {
      setCommentError('Write a comment before posting.');
      return;
    }
    setCommentError(undefined);
    setIsPostingComment(true);
    try {
      const updated = await addPostComment({
        postId: post.id,
        body: commentText,
        authorName: actorName,
        authorRole: roleMode === 'AGENCY_ADMIN' ? 'Agency team' : 'Client',
      });
      setPost(updated);
      setCommentText('');
    } catch (err) {
      setCommentError(
        err instanceof ApiError ? err.message : 'Unable to post comment.'
      );
    } finally {
      setIsPostingComment(false);
    }
  };

  const openEditModal = () => {
    if (!post) return;
    setEditTitle(post.title);
    setEditCaption(post.caption);
    setEditHashtags(post.hashtags);
    setEditPlatforms([...post.platforms]);
    setEditFormError(null);
    setShowEditModal(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    if (!editTitle.trim() || !editCaption.trim()) {
      setEditFormError('Title and caption are required.');
      return;
    }
    if (editPlatforms.length === 0) {
      setEditFormError('Select at least one platform.');
      return;
    }
    setEditFormError(null);
    setIsActing(true);
    try {
      const updated = await editPostContent({
        postId: post.id,
        title: editTitle,
        caption: editCaption,
        hashtags: editHashtags,
        platforms: editPlatforms,
        actorName,
      });
      setPost(updated);
      setShowEditModal(false);
      setActionFeedback('Post content updated.');
    } catch (err) {
      setEditFormError(
        err instanceof ApiError ? err.message : 'Unable to save edits.'
      );
    } finally {
      setIsActing(false);
    }
  };

  const openRescheduleModal = () => {
    if (!post) return;
    const d = new Date(post.scheduledDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    setRescheduleDate(`${yyyy}-${mm}-${dd}`);
    setRescheduleTime('11:00');
    setRescheduleError(null);
    setShowRescheduleModal(true);
  };

  const handleSaveReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    if (!rescheduleDate || !rescheduleTime) {
      setRescheduleError('Select both a date and time.');
      return;
    }
    setRescheduleError(null);
    setIsActing(true);
    try {
      const updated = await reschedulePost({
        postId: post.id,
        dateYMD: rescheduleDate,
        time24: rescheduleTime,
        actorName,
      });
      setPost(updated);
      setShowRescheduleModal(false);
      setActionFeedback('Post schedule updated.');
    } catch (err) {
      setRescheduleError(
        err instanceof ApiError ? err.message : 'Unable to reschedule post.'
      );
    } finally {
      setIsActing(false);
    }
  };

  const handleConfirmPublishNow = async () => {
    if (!post) return;
    setActionError(null);
    setIsActing(true);
    try {
      const updated = await publishPostNow({
        postId: post.id,
        actorName,
      });
      setPost(updated);
      setShowPublishModal(false);
      setActionFeedback(
        `Post published immediately to ${updated.platforms.join(', ')}.`
      );
    } catch (err) {
      setShowPublishModal(false);
      setActionError(
        err instanceof ApiError ? err.message : 'Unable to publish post.'
      );
    } finally {
      setIsActing(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link to="/dashboard" className="shrink-0">
            <BrandMark variant="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/dashboard"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Dashboard
            </Link>
            <Link
              to="/calendar"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Calendar
            </Link>
            <Link
              to="/history"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Post history
            </Link>
            <Link
              to="/media"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Media library
            </Link>
            <Link
              to="/settings/business-profile"
              className="hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Settings
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {session ? (
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Log out
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/login')}
              >
                Log in
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        {/* Back link + Role & State Switcher */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 w-fit"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to dashboard
            </Link>
            <Link
              to="/calendar"
              className="text-sm font-medium text-[#0F766E] hover:underline whitespace-nowrap"
            >
              View calendar
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Role Toggle (Client vs Admin) */}
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1"
              role="group"
              aria-label="Preview role"
            >
              <button
                type="button"
                onClick={() => setRoleMode('CLIENT')}
                className={cn(
                  'px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap',
                  roleMode === 'CLIENT'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Client view
              </button>
              <button
                type="button"
                onClick={() => setRoleMode('AGENCY_ADMIN')}
                className={cn(
                  'px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap',
                  roleMode === 'AGENCY_ADMIN'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Admin view
              </button>
            </div>

            {/* Data State Switcher */}
            <div
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1"
              role="group"
              aria-label="Preview state"
            >
              {(
                [
                  { id: 'active', label: 'Active' },
                  { id: 'not_found', label: 'Empty' },
                  { id: 'error', label: 'Error' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewMode(item.id)}
                  className={cn(
                    'px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap',
                    viewMode === item.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            aria-busy="true"
            aria-label="Loading post details"
          >
            <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-6 space-y-5">
              <div className="h-7 w-64 rounded bg-slate-200 animate-pulse" />
              <div className="aspect-[4/3] w-full rounded bg-slate-100 animate-pulse" />
              <div className="h-16 w-full rounded bg-slate-100 animate-pulse" />
            </div>
            <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 space-y-4 h-80">
              <div className="h-5 w-40 rounded bg-slate-200 animate-pulse" />
              <div className="h-12 w-full rounded bg-slate-100 animate-pulse" />
              <div className="h-12 w-full rounded bg-slate-100 animate-pulse" />
            </div>
          </div>
        )}

        {/* Not Found / Empty State */}
        {!isLoading && isNotFound && (
          <section className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
            <h1 className="text-lg font-semibold text-slate-900">
              Post not found
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              This post may have been removed or the link is incomplete. Return
              to your dashboard to review scheduled posts.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setViewMode('active');
                  navigate('/posts/post_101');
                }}
              >
                Open sample post
              </Button>
              <Button type="button" onClick={() => navigate('/dashboard')}>
                Back to dashboard
              </Button>
            </div>
          </section>
        )}

        {/* Error State */}
        {!isLoading && loadError && (
          <Alert variant="destructive" className="items-center justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <AlertTitle>Could not load post</AlertTitle>
                <AlertDescription className="mt-1">{loadError}</AlertDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setViewMode('active');
                loadPost(id, 'active');
              }}
              className="shrink-0 bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </Alert>
        )}

        {/* Populated Post Detail View */}
        {!isLoading && !loadError && !isNotFound && post && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Column: Full Post Preview, Actions, and Comments */}
            <div className="lg:col-span-7 space-y-6">
              {/* Post Header + Actions */}
              <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-800">
                        {post.platforms.join(' · ')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatDateIST(post.scheduledDate)} ·{' '}
                        {post.scheduledTimeIST}
                      </span>
                    </div>
                    <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                      {post.title}
                    </h1>
                  </div>
                  <PostStatusBadge status={post.status} />
                </div>

                {actionFeedback && (
                  <Alert variant="success" aria-live="polite">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
                    <AlertDescription>{actionFeedback}</AlertDescription>
                  </Alert>
                )}

                {actionError && (
                  <Alert variant="destructive" aria-live="polite">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                    <AlertDescription>{actionError}</AlertDescription>
                  </Alert>
                )}

                {/* Full Post Preview Card */}
                <div
                  aria-label="Full post preview"
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5"
                >
                  <div className="mx-auto max-w-lg rounded-md border border-slate-200 bg-white overflow-hidden">
                    {/* Social Profile Header */}
                    <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-xs font-semibold text-white">
                          SC
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {post.businessName}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {post.businessHandle}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 whitespace-nowrap">
                        {post.platforms[0]}
                      </span>
                    </div>

                    {/* Media Preview (or WhatsApp Message Preview) */}
                    {post.mediaUrl ? (
                      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                        {!imageFailed ? (
                          <img
                            src={post.mediaUrl}
                            alt={post.mediaAlt}
                            referrerPolicy="no-referrer"
                            onError={() => setImageFailed(true)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 p-6 text-center text-slate-500">
                            <ImageOff className="h-8 w-8" aria-hidden="true" />
                            <span className="text-xs">{post.title}</span>
                          </div>
                        )}
                      </div>
                    ) : null}

                    {/* Caption & Hashtags */}
                    <div className="p-4 space-y-2">
                      <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">
                        {post.caption}
                      </p>
                      {post.hashtags && (
                        <p className="text-xs text-[#0F766E] font-medium">
                          {post.hashtags}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Client Actions */}
                {post.status !== 'Published' && (
                  <div className="space-y-4 border-t border-slate-200 pt-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button
                        type="button"
                        onClick={handleApprove}
                        disabled={isActing || post.status === 'Approved'}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Approve
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowChangesBox((prev) => !prev);
                          setShowRejectBox(false);
                          setChangesError(undefined);
                        }}
                        disabled={isActing}
                      >
                        Request changes
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowRejectBox((prev) => !prev);
                          setShowChangesBox(false);
                        }}
                        disabled={isActing || post.status === 'Rejected'}
                        className="text-red-700 border-red-200 hover:bg-red-50 hover:border-red-300"
                      >
                        Reject
                      </Button>
                    </div>

                    {/* Request Changes Text Box */}
                    {showChangesBox && (
                      <form
                        onSubmit={handleSubmitChanges}
                        className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-3"
                      >
                        <div className="space-y-1.5">
                          <Label htmlFor="request-changes-note">
                            What changes would you like?
                          </Label>
                          <textarea
                            id="request-changes-note"
                            rows={3}
                            placeholder="For example: Add the festive discount code SPICE10 in the caption."
                            value={changesNote}
                            onChange={(e) => {
                              setChangesNote(e.target.value);
                              if (changesError) setChangesError(undefined);
                            }}
                            disabled={isActing}
                            className="flex w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/20 focus-visible:border-[#0F766E]"
                          />
                          {changesError && (
                            <p
                              role="alert"
                              className="text-xs font-medium text-red-600"
                            >
                              {changesError}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button type="submit" size="sm" disabled={isActing}>
                            {isActing ? 'Sending...' : 'Send change request'}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowChangesBox(false)}
                            disabled={isActing}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    )}

                    {/* Reject Confirmation Box */}
                    {showRejectBox && (
                      <form
                        onSubmit={handleConfirmReject}
                        className="rounded-md border border-red-200 bg-red-50/70 p-4 space-y-3"
                      >
                        <div className="space-y-1.5">
                          <Label htmlFor="reject-reason">
                            Reason for rejecting (optional)
                          </Label>
                          <Input
                            id="reject-reason"
                            placeholder="For example: This promotion has ended."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            disabled={isActing}
                            className="bg-white"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="submit"
                            size="sm"
                            disabled={isActing}
                            className="bg-red-600 hover:bg-red-700 text-white"
                          >
                            {isActing ? 'Rejecting...' : 'Confirm reject'}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowRejectBox(false)}
                            disabled={isActing}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* Admin-Only Actions */}
                {roleMode === 'AGENCY_ADMIN' && (
                  <div className="border-t border-slate-200 pt-4 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-600">
                      Agency team controls
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={openEditModal}
                        disabled={isActing || post.status === 'Published'}
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={openRescheduleModal}
                        disabled={isActing || post.status === 'Published'}
                      >
                        <CalendarClock
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Reschedule
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setShowPublishModal(true)}
                        disabled={isActing || post.status === 'Published'}
                        className="bg-[#F59E0B] text-slate-950 hover:bg-amber-500"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Publish now
                      </Button>
                    </div>
                  </div>
                )}
              </section>

              {/* Comments Thread */}
              <section
                aria-label="Comments thread"
                className="rounded-lg border border-slate-200 bg-white p-6 space-y-5"
              >
                <h2 className="text-base font-semibold text-slate-900">
                  Comments ({post.comments.length})
                </h2>

                {post.comments.length === 0 ? (
                  <p className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                    No comments yet. Leave a note for the GrowthNest team below.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900">
                            {comment.authorName}{' '}
                            <span className="font-normal text-slate-500">
                              · {comment.authorRole}
                            </span>
                          </span>
                          <span className="text-slate-500 tabular-nums">
                            {formatDateIST(comment.createdAt)} ·{' '}
                            {formatTimeIST(comment.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                          {comment.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleAddComment}
                  className="border-t border-slate-200 pt-4 space-y-3"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="new-comment-input">Add a comment</Label>
                    <textarea
                      id="new-comment-input"
                      rows={2}
                      placeholder="Write a reply or note..."
                      value={commentText}
                      onChange={(e) => {
                        setCommentText(e.target.value);
                        if (commentError) setCommentError(undefined);
                      }}
                      disabled={isPostingComment}
                      className="flex w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/20 focus-visible:border-[#0F766E]"
                    />
                    {commentError && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-red-600"
                      >
                        {commentError}
                      </p>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isPostingComment}
                    >
                      {isPostingComment ? (
                        <>
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                          Posting...
                        </>
                      ) : (
                        'Post comment'
                      )}
                    </Button>
                  </div>
                </form>
              </section>
            </div>

            {/* Right Column: Activity Timeline */}
            <aside
              aria-label="Activity timeline"
              className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 space-y-5"
            >
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Activity timeline
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  All times shown in Asia/Kolkata (IST).
                </p>
              </div>

              <ol className="space-y-4">
                {post.timeline.map((event) => (
                  <li key={event.id} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50">
                      <TimelineIcon type={event.type} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm text-slate-800 leading-snug">
                        <span className="font-medium text-slate-900">
                          {event.actorName}
                        </span>{' '}
                        <span className="text-slate-600">
                          ({event.actorRole})
                        </span>
                      </p>
                      <p className="text-sm text-slate-700">{event.summary}</p>
                      {event.note && (
                        <p className="mt-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                          “{event.note}”
                        </p>
                      )}
                      <p className="text-xs text-slate-500 tabular-nums pt-0.5">
                        {formatDateIST(event.timestamp)} ·{' '}
                        {formatTimeIST(event.timestamp)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        )}
      </main>

      {/* Admin Modal: Edit Post */}
      {showEditModal && post && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="edit-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                Edit post
              </h2>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                aria-label="Close"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {editFormError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <AlertDescription>{editFormError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="edit-post-title">Post title</Label>
              <Input
                id="edit-post-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                disabled={isActing}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-post-caption">Caption</Label>
              <textarea
                id="edit-post-caption"
                rows={4}
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                disabled={isActing}
                className="flex w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/20 focus-visible:border-[#0F766E]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-post-hashtags">Hashtags (optional)</Label>
              <Input
                id="edit-post-hashtags"
                value={editHashtags}
                onChange={(e) => setEditHashtags(e.target.value)}
                disabled={isActing}
              />
            </div>

            <div className="space-y-2">
              <Label>Platforms</Label>
              <div className="flex flex-wrap gap-3">
                {ALL_PLATFORMS.map((platform) => {
                  const checked = editPlatforms.includes(platform);
                  return (
                    <label
                      key={platform}
                      className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() =>
                          setEditPlatforms((prev) =>
                            prev.includes(platform)
                              ? prev.filter((p) => p !== platform)
                              : [...prev, platform]
                          )
                        }
                        disabled={isActing}
                      />
                      <span>{platform}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowEditModal(false)}
                disabled={isActing}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isActing}>
                {isActing ? 'Saving...' : 'Save changes'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Modal: Reschedule Post */}
      {showRescheduleModal && post && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reschedule-modal-title"
        >
          <form
            onSubmit={handleSaveReschedule}
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="reschedule-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                Reschedule post
              </h2>
              <button
                type="button"
                onClick={() => setShowRescheduleModal(false)}
                aria-label="Close"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {rescheduleError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <AlertDescription>{rescheduleError}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reschedule-date">Date</Label>
                <Input
                  id="reschedule-date"
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  disabled={isActing}
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reschedule-time">Time (IST)</Label>
                <Input
                  id="reschedule-time"
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  disabled={isActing}
                  className="tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowRescheduleModal(false)}
                disabled={isActing}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isActing}>
                {isActing ? 'Saving...' : 'Save schedule'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Confirmation Modal: Publish Now */}
      {showPublishModal && post && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-modal-title"
        >
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="publish-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                Publish this post now?
              </h2>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                aria-label="Close"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              “{post.title}” will publish immediately to{' '}
              <span className="font-medium text-slate-900">
                {post.platforms.join(', ')}
              </span>
              . Customers will see it right away.
            </p>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPublishModal(false)}
                disabled={isActing}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirmPublishNow}
                disabled={isActing}
              >
                {isActing ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Publishing...
                  </>
                ) : (
                  'Confirm and publish'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
