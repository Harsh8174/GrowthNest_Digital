import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Heart,
  Image as ImageIcon,
  Loader2,
  LogOut,
  MessageCircle,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  ThumbsUp,
  Upload,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Checkbox } from '@/src/components/ui/checkbox';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { cn } from '@/src/lib/utils';
import {
  ApiError,
  clearAuthSession,
  CreateFullPostResult,
  CreatePostContext,
  fetchCreatePostContext,
  generateAiPostImage,
  getAuthSession,
  submitCreatedPost,
} from '@/src/services/api';

type PlatformChoice = 'Facebook' | 'Instagram';
type PreviewTab = 'both' | 'instagram' | 'facebook';
type PageScenario = 'default' | 'empty' | 'error';

interface UploadedImageItem {
  id: string;
  url: string;
  alt: string;
  source: 'upload' | 'ai';
  isObjectUrl?: boolean;
}

const INSTAGRAM_MAX_CHARS = 2200;
const INSTAGRAM_WARN_THRESHOLD = 1980; // 90%
const FACEBOOK_MAX_CHARS = 63206;
const FACEBOOK_WARN_THRESHOLD = 56885; // 90%
const MAX_IMAGES = 10;

const AI_PROMPT_STARTERS = [
  'Wooden festive spice gift hamper with brass ribbon on warm travertine stone',
  'Overhead wholesale spice kraft pouches and brochure on linen surface',
  'Roasted red Guntur chillies and cumin seeds in a hammered brass tray',
];

const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatDateKeyDDMMMYYYY(dateKey: string): string {
  if (!dateKey || !dateKey.includes('-')) return 'Select date';
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return 'Select date';
  return `${String(d).padStart(2, '0')} ${MONTH_NAMES_SHORT[m - 1]} ${y}`;
}

