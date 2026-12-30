import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Link2,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import { useCms } from '../lib/cmsContext';
import { db } from '../lib/firebase';
import { truncate } from '../lib/validation';
import {
  SHOWCASE_SLOTS,
  ShowcaseSlotDefinition,
  getFirestoreSourceType,
  isValidHttpsUrl,
  isValidThumbnailUrl,
  parseVideoSource,
} from '../lib/videoUtils';
import { CinematicVideoPlayer } from './CinematicVideoPlayer';

const AMBIENT_PARTICLES = [
  { left: '8%', top: '76%', size: 3, color: '#38BDF8', duration: '11s', delay: '0s' },
  { left: '19%', top: '84%', size: 2, color: '#818CF8', duration: '13s', delay: '1.8s' },
  { left: '34%', top: '72%', size: 2.5, color: '#12D9FF', duration: '9.5s', delay: '0.6s' },
  { left: '49%', top: '88%', size: 3, color: '#A78BFA', duration: '12s', delay: '2.4s' },
  { left: '63%', top: '78%', size: 2, color: '#38BDF8', duration: '10.5s', delay: '1.2s' },
  { left: '78%', top: '82%', size: 3, color: '#8B5CF6', duration: '11.5s', delay: '3.1s' },
  { left: '91%', top: '70%', size: 2.5, color: '#12D9FF', duration: '12.5s', delay: '0.9s' },
  { left: '54%', top: '46%', size: 2, color: '#C084FC', duration: '10s', delay: '2.0s' },
];

