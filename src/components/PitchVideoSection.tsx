import React, { useMemo } from 'react';
import { ArrowRight, Film } from 'lucide-react';
import { useCms } from '../lib/cmsContext';
import { DEFAULT_AFTER_VIDEO_URL, SHOWCASE_SLOTS } from '../lib/videoUtils';
import { CinematicVideoPlayer } from './CinematicVideoPlayer';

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

/**
 * URL-based widescreen video showcase player used on the Demo page.
 * Plays the built-in anime TAQVION HMS overview film by default, or the
 * Firestore override URL if an admin configures one.
 */
export const PitchVideoSection: React.FC<PitchVideoSectionProps> = ({
  id = 'pitch-video',
  variant = 'dark',
  compact = false,
  eyebrow = 'Transformation Showcase',
  heading = 'AFTER TAQVION HMS – SIVER HOSPITAL',
  description = 'One hospital, one connected system — watch how TAQVION HMS unites patient registration, appointments, consultations, prescriptions, billing, laboratory, and administration.',
  onBookDemo,
}) => {
  const { videoItems } = useCms();
  const isDark = variant === 'dark';

  const afterSlot = SHOWCASE_SLOTS[1];
  const record = useMemo(
    () =>
      videoItems.find(
        (v) =>
          (v.sectionKey || v.id) === afterSlot.sectionKey && v.status === 'published'
      ),
    [videoItems, afterSlot.sectionKey]
  );

  const effectiveHeading = record?.title || heading;
  const effectiveDescription = record?.description || description;
  const videoUrl = record ? record.videoUrl?.trim() || '' : DEFAULT_AFTER_VIDEO_URL;
  const thumbnailUrl = record?.thumbnailUrl?.trim() || '';
  const clipLabel = videoUrl === DEFAULT_AFTER_VIDEO_URL ? '1:18' : undefined;

  return (
    <section
      id={id}
      className={`relative overflow-hidden ${compact ? 'py-14' : 'py-20 lg:py-24'} ${
        isDark
          ? 'bg-gradient-to-b from-[#030612] via-[#070D24] to-[#02040D] text-white border-y border-white/10'
          : 'bg-[#F4F8FC] text-[#020B2D] border-y border-[#DFE8EF]'
      } scroll-mt-20`}
    >
      {isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/3 w-[480px] h-[340px] rounded-full bg-[#8B5CF6]/15 blur-[130px]"
        />
      )}

      <div className="relative z-10 max-w-5xl mx-auto px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p
              className={`inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] ${
                isDark ? 'text-[#A78BFA]' : 'text-[#087EA4]'
              }`}
            >
              <Film className="w-4 h-4" />
              {eyebrow}
            </p>
            <h2
              className={`text-2xl sm:text-4xl font-bold tracking-tight ${
                isDark ? 'text-white' : 'text-[#020B2D]'
              }`}
            >
              {effectiveHeading}
            </h2>
            <p
              className={`text-sm sm:text-base leading-relaxed ${
                isDark ? 'text-slate-300/85' : 'text-[#536579]'
              }`}
            >
              {effectiveDescription}
            </p>
          </div>
          {onBookDemo && (
            <button
              type="button"
              onClick={onBookDemo}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#12D9FF] to-[#8B5CF6] text-[#030612] text-sm font-bold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book a live walkthrough
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="rounded-2xl p-[1px] taqvion-anime-border-after">
          <div className="rounded-[15px] bg-[#060B20]/95 p-3 sm:p-4">
            <CinematicVideoPlayer
              videoUrl={videoUrl}
              thumbnailUrl={thumbnailUrl}
              backdropImage={afterSlot.backdropImage}
              title={effectiveHeading}
              accentTheme="after"
              clipLabel={clipLabel}
              emptyHeading="Demo walkthrough video slot is empty"
              emptySubtext="Add a YouTube, Shorts, or MP4 link for AFTER TAQVION HMS – SIVER HOSPITAL in Admin → Video Showcase."
            />
          </div>
        </div>
      </div>
    </section>
  );
};
