import React, { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Link2, Save, Trash2 } from 'lucide-react';
import { db } from '../../lib/firebase';
import { VideoItemRecord } from '../../lib/cmsContext';
import { truncate } from '../../lib/validation';
import {
  SHOWCASE_SLOTS,
  ShowcaseSlotDefinition,
  getFirestoreSourceType,
  isValidHttpsUrl,
  isValidThumbnailUrl,
  parseVideoSource,
} from '../../lib/videoUtils';
import { CinematicVideoPlayer } from '../CinematicVideoPlayer';

interface VideoManagementTabProps {
  userUid: string;
  userEmail: string;
  canEdit: boolean;
  isSuper: boolean;
  rows: VideoItemRecord[];
  showToast: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
  logAudit: (
    action: string,
    resourceType: string,
    resourceId: string,
    summary: string
  ) => Promise<void>;
  refreshPublicContent: () => Promise<void>;
  reloadAdminData: () => Promise<void>;
}

const inputCls =
  'w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 bg-white text-[#020B2D] focus:outline-none focus:ring-2 focus:ring-[#12D9FF]/40 focus:border-[#087EA4]';
const labelCls = 'block text-xs font-semibold text-[#020B2D] mb-1';

interface SlotEditorCardProps {
  slot: ShowcaseSlotDefinition;
  record?: VideoItemRecord;
  userUid: string;
  userEmail: string;
  canEdit: boolean;
  showToast: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
  logAudit: VideoManagementTabProps['logAudit'];
  refreshPublicContent: () => Promise<void>;
  reloadAdminData: () => Promise<void>;
}