function formatTime24To12IST(time24: string): string {
  if (!time24 || !time24.includes(':')) return '11:00 AM IST';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return '11:00 AM IST';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix} IST`;
}

export function CreatePostPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getAuthSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const createdObjectUrlsRef = useRef<string[]>([]);

  const mediaFromLibrary = (
    location.state as {
      mediaToAttach?: {
        id: string;
        url: string;
        alt: string;
        source: 'upload' | 'ai';
      };
    } | null
  )?.mediaToAttach;

  const [scenario, setScenario] = useState<PageScenario>('default');
  const [context, setContext] = useState<CreatePostContext | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form state
  const [platforms, setPlatforms] = useState<PlatformChoice[]>([
    'Instagram',
    'Facebook',
  ]);
  const [caption, setCaption] = useState(
    'Celebrate the season with our handpicked SpiceCraft festive gift box — stone-ground masala blends and Kashmiri saffron packed fresh in Kochi.'
  );
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([
    '#SpiceCraftIndia',
    '#SmallBatch',
  ]);
  const [customHashtagInput, setCustomHashtagInput] = useState('');
  const [images, setImages] = useState<UploadedImageItem[]>(() =>
    mediaFromLibrary
      ? [
          {
            id: `lib_${mediaFromLibrary.id}`,
            url: mediaFromLibrary.url,
            alt: mediaFromLibrary.alt,
            source: mediaFromLibrary.source,
          },
        ]
      : [
          {
            id: 'img_initial_1',
            url: '/src/assets/images/post_festive_hampers_1796541660814.jpg',
            alt: 'Wooden spice gift box with brass ribbon and spice jars',
            source: 'upload',
          },
        ]
  );

  // Drag-and-drop upload + image reorder state
  const [isDropZoneActive, setIsDropZoneActive] = useState(false);
  const [draggingImageId, setDraggingImageId] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  // AI Image Prompt Box state
  const [isAiBoxOpen, setIsAiBoxOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiError, setAiError] = useState<string | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // Schedule date & time (Asia/Kolkata)
  const [dateKey, setDateKey] = useState('2026-12-09');
  const [time24, setTime24] = useState('11:00');

  // Preview controls
  const [previewTab, setPreviewTab] = useState<PreviewTab>('both');
  const [igCarouselIdx, setIgCarouselIdx] = useState(0);

  // Submission state
  const [formErrors, setFormErrors] = useState<{
    platforms?: string;
    caption?: string;
    schedule?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittingAction, setSubmittingAction] = useState<
    'draft' | 'request_approval' | 'schedule' | null
  >(null);
  const [savedResult, setSavedResult] = useState<CreateFullPostResult | null>(
    null
  );

  const loadComposerContext = useCallback(async (mode: PageScenario) => {
    setIsLoading(true);
    setLoadError(null);
    setSavedResult(null);
    try {
      const ctx = await fetchCreatePostContext({
        simulateError: mode === 'error',
      });
      setContext(ctx);
      if (mode === 'empty') {
        setPlatforms(['Instagram', 'Facebook']);
        setCaption('');
        setSelectedHashtags([]);
        setImages([]);
        setDateKey(ctx.defaultDateKey);
        setTime24(ctx.defaultTime24);
      } else {
        setDateKey(ctx.defaultDateKey);
        setTime24(ctx.defaultTime24);
      }
    } catch (err) {
      setContext(null);
      setLoadError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load composer settings. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComposerContext(scenario);
  }, [loadComposerContext, scenario]);

  useEffect(() => {
    const urls = createdObjectUrlsRef.current;
    return () => {
      for (const u of urls) {
        URL.revokeObjectURL(u);
      }
    };
  }, []);

  useEffect(() => {
    if (igCarouselIdx >= images.length && images.length > 0) {
      setIgCarouselIdx(images.length - 1);
    } else if (images.length === 0) {
      setIgCarouselIdx(0);
    }
  }, [images.length, igCarouselIdx]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const togglePlatform = (platform: PlatformChoice) => {
    setFormErrors((prev) => ({ ...prev, platforms: undefined }));
    setPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  const hashtagsText = useMemo(
    () => selectedHashtags.join(' '),
    [selectedHashtags]
  );

  const fullCaptionText = useMemo(() => {
    const trimmedCaption = caption.trim();
    if (!trimmedCaption && !hashtagsText) return '';
    if (!hashtagsText) return caption;
    if (!trimmedCaption) return hashtagsText;
    return `${caption}\n\n${hashtagsText}`;
  }, [caption, hashtagsText]);

  const captionLength = caption.length;
  const hasInstagram = platforms.includes('Instagram');
  const hasFacebook = platforms.includes('Facebook');

  const igNearLimit =
    hasInstagram &&
    captionLength >= INSTAGRAM_WARN_THRESHOLD &&
    captionLength <= INSTAGRAM_MAX_CHARS;
  const igOverLimit = hasInstagram && captionLength > INSTAGRAM_MAX_CHARS;

  const fbNearLimit =
    hasFacebook &&
    captionLength >= FACEBOOK_WARN_THRESHOLD &&
    captionLength <= FACEBOOK_MAX_CHARS;
  const fbOverLimit = hasFacebook && captionLength > FACEBOOK_MAX_CHARS;

  const toggleHashtag = (tag: string) => {
    setSelectedHashtags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomHashtag = () => {
    const raw = customHashtagInput.trim().replace(/\s+/g, '');
    if (!raw) return;
    const normalized = raw.startsWith('#') ? raw : `#${raw}`;
    if (!selectedHashtags.includes(normalized)) {
      setSelectedHashtags((prev) => [...prev, normalized]);
    }
    setCustomHashtagInput('');
  };

  const processFiles = (files: FileList | File[]) => {
    setImageError(null);
    const list = Array.from(files);
    if (list.length === 0) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setImageError('You can attach up to 10 images per post.');
      return;
    }

    const acceptedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    const validFiles = list.filter((f) => acceptedTypes.includes(f.type));
    if (validFiles.length < list.length) {
      setImageError('Only PNG, JPG, and WebP images are supported.');
    }

    if (validFiles.length > remainingSlots) {
      setImageError(
        `Maximum 10 images allowed. Only the first ${remainingSlots} image(s) were added.`
      );
    }

    const toAdd = validFiles.slice(0, remainingSlots).map((file, idx) => {
      const url = URL.createObjectURL(file);
      createdObjectUrlsRef.current.push(url);
      return {
        id: `img_up_${Date.now()}_${idx}`,
        url,
        alt: file.name.replace(/\.[^/.]+$/, ''),
        source: 'upload' as const,
        isObjectUrl: true,
      };
    });

    if (toAdd.length > 0) {
      setImages((prev) => [...prev, ...toAdd]);
    }
  };

  const handleDropZoneDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDropZoneActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleImageDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    id: string
  ) => {
    setDraggingImageId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleImageDropReorder = (
    e: React.DragEvent<HTMLDivElement>,
    targetId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const sourceId = e.dataTransfer.getData('text/plain') || draggingImageId;
    setDraggingImageId(null);
    if (!sourceId || sourceId === targetId) return;

    setImages((prev) => {
      const fromIndex = prev.findIndex((img) => img.id === sourceId);
      const toIndex = prev.findIndex((img) => img.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
    setImageError(null);
  };

  const handleGenerateAiImage = async () => {
    if (images.length >= MAX_IMAGES) {
      setAiError('Maximum 10 images reached. Remove one before generating.');
      return;
    }
    setIsGeneratingAi(true);
    setAiError(null);
    try {
      const generated = await generateAiPostImage(aiPrompt);
      setImages((prev) => [
        ...prev,
        {
          id: `img_ai_${Date.now()}`,
          url: generated.url,
          alt: generated.alt,
          source: 'ai',
        },
      ]);
      setAiPrompt('');
      setIsAiBoxOpen(false);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Unable to generate image right now.'
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSubmitAction = async (
    action: 'draft' | 'request_approval' | 'schedule'
  ) => {
    const nextErrors: typeof formErrors = {};
    setSubmitError(null);
    setSavedResult(null);

    if (platforms.length === 0) {
      nextErrors.platforms = 'Select at least one platform (Facebook or Instagram).';
    }

    if (action !== 'draft' && !caption.trim()) {
      nextErrors.caption = 'Write a caption before submitting or scheduling.';
    }

    if (igOverLimit) {
      nextErrors.caption =
        'Caption exceeds Instagram’s 2,200-character limit.';
    } else if (fbOverLimit) {
      nextErrors.caption =
        'Caption exceeds Facebook’s 63,206-character limit.';
    }

    if (action !== 'draft' && (!dateKey || !time24)) {
      nextErrors.schedule =
        'Choose both a scheduled date and time in Asia/Kolkata (IST).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setSubmittingAction(action);
    try {
      const result = await submitCreatedPost({
        platforms,
        caption,
        hashtags: selectedHashtags,
        images: images.map((img) => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
        })),
        action,
        dateKey,
        time24,
      });
      setSavedResult(result);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not save this post. Please try again.'
      );
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleResetForAnother = () => {
    setSavedResult(null);
    setCaption('');
    setSelectedHashtags(['#SpiceCraftIndia']);
    setImages([]);
    setFormErrors({});
    setSubmitError(null);
  };

  const allSuggestedHashtags = useMemo(() => {
    const base = context?.suggestedHashtags ?? [];
    const extras = selectedHashtags.filter((t) => !base.includes(t));
    return [...base, ...extras];
  }, [context, selectedHashtags]);

  const showInstagramPreview =
    previewTab === 'instagram' || (previewTab === 'both' && hasInstagram);
  const showFacebookPreview =
    previewTab === 'facebook' || (previewTab === 'both' && hasFacebook);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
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
              to="/posts/new"
              className="text-slate-900 hover:text-[#0F766E] whitespace-nowrap shrink-0"
            >
              Create post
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
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0F766E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to calendar
            </Link>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900">
              Create post
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Write your caption, pick hashtags, attach up to 10 images, and
              preview how it looks before scheduling.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
            <span className="text-slate-500 mr-1">Preview:</span>
            {(
              [
                { id: 'default', label: 'Sample' },
                { id: 'empty', label: 'Blank' },
                { id: 'error', label: 'Error' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScenario(opt.id)}
                className={cn(
                  'rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                  scenario === opt.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            aria-busy="true"
            aria-label="Loading post composer"
          >
            <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-6 space-y-5">
              <div className="h-14 rounded bg-slate-100 animate-pulse" />
              <div className="h-36 rounded bg-slate-100 animate-pulse" />
              <div className="h-24 rounded bg-slate-100 animate-pulse" />
              <div className="h-32 rounded bg-slate-100 animate-pulse" />
            </div>
            <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 space-y-4 h-96">
              <div className="h-5 w-40 rounded bg-slate-200 animate-pulse" />
              <div className="h-64 rounded bg-slate-100 animate-pulse" />
            </div>
          </div>
        )}

        {/* Load Error State */}
        {!isLoading && loadError && (
          <Alert variant="destructive" className="items-center justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <AlertTitle>Could not load post composer</AlertTitle>
                <AlertDescription className="mt-1">{loadError}</AlertDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setScenario('default');
                loadComposerContext('default');
              }}
              className="shrink-0 bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </Alert>
        )}

        {/* Main 2-Column Split: Left Form + Right Live Preview */}
        {!isLoading && !loadError && context && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Side: Post Creation Form */}
            <div className="lg:col-span-7 space-y-6">
              {savedResult && (
                <Alert
                  variant="success"
                  className="flex-col sm:flex-row sm:items-center justify-between gap-4"
                  aria-live="polite"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-700" />
                    <div>
                      <AlertTitle>
                        {savedResult.status === 'Draft'
                          ? 'Saved as draft'
                          : savedResult.status === 'Scheduled'
                            ? 'Post scheduled'
                            : 'Sent for approval'}
                      </AlertTitle>
                      <AlertDescription className="mt-0.5 tabular-nums">
                        {formatDateKeyDDMMMYYYY(savedResult.scheduledDateKey)} ·{' '}
                        {savedResult.scheduledTimeIST}
                      </AlertDescription>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetForAnother}
                      className="bg-white"
                    >
                      Create another
                    </Button>
                    <Button type="button" size="sm" asChild>
                      <Link to="/calendar">
                        View calendar
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </Alert>
              )}

              {submitError && (
                <Alert variant="destructive" aria-live="polite">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <AlertDescription>{submitError}</AlertDescription>
                </Alert>
              )}

              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-7">
                {/* 1. Platform Checkboxes */}
                <fieldset className="space-y-3">
                  <div>
                    <legend className="text-sm font-semibold text-slate-900">
                      Platforms
                    </legend>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Choose where this post will publish.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(['Instagram', 'Facebook'] as const).map((platform) => {
                      const checked = platforms.includes(platform);
                      const id = `platform-${platform.toLowerCase()}`;
                      return (
                        <label
                          key={platform}
                          htmlFor={id}
                          className={cn(
                            'flex cursor-pointer items-center justify-between gap-3 rounded-md border px-4 py-3 text-sm transition-colors',
                            checked
                              ? 'border-[#0F766E] bg-teal-50/60 text-slate-900 font-medium'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          )}
                        >
                          <div className="flex items-center gap-2.5">
                            <Checkbox
                              id={id}
                              checked={checked}
                              onCheckedChange={() => togglePlatform(platform)}
                            />
                            <span>{platform}</span>
                          </div>
                          <span className="text-xs text-slate-500 font-normal">
                            {platform === 'Instagram'
                              ? context.instagramHandle
                              : context.facebookPageName}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {formErrors.platforms && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-red-600"
                    >
                      {formErrors.platforms}
                    </p>
                  )}
                </fieldset>

                {/* 2. Caption Textarea with Character Counter */}
                <div className="space-y-2.5 border-t border-slate-100 pt-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Label
                      htmlFor="post-caption"
                      className="text-sm font-semibold text-slate-900"
                    >
                      Caption
                    </Label>
                    <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                      {hasInstagram && (
                        <span
                          className={cn(
                            'font-medium',
                            igOverLimit
                              ? 'text-red-600'
                              : igNearLimit
                                ? 'text-amber-700'
                                : 'text-slate-500'
                          )}
                        >
                          Instagram: {captionLength.toLocaleString('en-US')} /{' '}
                          {INSTAGRAM_MAX_CHARS.toLocaleString('en-US')}
                        </span>
                      )}
                      {hasFacebook && (
                        <span
                          className={cn(
                            'font-medium',
                            fbOverLimit
                              ? 'text-red-600'
                              : fbNearLimit
                                ? 'text-amber-700'
                                : 'text-slate-500'
                          )}
                        >
                          Facebook: {captionLength.toLocaleString('en-US')} /{' '}
                          {FACEBOOK_MAX_CHARS.toLocaleString('en-US')}
                        </span>
                      )}
                      {!hasInstagram && !hasFacebook && (
                        <span className="text-slate-500">
                          {captionLength.toLocaleString('en-US')} characters
                        </span>
                      )}
                    </div>
                  </div>

                  <textarea
                    id="post-caption"
                    rows={5}
                    value={caption}
                    onChange={(e) => {
                      setCaption(e.target.value);
                      if (formErrors.caption) {
                        setFormErrors((prev) => ({
                          ...prev,
                          caption: undefined,
                        }));
                      }
                    }}
                    placeholder="Write a clear message for your customers..."
                    className={cn(
                      'w-full rounded-md border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]',
                      igOverLimit || fbOverLimit || formErrors.caption
                        ? 'border-red-400'
                        : igNearLimit || fbNearLimit
                          ? 'border-amber-400'
                          : 'border-slate-300'
                    )}
                  />

                  {(igNearLimit || fbNearLimit) &&
                    !igOverLimit &&
                    !fbOverLimit && (
                      <div
                        role="status"
                        className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800"
                      >
                        <AlertTriangle
                          className="h-4 w-4 shrink-0 text-[#F59E0B]"
                          aria-hidden="true"
                        />
                        <span>
                          {igNearLimit
                            ? `Approaching Instagram's ${INSTAGRAM_MAX_CHARS.toLocaleString('en-US')}-character limit (${(INSTAGRAM_MAX_CHARS - captionLength).toLocaleString('en-US')} left).`
                            : `Approaching Facebook's ${FACEBOOK_MAX_CHARS.toLocaleString('en-US')}-character limit.`}
                        </span>
                      </div>
                    )}

                  {(igOverLimit || fbOverLimit || formErrors.caption) && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-red-600"
                    >
                      {formErrors.caption ??
                        (igOverLimit
                          ? `Caption exceeds Instagram's ${INSTAGRAM_MAX_CHARS.toLocaleString('en-US')}-character limit.`
                          : `Caption exceeds Facebook's ${FACEBOOK_MAX_CHARS.toLocaleString('en-US')}-character limit.`)}
                    </p>
                  )}
                </div>

                {/* 3. Hashtag Suggestions as Clickable Chips */}
                <div className="space-y-3 border-t border-slate-100 pt-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Hashtag suggestions
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Click hashtags to add or remove them from your post.
                      </p>
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {selectedHashtags.length} selected
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {allSuggestedHashtags.map((tag) => {
                      const active = selectedHashtags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleHashtag(tag)}
                          aria-pressed={active}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                            active
                              ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          )}
                        >
                          {active && (
                            <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                          )}
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 pt-1 max-w-sm">
                    <Input
                      value={customHashtagInput}
                      onChange={(e) => setCustomHashtagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomHashtag();
                        }
                      }}
                      placeholder="Add custom hashtag (e.g. #DiwaliBox)"
                      aria-label="Custom hashtag"
                      className="h-9 text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddCustomHashtag}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add
                    </Button>
                  </div>
                </div>

                {/* 4. Image Upload (Drag & Drop, up to 10 images, Reorder) + Generate Image with AI */}
                <div className="space-y-4 border-t border-slate-100 pt-6">
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Images{' '}
                        <span className="font-normal text-slate-500 tabular-nums">
                          ({images.length} / {MAX_IMAGES})
                        </span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Drag and drop up to 10 images, or drag thumbnails to
                        reorder.
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAiError(null);
                        setIsAiBoxOpen((prev) => !prev);
                      }}
                      className="shrink-0 border-amber-300 bg-amber-50/70 text-amber-900 hover:bg-amber-100"
                    >
                      <Sparkles
                        className="h-3.5 w-3.5 text-[#F59E0B]"
                        aria-hidden="true"
                      />
                      Generate image with AI
                    </Button>
                  </div>

                  {/* AI Image Prompt Box */}
                  {isAiBoxOpen && (
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <Label
                          htmlFor="ai-image-prompt"
                          className="text-xs font-semibold text-slate-800"
                        >
                          Describe the image you want to create
                        </Label>
                        <button
                          type="button"
                          onClick={() => setIsAiBoxOpen(false)}
                          aria-label="Close AI prompt box"
                          className="text-slate-400 hover:text-slate-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <textarea
                        id="ai-image-prompt"
                        rows={2}
                        value={aiPrompt}
                        onChange={(e) => {
                          setAiPrompt(e.target.value);
                          if (aiError) setAiError(null);
                        }}
                        placeholder="Example: Artisanal Indian spice gift box on warm travertine stone, morning sunlight"
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                      />

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-slate-500">Try:</span>
                        {AI_PROMPT_STARTERS.map((starter) => (
                          <button
                            key={starter}
                            type="button"
                            onClick={() => setAiPrompt(starter)}
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700 hover:bg-slate-100 text-left truncate max-w-[230px]"
                          >
                            {starter}
                          </button>
                        ))}
                      </div>

                      {aiError && (
                        <p
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {aiError}
                        </p>
                      )}

                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsAiBoxOpen(false)}
                          disabled={isGeneratingAi}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleGenerateAiImage}
                          disabled={isGeneratingAi}
                        >
                          {isGeneratingAi ? (
                            <>
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Sparkles
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Generate image
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Drag & Drop File Dropzone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDropZoneActive(true);
                    }}
                    onDragLeave={() => setIsDropZoneActive(false)}
                    onDrop={handleDropZoneDrop}
                    className={cn(
                      'rounded-md border-2 border-dashed p-5 text-center transition-colors',
                      isDropZoneActive
                        ? 'border-[#0F766E] bg-teal-50/60'
                        : 'border-slate-300 bg-slate-50/50 hover:border-slate-400'
                    )}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      className="sr-only"
                      onChange={(e) => {
                        if (e.target.files) {
                          processFiles(e.target.files);
                          e.target.value = '';
                        }
                      }}
                    />
                    <Upload
                      className="mx-auto h-6 w-6 text-slate-400"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      Drag and drop images here
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      PNG, JPG, or WebP · Up to {MAX_IMAGES} images per post
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-3 bg-white"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={images.length >= MAX_IMAGES}
                    >
                      Choose files
                    </Button>
                  </div>

                  {imageError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-red-600"
                    >
                      {imageError}
                    </p>
                  )}

                  {/* Uploaded / Generated Images Grid with Reordering */}
                  {images.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {images.map((img, index) => (
                        <div
                          key={img.id}
                          draggable
                          onDragStart={(e) => handleImageDragStart(e, img.id)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handleImageDropReorder(e, img.id)}
                          onDragEnd={() => setDraggingImageId(null)}
                          className={cn(
                            'group relative rounded-md border border-slate-200 bg-white overflow-hidden cursor-grab active:cursor-grabbing',
                            draggingImageId === img.id && 'opacity-50'
                          )}
                        >
                          <img
                            src={img.url}
                            alt={img.alt}
                            referrerPolicy="no-referrer"
                            className="h-28 w-full object-cover bg-slate-100"
                          />
                          <div className="flex items-center justify-between gap-1 border-t border-slate-200 px-2 py-1.5 bg-white">
                            <span className="text-[11px] font-medium text-slate-700 tabular-nums">
                              {index === 0 ? '1 · Cover' : `${index + 1}`}
                              {img.source === 'ai' ? ' · AI' : ''}
                            </span>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => moveImage(index, -1)}
                                disabled={index === 0}
                                aria-label={`Move image ${index + 1} earlier`}
                                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveImage(index, 1)}
                                disabled={index === images.length - 1}
                                aria-label={`Move image ${index + 1} later`}
                                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeImage(img.id)}
                                aria-label={`Remove image ${index + 1}`}
                                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 5. Bottom: Date & Time Picker (Asia/Kolkata) + Save as draft / Request approval / Schedule */}
                <div className="space-y-4 border-t border-slate-200 pt-6">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Schedule date and time
                      </h2>
                      <p className="text-xs text-slate-500">
                        Timezone: Asia/Kolkata (IST)
                      </p>
                    </div>
                    <p className="text-xs font-medium text-slate-700 tabular-nums">
                      {formatDateKeyDDMMMYYYY(dateKey)} ·{' '}
                      {formatTime24To12IST(time24)}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="schedule-date">Date</Label>
                      <Input
                        id="schedule-date"
                        type="date"
                        value={dateKey}
                        onChange={(e) => {
                          setDateKey(e.target.value);
                          if (formErrors.schedule) {
                            setFormErrors((prev) => ({
                              ...prev,
                              schedule: undefined,
                            }));
                          }
                        }}
                        className="tabular-nums"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="schedule-time">Time (IST)</Label>
                      <Input
                        id="schedule-time"
                        type="time"
                        value={time24}
                        onChange={(e) => {
                          setTime24(e.target.value);
                          if (formErrors.schedule) {
                            setFormErrors((prev) => ({
                              ...prev,
                              schedule: undefined,
                            }));
                          }
                        }}
                        className="tabular-nums"
                      />
                    </div>
                  </div>

                  {formErrors.schedule && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-red-600"
                    >
                      {formErrors.schedule}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:items-center sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleSubmitAction('draft')}
                      disabled={submittingAction !== null}
                    >
                      {submittingAction === 'draft' ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Saving draft...
                        </>
                      ) : (
                        'Save as draft'
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleSubmitAction('request_approval')}
                      disabled={submittingAction !== null}
                      className="border-amber-300 bg-amber-50/70 text-amber-900 hover:bg-amber-100"
                    >
                      {submittingAction === 'request_approval' ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Requesting...
                        </>
                      ) : (
                        'Request approval'
                      )}
                    </Button>

                    <Button
                      type="button"
                      onClick={() => handleSubmitAction('schedule')}
                      disabled={submittingAction !== null}
                    >
                      {submittingAction === 'schedule' ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Scheduling...
                        </>
                      ) : (
                        <>
                          <CalendarIcon
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          Schedule
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Live Preview (Instagram & Facebook) */}
            <aside
              aria-label="Live post preview"
              className="lg:col-span-5 lg:sticky lg:top-6 space-y-4"
            >
              <div className="rounded-lg border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Live preview
                  </h2>
                  <p className="text-xs text-slate-500">
                    Updates as you edit your post
                  </p>
                </div>

                <div
                  className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 p-1"
                  role="group"
                  aria-label="Preview platform filter"
                >
                  {(
                    [
                      { id: 'both', label: 'Both' },
                      { id: 'instagram', label: 'Instagram' },
                      { id: 'facebook', label: 'Facebook' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreviewTab(tab.id)}
                      className={cn(
                        'px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap',
                        previewTab === tab.id
                          ? 'bg-[#0F766E] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {platforms.length === 0 && previewTab === 'both' && (
                <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                  Select Instagram or Facebook on the left to preview your post.
                </div>
              )}

              {/* Instagram Live Preview Card */}
              {showInstagramPreview && (
                <section
                  aria-label="Instagram preview"
                  className="rounded-lg border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2 flex items-center justify-between text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">
                      Instagram preview
                    </span>
                    <span className="tabular-nums">
                      {formatDateKeyDDMMMYYYY(dateKey)} ·{' '}
                      {formatTime24To12IST(time24)}
                    </span>
                  </div>

                  {/* IG Header */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F766E] text-xs font-semibold text-white">
                        SC
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          {context.instagramHandle.replace('@', '')}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Kochi, India
                        </p>
                      </div>
                    </div>
                    <MoreHorizontal
                      className="h-4 w-4 text-slate-500"
                      aria-hidden="true"
                    />
                  </div>

                  {/* IG Media Carousel */}
                  <div className="relative aspect-square w-full bg-slate-100 border-y border-slate-100 flex items-center justify-center overflow-hidden">
                    {images.length === 0 ? (
                      <div className="px-6 text-center text-slate-400">
                        <ImageIcon
                          className="mx-auto h-8 w-8 text-slate-300"
                          aria-hidden="true"
                        />
                        <p className="mt-2 text-xs font-medium text-slate-500">
                          Your post image will appear here
                        </p>
                      </div>
                    ) : (
                      <>
                        <img
                          src={images[igCarouselIdx]?.url ?? images[0].url}
                          alt={images[igCarouselIdx]?.alt ?? images[0].alt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        {images.length > 1 && (
                          <>
                            <span className="absolute top-3 right-3 rounded bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums">
                              {igCarouselIdx + 1} / {images.length}
                            </span>
                            {igCarouselIdx > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setIgCarouselIdx((i) => Math.max(0, i - 1))
                                }
                                aria-label="Previous preview image"
                                className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-slate-800 shadow hover:bg-white"
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </button>
                            )}
                            {igCarouselIdx < images.length - 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setIgCarouselIdx((i) =>
                                    Math.min(images.length - 1, i + 1)
                                  )
                                }
                                aria-label="Next preview image"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-slate-800 shadow hover:bg-white"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>

                  {/* IG Engagement & Caption */}
                  <div className="px-4 py-3 space-y-2">
                    <div className="flex items-center justify-between text-slate-700">
                      <div className="flex items-center gap-3.5">
                        <Heart className="h-5 w-5" aria-hidden="true" />
                        <MessageCircle className="h-5 w-5" aria-hidden="true" />
                        <Send className="h-5 w-5" aria-hidden="true" />
                      </div>
                      {images.length > 1 && (
                        <div className="flex items-center gap-1">
                          {images.map((img, i) => (
                            <span
                              key={img.id}
                              className={cn(
                                'h-1.5 w-1.5 rounded-full',
                                i === igCarouselIdx
                                  ? 'bg-[#0F766E]'
                                  : 'bg-slate-300'
                              )}
                            />
                          ))}
                        </div>
                      )}
                      <Bookmark className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <p className="text-xs leading-relaxed text-slate-800 whitespace-pre-line break-words">
                      <span className="font-semibold text-slate-900 mr-1.5">
                        {context.instagramHandle.replace('@', '')}
                      </span>
                      {caption || (
                        <span className="text-slate-400">
                          Write a caption to see how it reads on Instagram...
                        </span>
                      )}
                    </p>
                    {hashtagsText && (
                      <p className="text-xs font-medium text-[#0F766E] break-words">
                        {hashtagsText}
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Facebook Live Preview Card */}
              {showFacebookPreview && (
                <section
                  aria-label="Facebook preview"
                  className="rounded-lg border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2 flex items-center justify-between text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">
                      Facebook preview
                    </span>
                    <span className="tabular-nums">
                      {formatDateKeyDDMMMYYYY(dateKey)} ·{' '}
                      {formatTime24To12IST(time24)}
                    </span>
                  </div>

                  {/* FB Header */}
                  <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F766E] text-xs font-semibold text-white">
                        SC
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {context.facebookPageName}
                        </p>
                        <p className="flex items-center gap-1 text-[11px] text-slate-500 tabular-nums">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {formatDateKeyDDMMMYYYY(dateKey)} ·{' '}
                          <Globe className="h-3 w-3" aria-hidden="true" />
                        </p>
                      </div>
                    </div>
                    <MoreHorizontal
                      className="h-4 w-4 text-slate-500"
                      aria-hidden="true"
                    />
                  </div>

                  {/* FB Caption Above Media */}
                  <div className="px-4 pb-3 space-y-1.5">
                    <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line break-words">
                      {fullCaptionText || (
                        <span className="text-slate-400">
                          Write your Facebook post copy to see the live preview...
                        </span>
                      )}
                    </p>
                  </div>

                  {/* FB Media */}
                  {images.length === 0 ? (
                    <div className="mx-4 mb-3 flex h-44 flex-col items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-400">
                      <ImageIcon
                        className="h-7 w-7 text-slate-300"
                        aria-hidden="true"
                      />
                      <p className="mt-1.5 text-xs font-medium text-slate-500">
                        No image attached yet
                      </p>
                    </div>
                  ) : images.length === 1 ? (
                    <img
                      src={images[0].url}
                      alt={images[0].alt}
                      referrerPolicy="no-referrer"
                      className="h-56 w-full object-cover border-y border-slate-100 bg-slate-100"
                    />
                  ) : (
                    <div className="grid grid-cols-2 gap-0.5 border-y border-slate-200 bg-slate-200">
                      {images.slice(0, 4).map((img, i) => (
                        <div key={img.id} className="relative h-36 bg-slate-100">
                          <img
                            src={img.url}
                            alt={img.alt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                          {i === 3 && images.length > 4 && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 text-base font-semibold text-white tabular-nums">
                              +{images.length - 4}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* FB Footer Actions */}
                  <div className="grid grid-cols-3 border-t border-slate-100 px-2 py-2 text-xs font-medium text-slate-600">
                    <div className="flex items-center justify-center gap-1.5 py-1">
                      <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                      <span>Like</span>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 py-1">
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Comment</span>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 py-1">
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      <span>Share</span>
                    </div>
                  </div>
                </section>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
