import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Volume2, Clock, ArrowRight, Maximize2, Film } from 'lucide-react';
import { PITCH_VIDEO_URL } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  resolvePlaybackUrl,
} from '../lib/videoUtils';

interface VideoChapter {
  time: number;
  label: string;
  title: string;
  summary: string;
}

const PITCH_CHAPTERS: VideoChapter[] = [
  {
    time: 0,
    label: '0:00',
    title: "A Hospital's Daily Reality",
    summary: 'Hundreds of patients arriving daily requiring tight coordination across departments.',
  },
  {
    time: 10,
    label: '0:10',
    title: 'Disconnected Operations',
    summary: 'Paper records, long queues, missing histories, delayed reports, and siloed billing.',
  },
  {
    time: 28,
    label: '0:28',
    title: 'One Connected Platform',
    summary: 'TAQVION HMS linking administration, doctors, reception, nurses, lab, pharmacy, and billing.',
  },
  {
    time: 44,
    label: '0:44',
    title: 'Patient Management & OPD',
    summary: 'Digital registration, patient profiles, tokens, appointments, and doctor schedules.',
  },
  {
    time: 52,
    label: '0:52',
    title: 'Doctor EMR Workspace',
    summary: 'Consolidated medical history, clinical notes, e-prescriptions, and specialty templates.',
  },
  {
    time: 60,
    label: '1:00',
    title: 'Laboratory & Pharmacy',
    summary: 'Barcode sample tracking, lab reporting, Rx-based dispensing, batch, and expiry control.',
  },
  {
    time: 69,
    label: '1:09',
    title: 'IPD, Nursing & Emergency',
    summary: 'Wards, bed allocation, nursing vital logs, ICU, and operation theatre coordination.',
  },
  {
    time: 79,
    label: '1:19',
    title: 'Billing & Management',
    summary: 'Unified OPD/IPD, pharmacy, and lab billing with GST and operational analytics.',
  },
  {
    time: 88,
    label: '1:28',
    title: 'AI-Assisted Vision',
    summary: 'Planned clinical drafting workflows where the doctor always reviews and approves.',
  },
  {
    time: 102,
    label: '1:42',
    title: 'Connected Healthcare Future',
    summary: 'Transforming disconnected facilities into unified digital hospital ecosystems.',
  },
];

interface PitchVideoSectionProps {
  id?: string;
  variant?: 'dark' | 'light';
  featured?: boolean;
  compact?: boolean;
  eyebrow?: string;
  heading?: string;
  description?: string;
  onBookDemo?: () => void;
}