const SlotEditorCard: React.FC<SlotEditorCardProps> = ({
  slot,
  record,
  userUid,
  userEmail,
  canEdit,
  showToast,
  setErrorMsg,
  logAudit,
  refreshPublicContent,
  reloadAdminData,
}) => {
  const [videoUrl, setVideoUrl] = useState(record ? record.videoUrl || '' : slot.defaultVideoUrl);
  const [title, setTitle] = useState(record?.title || slot.heading);
  const [description, setDescription] = useState(record?.description || slot.description);
  const [thumbnailUrl, setThumbnailUrl] = useState(record?.thumbnailUrl || '');
  const [status, setStatus] = useState<'published' | 'draft'>(record?.status || 'published');
  const [saving, setSaving] = useState(false);

  const isDefaultClip = videoUrl.trim() === slot.defaultVideoUrl;
  const parsed = useMemo(() => parseVideoSource(videoUrl), [videoUrl]);

  const handleSave = async (clear = false) => {
    if (!canEdit) {
      setErrorMsg('Editor or Super Admin role required to update video showcase links.');
      return;
    }

    const nextUrl = clear ? '' : videoUrl.trim();
    const nextThumb = clear ? '' : thumbnailUrl.trim();
    const nextTitle = title.trim() || slot.heading;
    const nextDescription = description.trim();

    if (nextUrl && !isValidHttpsUrl(nextUrl)) {
      setErrorMsg('Video URL must start with https:// or /assets/ (YouTube, Shorts, Vimeo, Loom, Drive, or direct MP4).');
      return;
    }
    if (nextThumb && !isValidThumbnailUrl(nextThumb)) {
      setErrorMsg('Thumbnail URL must start with https:// or /assets/.');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      await setDoc(doc(db, 'video_items', slot.sectionKey), {
        sectionKey: slot.sectionKey,
        title: truncate(nextTitle, 180),
        description: truncate(nextDescription, 800),
        videoUrl: truncate(nextUrl, 1000),
        previousVideoUrl: truncate(record?.videoUrl || '', 1000),
        thumbnailUrl: truncate(nextThumb, 1000),
        previousThumbnailUrl: truncate(record?.thumbnailUrl || '', 1000),
        sourceType: getFirestoreSourceType(nextUrl),
        durationLabel: '',
        fileName: '',
        fileSizeBytes: 0,
        version: (record?.version || 1) + 1,
        category: slot.category,
        startTimeSeconds: nextUrl === slot.defaultVideoUrl ? slot.startTimeSeconds : 0,
        autoplay: false,
        muted: false,
        loop: false,
        controls: true,
        sortOrder: slot.sortOrder,
        status: clear ? 'published' : status,
        updatedBy: userUid,
        updatedByEmail: userEmail,
        updatedAt: serverTimestamp(),
      });

      if (clear) {
        setVideoUrl('');
        setThumbnailUrl('');
        setStatus('published');
      }

      await logAudit(
        clear ? 'clear_video_url' : 'update_video_url',
        'video_items',
        slot.sectionKey,
        clear
          ? `Cleared video link for ${slot.heading}`
          : `Updated video link for ${slot.heading} (${status})`
      );

      await Promise.all([refreshPublicContent(), reloadAdminData()]);
      showToast(
        clear
          ? `${slot.heading} cleared back to empty.`
          : `${slot.heading} saved successfully.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setErrorMsg(
        msg.toLowerCase().includes('permission')
          ? 'Firestore permission denied. Verify your admin role and firestore.rules.'
          : 'Could not save video configuration. Please check your connection and retry.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-[#DFE8EF] rounded-2xl overflow-hidden flex flex-col">
      <div className="px-6 py-4 bg-[#060C20] text-white flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#38BDF8]">
            {slot.stageLabel} · {slot.subtitle}
          </p>
          <h2 className="text-lg font-bold text-white mt-0.5">{slot.heading}</h2>
        </div>
        <span className="text-xs font-medium text-slate-300 whitespace-nowrap">
          {videoUrl.trim() ? parsed.label : 'Empty Slot'}
        </span>
      </div>

      <div className="p-6 space-y-5 flex-1 flex flex-col">
        {/* Live Preview */}
        <CinematicVideoPlayer
          videoUrl={videoUrl}
          thumbnailUrl={thumbnailUrl}
          backdropImage={slot.backdropImage}
          title={title || slot.heading}
          accentTheme={slot.accentTheme}
          startTimeSeconds={isDefaultClip ? slot.startTimeSeconds : 0}
          endTimeSeconds={isDefaultClip ? slot.endTimeSeconds : undefined}
          clipLabel={isDefaultClip ? slot.clipLabel : undefined}
          emptyHeading={`${slot.stageLabel} slot is empty`}
          emptySubtext="Paste a YouTube, Shorts, Vimeo, Loom, Google Drive, or MP4 HTTPS URL below."
        />

        <div className="space-y-4">
          <div>
            <label htmlFor={`url-${slot.sectionKey}`} className={labelCls}>
              <span className="inline-flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#087EA4]" />
                Video URL (HTTPS or /assets/...)
              </span>
            </label>
            <input
              id={`url-${slot.sectionKey}`}
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or /assets/..."
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`title-${slot.sectionKey}`} className={labelCls}>
                Display Title
              </label>
              <input
                id={`title-${slot.sectionKey}`}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor={`status-${slot.sectionKey}`} className={labelCls}>
                Visibility
              </label>
              <select
                id={`status-${slot.sectionKey}`}
                value={status}
                onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
                className={inputCls}
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor={`thumb-${slot.sectionKey}`} className={labelCls}>
              Custom Thumbnail URL (optional — YouTube auto-generates one)
            </label>
            <input
              id={`thumb-${slot.sectionKey}`}
              type="text"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor={`desc-${slot.sectionKey}`} className={labelCls}>
              Description
            </label>
            <textarea
              id={`desc-${slot.sectionKey}`}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-[#DFE8EF] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving || !canEdit}
              onClick={() => setVideoUrl(slot.defaultVideoUrl)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-[#020B2D] hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
            >
              Reset Default ({slot.clipLabel})
            </button>
            <button
              type="button"
              disabled={saving || !canEdit}
              onClick={() => void handleSave(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear URL
            </button>
          </div>
          <button
            type="button"
            disabled={saving || !canEdit}
            onClick={() => void handleSave(false)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#020B2D] text-white text-xs font-semibold hover:bg-[#102746] disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const VideoManagementTab: React.FC<VideoManagementTabProps> = ({
  userUid,
  userEmail,
  canEdit,
  rows,
  showToast,
  setErrorMsg,
  logAudit,
  refreshPublicContent,
  reloadAdminData,
}) => {
  const byKey = useMemo(() => {
    const map = new Map<string, VideoItemRecord>();
    for (const r of rows) {
      map.set(r.sectionKey || r.id, r);
    }
    return map;
  }, [rows]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#087EA4]">
          Website Management → Video Showcase
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#020B2D]">
          Before &amp; After Video Showcase
        </h1>
        <p className="mt-1.5 text-sm text-[#536579] max-w-3xl leading-relaxed">
          Configure external video links for both showcase panels — no video file uploads or Firebase Storage required. Both slots play the built-in English Before &amp; After videos by default and can be replaced anytime with YouTube, YouTube Shorts, Vimeo, Loom, Google Drive, Dailymotion, or direct HTTPS MP4/WebM links.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
        {SHOWCASE_SLOTS.map((slot) => (
          <SlotEditorCard
            key={`${slot.sectionKey}-${byKey.get(slot.sectionKey)?.version ?? 0}`}
            slot={slot}
            record={byKey.get(slot.sectionKey)}
            userUid={userUid}
            userEmail={userEmail}
            canEdit={canEdit}
            showToast={showToast}
            setErrorMsg={setErrorMsg}
            logAudit={logAudit}
            refreshPublicContent={refreshPublicContent}
            reloadAdminData={reloadAdminData}
          />
        ))}
      </div>
    </div>
  );
};