export const VideoShowcaseGallery: React.FC = () => {
  const { videoItems, user, adminRole, refreshPublicContent } = useCms();
  const canEdit = adminRole === 'super_admin' || adminRole === 'editor';

  const [editingSlot, setEditingSlot] = useState<ShowcaseSlotDefinition | null>(null);
  const [draftUrl, setDraftUrl] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftThumbnail, setDraftThumbnail] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const slotRecords = useMemo(() => {
    const map = new Map<string, (typeof videoItems)[number]>();
    for (const item of videoItems) {
      const key = item.sectionKey || item.id;
      if (key && item.status === 'published') {
        map.set(key, item);
      }
    }
    return map;
  }, [videoItems]);

  const openEditor = (slot: ShowcaseSlotDefinition) => {
    const existing = slotRecords.get(slot.sectionKey);
    setDraftUrl(existing ? existing.videoUrl || '' : slot.defaultVideoUrl);
    setDraftTitle(existing?.title || slot.heading);
    setDraftDescription(existing?.description || slot.description);
    setDraftThumbnail(existing?.thumbnailUrl || '');
    setFormError('');
    setEditingSlot(slot);
  };

  const detectedPreview = useMemo(() => parseVideoSource(draftUrl), [draftUrl]);

  const handleSaveSlot = async (e: React.FormEvent, clearVideo = false) => {
    e.preventDefault();
    if (!editingSlot || !canEdit || !user) return;

    const nextUrl = clearVideo ? '' : draftUrl.trim();
    const nextTitle = draftTitle.trim() || editingSlot.heading;
    const nextDescription = draftDescription.trim();
    const nextThumb = clearVideo ? '' : draftThumbnail.trim();

    if (nextUrl && !isValidHttpsUrl(nextUrl)) {
      setFormError('Please enter a valid HTTPS video URL (starting with https://).');
      return;
    }
    if (nextThumb && !isValidThumbnailUrl(nextThumb)) {
      setFormError('Thumbnail URL must start with https:// or /assets/.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      await setDoc(doc(db, 'video_items', editingSlot.sectionKey), {
        sectionKey: editingSlot.sectionKey,
        title: truncate(nextTitle, 180),
        description: truncate(nextDescription, 800),
        videoUrl: truncate(nextUrl, 1000),
        previousVideoUrl: truncate(slotRecords.get(editingSlot.sectionKey)?.videoUrl || '', 1000),
        thumbnailUrl: truncate(nextThumb, 1000),
        previousThumbnailUrl: truncate(
          slotRecords.get(editingSlot.sectionKey)?.thumbnailUrl || '',
          1000
        ),
        sourceType: getFirestoreSourceType(nextUrl),
        durationLabel: '',
        fileName: '',
        fileSizeBytes: 0,
        version: (slotRecords.get(editingSlot.sectionKey)?.version || 1) + 1,
        category: editingSlot.category,
        startTimeSeconds: 0,
        autoplay: false,
        muted: false,
        loop: false,
        controls: true,
        sortOrder: editingSlot.sortOrder,
        status: 'published',
        updatedBy: user.uid,
        updatedByEmail: user.email || '',
        updatedAt: serverTimestamp(),
      });
      await refreshPublicContent();
      setEditingSlot(null);
      setToastMsg(
        clearVideo
          ? `${editingSlot.heading} cleared back to empty.`
          : `${editingSlot.heading} updated live.`
      );
      window.setTimeout(() => setToastMsg(''), 4000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setFormError(
        msg.toLowerCase().includes('permission')
          ? 'Permission denied. Please verify your admin session and try again.'
          : 'Could not save video link. Please verify your connection and retry.'
      );
    } finally {
      setSaving(false);
    }
  };

  const beforeSlot = SHOWCASE_SLOTS[0];
  const afterSlot = SHOWCASE_SLOTS[1];
  const beforeRec = slotRecords.get(beforeSlot.sectionKey);
  const afterRec = slotRecords.get(afterSlot.sectionKey);

  const renderCard = (
    slot: ShowcaseSlotDefinition,
    record: (typeof videoItems)[number] | undefined,
    delay: number
  ) => {
    const isAfter = slot.accentTheme === 'after';
    const headingText = record?.title || slot.heading;
    const descText = record?.description || slot.description;
    const videoUrl = record ? record.videoUrl?.trim() || '' : slot.defaultVideoUrl;
    const thumbUrl = record?.thumbnailUrl?.trim() || '';
    const isUsingDefaultClip = videoUrl === slot.defaultVideoUrl;
    const startSec = isUsingDefaultClip
      ? record?.startTimeSeconds ?? slot.startTimeSeconds
      : record?.startTimeSeconds ?? 0;
    const endSec = isUsingDefaultClip ? slot.endTimeSeconds : undefined;
    const clipLabel = isUsingDefaultClip ? slot.clipLabel : undefined;
    const parsed = parseVideoSource(videoUrl);

    return (
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
        className={`group rounded-2xl p-[1px] flex flex-col transition-transform duration-300 hover:-translate-y-0.5 ${
          isAfter ? 'taqvion-anime-border-after' : 'taqvion-anime-border-before'
        }`}
      >
        <div
          className={`flex-1 rounded-[15px] backdrop-blur-md p-5 sm:p-6 flex flex-col gap-5 ${
            isAfter
              ? 'bg-[#080B24]/92 shadow-[0_24px_70px_-28px_rgba(139,92,246,0.45)]'
              : 'bg-[#060C20]/92 shadow-[0_24px_70px_-28px_rgba(56,189,248,0.3)]'
          }`}
        >
          {/* Unboxed typographic header */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider">
                <span className={isAfter ? 'text-[#A78BFA]' : 'text-[#38BDF8]'}>
                  {slot.stageLabel}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-slate-400 font-medium">{slot.subtitle}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {headingText}
              </h3>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => openEditor(slot)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Settings2 className="w-3.5 h-3.5" />
                {videoUrl ? 'Edit URL' : 'Add URL'}
              </button>
            )}
          </div>

          {/* Widescreen URL Video Player */}
          <CinematicVideoPlayer
            videoUrl={videoUrl}
            thumbnailUrl={thumbUrl}
            backdropImage={slot.backdropImage}
            title={headingText}
            accentTheme={slot.accentTheme}
            startTimeSeconds={startSec}
            endTimeSeconds={endSec}
            clipLabel={clipLabel}
            emptyHeading={
              isAfter ? 'After showcase video slot is empty' : 'Before showcase video slot is empty'
            }
            emptySubtext={
              isAfter
                ? 'Ready for your Siver Hospital transformation video (YouTube, Shorts, or MP4).'
                : 'Ready for your original-state video link (YouTube, Shorts, or MP4).'
            }
            onConfigureClick={canEdit ? () => openEditor(slot) : undefined}
          />

          {/* Footer description & quiet metadata */}
          <div className="mt-auto pt-1 space-y-2">
            <p className="text-sm text-slate-300/85 leading-relaxed">{descText}</p>
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/8 text-xs text-slate-400">
              <span>{videoUrl ? parsed.label : 'No video URL configured'}</span>
              <span className="text-slate-500">
                {videoUrl ? (clipLabel ? `Chapter ${clipLabel}` : 'URL Playback Ready') : 'Empty Slot'}
              </span>
            </div>
          </div>
        </div>
      </motion.article>
    );
  };

  return (
    <section
      id="video-showcase"
      className="relative overflow-hidden py-20 lg:py-28 bg-gradient-to-b from-[#030612] via-[#070D24] to-[#02040D] text-white border-y border-white/10 scroll-mt-16"
    >
      {/* Subtle anime-inspired geometric grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 taqvion-showcase-grid opacity-70" />

      {/* Atmospheric neon blue & violet ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[460px] h-[460px] rounded-full bg-[#2563EB]/16 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 w-[520px] h-[460px] rounded-full bg-[#7C3AED]/18 blur-[140px]"
      />

      {/* Lightweight CSS-only ambient floating particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {AMBIENT_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="taqvion-anime-particle absolute rounded-full"
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                boxShadow: `0 0 10px ${p.color}`,
                '--particle-duration': p.duration,
                '--particle-delay': p.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Section Heading */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14 lg:mb-16">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#38BDF8]">
            Before &amp; After Transformation
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.12]">
            From original operations to futuristic connected care.
          </h2>
          <p className="text-sm sm:text-base text-slate-300/85 leading-relaxed max-w-2xl mx-auto">
            Compare the journey from <span className="text-white font-semibold">BEFORE TAQVION</span> to{' '}
            <span className="text-white font-semibold">AFTER TAQVION HMS – SIVER HOSPITAL</span>. Both widescreen showcases play directly from YouTube, Shorts, or MP4 links with zero storage limits.
          </p>
        </div>

        {/* Save confirmation notice */}
        {toastMsg && (
          <div className="max-w-xl mx-auto mb-8 px-4 py-3 rounded-xl bg-[#0B1F3F]/90 border border-[#12D9FF]/45 text-xs font-medium text-[#EAF5FB] flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#12D9FF] shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Side-by-Side Desktop Showcase / Stacked Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_84px_minmax(0,1fr)] gap-6 lg:gap-0 items-stretch">
          {renderCard(beforeSlot, beforeRec, 0)}

          {/* Futuristic Animated Transformation Bridge */}
          <div className="flex lg:flex-col items-center justify-center py-2 lg:py-0 lg:px-2">
            <div
              aria-hidden="true"
              className="hidden lg:block w-px flex-1 bg-gradient-to-b from-transparent via-[#38BDF8]/50 to-[#8B5CF6]/70"
            />
            <div
              aria-hidden="true"
              className="lg:hidden h-px flex-1 bg-gradient-to-r from-transparent via-[#38BDF8]/50 to-[#8B5CF6]/70"
            />

            <div className="mx-3 lg:my-4 lg:mx-0 flex flex-col items-center justify-center">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#38BDF8]/25 to-[#8B5CF6]/35 border border-[#8B5CF6]/55 backdrop-blur-md flex items-center justify-center shadow-[0_0_24px_rgba(139,92,246,0.4)]">
                <ArrowRight className="hidden lg:block w-5 h-5 text-[#E0F2FE] taqvion-beam-arrow-x" />
                <ArrowDown className="lg:hidden w-5 h-5 text-[#E0F2FE] taqvion-beam-arrow-y" />
              </div>
              <span className="mt-2 text-[10px] font-semibold tracking-[0.2em] text-slate-400">
                SHIFT
              </span>
            </div>

            <div
              aria-hidden="true"
              className="hidden lg:block w-px flex-1 bg-gradient-to-b from-[#8B5CF6]/70 via-[#A78BFA]/45 to-transparent"
            />
            <div
              aria-hidden="true"
              className="lg:hidden h-px flex-1 bg-gradient-to-r from-[#8B5CF6]/70 via-[#A78BFA]/45 to-transparent"
            />
          </div>

          {renderCard(afterSlot, afterRec, 0.12)}
        </div>
      </div>

      {/* Inline Admin URL Configuration Modal (uses existing Firebase Auth + admin permissions) */}
      {editingSlot && canEdit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Configure ${editingSlot.heading}`}
          onClick={() => !saving && setEditingSlot(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#02040D]/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#8B5CF6]/45 bg-[#070E24] text-white shadow-2xl p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#38BDF8]">
                  {editingSlot.stageLabel} Showcase Configuration
                </p>
                <h3 className="mt-1 text-xl font-bold text-white">{editingSlot.heading}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                disabled={saving}
                aria-label="Close configuration modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveSlot(e, false)} className="space-y-4">
              <div>
                <label
                  htmlFor="showcase-video-url"
                  className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1.5"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                    Video URL (YouTube, Shorts, Vimeo, Loom, Drive, or Direct MP4)
                  </span>
                  {draftUrl.trim() && (
                    <span className="text-[11px] font-medium text-[#A78BFA]">
                      {detectedPreview.label}
                    </span>
                  )}
                </label>
                <input
                  id="showcase-video-url"
                  type="text"
                  value={draftUrl}
                  onChange={(e) => setDraftUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or /assets/..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-white/15 bg-[#030612] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#12D9FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="showcase-video-title"
                    className="block text-xs font-semibold text-slate-200 mb-1.5"
                  >
                    Video Title
                  </label>
                  <input
                    id="showcase-video-title"
                    type="text"
                    required
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-white/15 bg-[#030612] text-white focus:outline-none focus:border-[#12D9FF]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="showcase-video-thumb"
                    className="block text-xs font-semibold text-slate-200 mb-1.5"
                  >
                    Thumbnail URL (optional)
                  </label>
                  <input
                    id="showcase-video-thumb"
                    type="text"
                    value={draftThumbnail}
                    onChange={(e) => setDraftThumbnail(e.target.value)}
                    placeholder="https://... (auto-uses YouTube thumbnail)"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-white/15 bg-[#030612] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#12D9FF]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="showcase-video-desc"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="showcase-video-desc"
                  rows={2}
                  value={draftDescription}
                  onChange={(e) => setDraftDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-white/15 bg-[#030612] text-white focus:outline-none focus:border-[#12D9FF]"
                />
              </div>

              {draftUrl.trim() && isValidHttpsUrl(draftUrl) && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-300">Live Preview</p>
                  <CinematicVideoPlayer
                    videoUrl={draftUrl}
                    thumbnailUrl={draftThumbnail}
                    backdropImage={editingSlot.backdropImage}
                    title={draftTitle || editingSlot.heading}
                    accentTheme={editingSlot.accentTheme}
                  />
                </div>
              )}

              {formError && (
                <p className="text-xs text-red-300 bg-red-950/50 border border-red-500/40 rounded-lg px-3.5 py-2.5">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  disabled={saving}
                  onClick={(e) => void handleSaveSlot(e, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-400/35 text-xs font-semibold text-red-300 hover:bg-red-950/40 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear URL
                </button>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setEditingSlot(null)}
                    className="px-4 py-2 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-lg bg-gradient-to-r from-[#12D9FF] to-[#8B5CF6] text-[#030612] text-xs font-bold hover:opacity-95 disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save Video Link'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