export const PitchVideoSection: React.FC<PitchVideoSectionProps> = ({
  id = 'pitch-video',
  variant = 'light',
  featured = false,
  compact = false,
  eyebrow = 'Official Pitch Film',
  heading = 'See how TAQVION HMS connects every hospital department in under two minutes.',
  description = 'Watch our narrated overview walking through disconnected hospital challenges, core clinical and billing modules, and the planned assistive AI vision.',
  onBookDemo,
}) => {
  const { videoItems } = useCms();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const isDark = variant === 'dark';

  const override = useMemo(
    () =>
      videoItems.find(
        (v) => (v.sectionKey || v.id) === 'pitch-film' && v.status === 'published'
      ),
    [videoItems]
  );

  const activeRawUrl = override?.videoUrl?.trim() || PITCH_VIDEO_URL;
  const activeVideoUrl = resolvePlaybackUrl(activeRawUrl, override?.version);
  const isYouTube =
    override?.sourceType === 'youtube' || extractYouTubeId(activeRawUrl) !== null;
  const resolvedPoster =
    override?.thumbnailUrl ||
    (isYouTube ? getYouTubeThumbnailUrl(activeRawUrl) || undefined : undefined);

  const effectiveHeading = override?.title || heading;
  const effectiveDescription = override?.description || description;
  const effectiveDuration = override?.durationLabel || '1:53';
  const effectiveAutoplay = Boolean(override?.autoplay);
  const effectiveMuted = Boolean(override?.muted) || effectiveAutoplay;
  const effectiveLoop = Boolean(override?.loop);
  const effectiveControls = override?.controls !== false;

  const isCustomVideo = activeRawUrl !== PITCH_VIDEO_URL;

  const allowAutoplay = useMemo(() => {
    if (!effectiveAutoplay || typeof window === 'undefined') return false;
    const isNarrow = window.matchMedia('(max-width: 767px)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return !isNarrow && !prefersReduced;
  }, [effectiveAutoplay]);

  const youtubeEmbedUrl = isYouTube
    ? getYouTubeEmbedUrl(activeRawUrl, {
        autoplay: hasStarted || allowAutoplay,
        muted: effectiveMuted,
        loop: effectiveLoop,
        controls: effectiveControls,
        start: override?.startTimeSeconds || 0,
      })
    : null;

  useEffect(() => {
    if (allowAutoplay) {
      setHasStarted(true);
    }
  }, [allowAutoplay]);

  const activeChapterIndex = PITCH_CHAPTERS.reduce((acc, chapter, idx) => {
    return currentTime >= chapter.time ? idx : acc;
  }, 0);

  const activeChapter = PITCH_CHAPTERS[activeChapterIndex];

  const handleStartPlay = () => {
    const el = videoRef.current;
    if (!el) return;
    setHasStarted(true);
    void el.play();
  };

  const handleSeek = (seconds: number) => {
    setHasStarted(true);
    setCurrentTime(seconds);
    if (isYouTube) return;
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = seconds;
    void el.play();
  };

  const handleFullscreen = () => {
    if (isYouTube) {
      setHasStarted(true);
      return;
    }
    const el = videoRef.current;
    if (!el) return;
    setHasStarted(true);
    void el.play();
    if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const sectionBg = isDark
    ? `bg-[#020B2D] text-white border-y border-white/10 ${featured ? 'navy-grid-pattern relative overflow-hidden' : ''}`
    : 'bg-[#F5F7FA] text-[#020B2D] border-y border-slate-200/80';

  const eyebrowColor = isDark ? 'text-[#12D9FF]' : 'text-[#007799]';
  const bodyColor = isDark ? 'text-slate-300' : 'text-slate-600';
  const frameClasses = featured
    ? isDark
      ? 'border-[#12D9FF]/55 bg-[#05113D] shadow-[0_0_0_1px_rgba(18,217,255,0.22),0_28px_80px_-20px_rgba(18,217,255,0.3)]'
      : 'border-[#007799]/40 bg-[#020B2D] shadow-[0_24px_60px_-20px_rgba(2,11,45,0.32)]'
    : isDark
    ? 'border-white/15 bg-[#05113D] shadow-2xl'
    : 'border-slate-200 bg-[#020B2D] shadow-xl';

  return (
    <section
      id={id}
      className={`${compact ? 'py-16' : featured ? 'py-24 lg:py-28' : 'py-20 lg:py-24'} ${sectionBg} scroll-mt-20`}
    >
      {featured && isDark && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/4 w-[620px] h-[420px] rounded-full bg-[#12D9FF]/14 blur-[130px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 right-1/6 w-[480px] h-[360px] rounded-full bg-[#007799]/18 blur-[120px]"
          />
        </>
      )}

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl space-y-3">
            <p className={`inline-flex items-center gap-2 text-sm font-semibold ${eyebrowColor}`}>
              <Film className="w-4 h-4" />
              {eyebrow}
            </p>
            <h2
              className={`${
                compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl lg:text-[42px] lg:leading-[1.12]'
              } font-semibold tracking-tight ${isDark ? 'text-white' : 'text-[#020B2D]'}`}
            >
              {effectiveHeading}
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${bodyColor}`}>
              {effectiveDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0 text-xs font-mono tabular-nums">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                isDark
                  ? 'border-[#12D9FF]/30 bg-[#12D9FF]/10 text-[#12D9FF]'
                  : 'border-slate-300 bg-white text-[#020B2D]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {effectiveDuration}
            </span>
            <span className={`inline-flex items-center gap-1.5 ${bodyColor}`}>
              <Volume2 className="w-3.5 h-3.5" />
              {isCustomVideo ? 'Live Published Video' : 'Hindi Narration · English On-Screen Labels'}
            </span>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-8 items-start`}>
          {/* Featured Video Player Frame */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={compact ? 'max-w-5xl mx-auto w-full' : 'lg:col-span-8'}
          >
            {/* Spotlight top bar */}
            <div className={`rounded-2xl overflow-hidden border-2 ${frameClasses}`}>
              {featured && (
                <div
                  className={`px-4 py-2.5 flex items-center justify-between gap-4 border-b ${
                    isDark
                      ? 'bg-[#05113D] border-white/10 text-slate-200'
                      : 'bg-[#020B2D] border-white/10 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#12D9FF] shrink-0" />
                    <span className="text-xs font-medium truncate">
                      {hasStarted
                        ? `Now playing: ${activeChapter.title}`
                        : 'TAQVION HMS · Official Product Overview'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleFullscreen}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#12D9FF] hover:text-white transition-colors shrink-0 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Fullscreen
                  </button>
                </div>
              )}

              <div className="relative">
                {isYouTube && youtubeEmbedUrl && hasStarted ? (
                  <iframe
                    key={`yt-${override?.version ?? 1}-${activeRawUrl}`}
                    src={youtubeEmbedUrl}
                    title={effectiveHeading}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="w-full aspect-video bg-[#020B2D] block border-0"
                  />
                ) : (
                  <video
                    key={`${activeVideoUrl}-${override?.version ?? 1}`}
                    ref={videoRef}
                    src={isYouTube ? undefined : activeVideoUrl}
                    poster={resolvedPoster}
                    controls={effectiveControls}
                    autoPlay={allowAutoplay}
                    muted={effectiveMuted}
                    loop={effectiveLoop}
                    playsInline
                    preload="metadata"
                    onPlay={() => setHasStarted(true)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    className="w-full aspect-video bg-[#020B2D] block"
                    aria-label="TAQVION HMS Pitch Video"
                  >
                    {!isYouTube && <source src={activeVideoUrl} />}
                    Your browser does not support embedded video playback. You can{' '}
                    <a href={activeVideoUrl} className="underline text-[#12D9FF]">
                      download the video here
                    </a>
                    .
                  </video>
                )}

                {!hasStarted && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isYouTube) {
                        setHasStarted(true);
                      } else {
                        handleStartPlay();
                      }
                    }}
                    aria-label="Play TAQVION HMS pitch video"
                    className="group absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-[#020B2D] cursor-pointer"
                  >
                    {resolvedPoster ? (
                      <img
                        src={resolvedPoster}
                        alt={effectiveHeading}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(18,217,255,0.18),transparent_48%),linear-gradient(135deg,#020B2D_0%,#0B1F42_55%,#061633_100%)] ${
                        resolvedPoster ? 'opacity-70' : ''
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#ffffff14_1px,transparent_1px),linear-gradient(to_bottom,#ffffff14_1px,transparent_1px)] bg-[size:36px_36px]"
                    />
                    <div className="relative z-10 flex flex-col items-center px-6 text-center">
                      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#12D9FF] mb-4">
                        Official Pitch Film · {effectiveDuration}
                      </span>
                      <span className="relative flex items-center justify-center">
                        {featured && (
                          <span
                            aria-hidden="true"
                            className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#12D9FF]/30 animate-ping"
                          />
                        )}
                        <span className="relative w-18 h-18 sm:w-22 sm:h-22 rounded-full bg-[#12D9FF] text-[#020B2D] flex items-center justify-center shadow-[0_0_45px_rgba(18,217,255,0.7)] transition-transform duration-200 group-hover:scale-105">
                          <Play className="w-8 h-8 sm:w-9 sm:h-9 ml-1 fill-current" />
                        </span>
                      </span>
                      <span className="mt-5 text-lg sm:text-2xl font-bold tracking-tight text-white drop-shadow-md">
                        {isCustomVideo ? effectiveHeading : 'TAQVION HMS Overview'}
                      </span>
                      <span className="mt-1.5 text-xs sm:text-sm text-slate-200/90">
                        {isCustomVideo ? effectiveDescription : 'Hindi Narration · English On-Screen Labels'}
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className={`text-xs sm:text-sm ${bodyColor}`}>
                UI cards shown in the video are illustrative examples; AI-assisted drafting is a planned future capability.
              </p>
              {onBookDemo && (
                <button
                  type="button"
                  onClick={onBookDemo}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                    featured && isDark
                      ? 'bg-[#12D9FF] text-[#020B2D] hover:bg-[#3CE1FF]'
                      : isDark
                      ? 'text-[#12D9FF] hover:text-white'
                      : 'bg-[#020B2D] text-white hover:bg-[#0A1B52]'
                  }`}
                >
                  Book a live walkthrough
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>

          {/* Interactive Chapter Navigation */}
          {!compact && (
            <div className="lg:col-span-4">
              <div
                className={`rounded-2xl border overflow-hidden ${
                  isDark
                    ? 'border-white/15 bg-[#05113D]/95'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div
                  className={`px-5 py-3.5 border-b flex items-center justify-between ${
                    isDark ? 'border-white/10' : 'border-slate-100'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      isDark ? 'text-[#12D9FF]' : 'text-slate-500'
                    }`}
                  >
                    Jump to Chapter
                  </p>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {PITCH_CHAPTERS.length} scenes
                  </span>
                </div>

                <div className="max-h-[440px] overflow-y-auto">
                  {PITCH_CHAPTERS.map((chapter, idx) => {
                    const isActive = idx === activeChapterIndex && hasStarted;
                    return (
                      <button
                        key={chapter.time}
                        type="button"
                        onClick={() => handleSeek(chapter.time)}
                        className={`relative w-full text-left px-5 py-3 transition-colors cursor-pointer flex items-start gap-3 border-b last:border-b-0 ${
                          isDark
                            ? `border-white/8 ${
                                isActive
                                  ? 'bg-[#12D9FF]/15 text-white border-l-2 border-l-[#12D9FF]'
                                  : 'hover:bg-white/6 text-slate-300'
                              }`
                            : `border-slate-100 ${
                                isActive
                                  ? 'bg-[#E8FCFF]/80 text-[#020B2D] border-l-2 border-l-[#007799]'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`
                        }`}
                      >
                        <span
                          className={`text-xs font-mono tabular-nums mt-0.5 shrink-0 ${
                            isActive
                              ? isDark
                                ? 'text-[#12D9FF] font-semibold'
                                : 'text-[#007799] font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {chapter.label}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium leading-snug">
                            {chapter.title}
                          </span>
                          <span
                            className={`block mt-0.5 text-xs leading-relaxed ${
                              isDark ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            {chapter.summary}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
