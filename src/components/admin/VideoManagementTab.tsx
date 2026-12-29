import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  UploadTask,
  getDownloadURL,
  ref as storageRef,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  Film,
  History,
  Link as LinkIcon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { db, storage } from '../../lib/firebase';
import firebaseConfig from '../../../firebase-applet-config.json';
import { VideoItemRecord } from '../../lib/cmsContext';
import { makeSlug, truncate } from '../../lib/validation';
import {
  DEFAULT_VIDEO_SECTIONS,
  DefaultVideoSection,
  MAX_VIDEO_SIZE_MB,
  StorageBucketStatus,
  VideoSourceType,
  captureVideoThumbnailBlob,
  extractYouTubeId,
  formatBytes,
  formatStorageError,
  getMimeTypeForVideo,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  isBucketMissingError,
  isValidVideoUrl,
  probeStorageBucket,
  resolvePlaybackUrl,
  sanitizeStorageFileName,
  validateThumbnailFile,
  validateVideoFile,
} from '../../lib/videoUtils';

interface VideoHistoryRow {
  id: string;
  sectionKey: string;
  sectionTitle: string;
  previousVideoUrl?: string;
  newVideoUrl?: string;
  previousThumbnailUrl?: string;
  newThumbnailUrl?: string;
  previousSourceType?: string;
  newSourceType: string;
  fileName?: string;
  action: 'replace' | 'restore' | 'update' | 'remove';
  actorUid?: string;
  actorEmail: string;
  createdAt?: { seconds?: number };
}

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

interface MergedSlot {
  sectionKey: string;
  sectionLabel: string;
  locationLabel: string;
  isCustom: boolean;
  isPublished: boolean;
  hasOverride: boolean;
  title: string;
  description: string;
  category: string;
  videoUrl: string;
  previousVideoUrl: string;
  thumbnailUrl: string;
  previousThumbnailUrl: string;
  sourceType: VideoSourceType;
  durationLabel: string;
  fileName: string;
  fileSizeBytes: number;
  version: number;
  startTimeSeconds: number;
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
  controls: boolean;
  sortOrder: number;
  updatedByEmail: string;
  updatedAtSeconds?: number;
}

function buildSlot(
  base: DefaultVideoSection | null,
  record: VideoItemRecord | undefined
): MergedSlot {
  const sectionKey = record?.sectionKey || record?.id || base?.sectionKey || 'custom-video';
  return {
    sectionKey,
    sectionLabel: base?.sectionLabel || record?.category || 'Custom Showcase Video',
    locationLabel: base?.locationLabel || 'Homepage · Video Showcase',
    isCustom: !base,
    isPublished: record ? record.status === 'published' : true,
    hasOverride: Boolean(record),
    title: record?.title || base?.title || 'Untitled Video',
    description: record?.description ?? base?.description ?? '',
    category: record?.category || base?.category || 'Product Overview',
    videoUrl: record?.videoUrl || base?.videoUrl || '',
    previousVideoUrl: record?.previousVideoUrl || '',
    thumbnailUrl: record?.thumbnailUrl || '',
    previousThumbnailUrl: record?.previousThumbnailUrl || '',
    sourceType: (record?.sourceType as VideoSourceType) || (record?.videoUrl ? 'url' : 'default'),
    durationLabel: record?.durationLabel ?? base?.durationLabel ?? '',
    fileName: record?.fileName || '',
    fileSizeBytes: record?.fileSizeBytes || 0,
    version: record?.version || 1,
    startTimeSeconds: record?.startTimeSeconds ?? base?.startTimeSeconds ?? 0,
    autoplay: record?.autoplay ?? base?.autoplay ?? false,
    muted: record?.muted ?? base?.muted ?? false,
    loop: record?.loop ?? base?.loop ?? false,
    controls: record?.controls ?? base?.controls ?? true,
    sortOrder: record?.sortOrder ?? base?.sortOrder ?? 10,
    updatedByEmail: record?.updatedByEmail || '',
    updatedAtSeconds: record?.updatedAt?.seconds,
  };
}

function formatDate(seconds?: number): string {
  if (!seconds) return 'Built-in default';
  return new Date(seconds * 1000).toLocaleString();
}

function sourceBadgeLabel(source: VideoSourceType): string {
  if (source === 'uploaded') return 'Uploaded Video';
  if (source === 'youtube') return 'YouTube Link';
  if (source === 'url') return 'External HTTPS URL';
  return 'Built-in Official MP4';
}

export const VideoManagementTab: React.FC<VideoManagementTabProps> = ({
  userUid,
  userEmail,
  canEdit,
  isSuper,
  rows,
  showToast,
  setErrorMsg,
  logAudit,
  refreshPublicContent,
  reloadAdminData,
}) => {
  const slots = useMemo<MergedSlot[]>(() => {
    const byKey = new Map<string, VideoItemRecord>();
    rows.forEach((r) => {
      byKey.set(r.sectionKey || r.id, r);
    });
    const list: MergedSlot[] = DEFAULT_VIDEO_SECTIONS.map((base) =>
      buildSlot(base, byKey.get(base.sectionKey))
    );
    const defaultKeys = new Set(DEFAULT_VIDEO_SECTIONS.map((d) => d.sectionKey));
    rows.forEach((r) => {
      const key = r.sectionKey || r.id;
      if (!defaultKeys.has(key)) {
        list.push(buildSlot(null, r));
      }
    });
    return list;
  }, [rows]);

  const [selectedKey, setSelectedKey] = useState<string>(DEFAULT_VIDEO_SECTIONS[0].sectionKey);
  const [creatingNew, setCreatingNew] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [newSectionCategory, setNewSectionCategory] = useState('Module Walkthrough');

  const activeSlot = useMemo(
    () => slots.find((s) => s.sectionKey === selectedKey) || slots[0],
    [slots, selectedKey]
  );

  // History rows for selected section
  const [historyRows, setHistoryRows] = useState<VideoHistoryRow[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Replace / edit draft state
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [sourceMode, setSourceMode] = useState<'upload' | 'url' | 'youtube'>('upload');
  const [draftTitle, setDraftTitle] = useState(activeSlot.title);
  const [draftDesc, setDraftDesc] = useState(activeSlot.description);
  const [draftCategory, setDraftCategory] = useState(activeSlot.category);
  const [draftDuration, setDraftDuration] = useState(activeSlot.durationLabel);
  const [draftStartTime, setDraftStartTime] = useState(activeSlot.startTimeSeconds);
  const [draftThumbUrl, setDraftThumbUrl] = useState(activeSlot.thumbnailUrl);
  const [draftAutoplay, setDraftAutoplay] = useState(activeSlot.autoplay);
  const [draftMuted, setDraftMuted] = useState(activeSlot.muted);
  const [draftLoop, setDraftLoop] = useState(activeSlot.loop);
  const [draftControls, setDraftControls] = useState(activeSlot.controls);
  const [draftPublished, setDraftPublished] = useState(activeSlot.isPublished);
  const [draftUrlInput, setDraftUrlInput] = useState('');

  // Upload state (non-blocking resumable Firebase Storage task)
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string>('');
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [uploadedFileSize, setUploadedFileSize] = useState<number>(0);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [storageStatus, setStorageStatus] = useState<StorageBucketStatus>('idle');
  const [thumbBusy, setThumbBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const storageErrorOptions = useMemo(
    () => ({
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
    }),
    []
  );

  const checkStorageAvailability = useCallback(async () => {
    setStorageStatus('checking');
    const result = await probeStorageBucket(firebaseConfig.storageBucket);
    setStorageStatus(result);
    return result;
  }, []);

  // Modals
  const [previewModal, setPreviewModal] = useState<{
    title: string;
    url: string;
    sourceType: VideoSourceType;
    thumbnailUrl?: string;
    autoplay?: boolean;
    muted?: boolean;
    loop?: boolean;
    controls?: boolean;
    start?: number;
  } | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const uploadTaskRef = useRef<UploadTask | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);

  const revokeLocalPreview = useCallback(() => {
    setLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
  }, []);

  const resetDraftFromSlot = useCallback(
    (slot: MergedSlot) => {
      if (uploadTaskRef.current) {
        uploadTaskRef.current.cancel();
        uploadTaskRef.current = null;
      }
      revokeLocalPreview();
      setDraftTitle(slot.title);
      setDraftDesc(slot.description);
      setDraftCategory(slot.category);
      setDraftDuration(slot.durationLabel);
      setDraftStartTime(slot.startTimeSeconds);
      setDraftThumbUrl(slot.thumbnailUrl);
      setDraftAutoplay(slot.autoplay);
      setDraftMuted(slot.muted);
      setDraftLoop(slot.loop);
      setDraftControls(slot.controls);
      setDraftPublished(slot.isPublished);
      setDraftUrlInput(
        slot.sourceType === 'url' || slot.sourceType === 'youtube' ? slot.videoUrl : ''
      );
      setSourceMode(slot.sourceType === 'youtube' ? 'youtube' : slot.sourceType === 'url' ? 'url' : 'upload');
      setSelectedFile(null);
      setUploadedVideoUrl('');
      setUploadedFileName('');
      setUploadedFileSize(0);
      setUploadProgress(0);
      setUploading(false);
      setUploadError('');
      setReplaceOpen(false);
      setConfirmRemove(false);
    },
    [revokeLocalPreview]
  );

  useEffect(() => {
    resetDraftFromSlot(activeSlot);
  }, [activeSlot.sectionKey, activeSlot.updatedAtSeconds, resetDraftFromSlot]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (uploadTaskRef.current) uploadTaskRef.current.cancel();
    };
  }, []);

  useEffect(() => {
    if (replaceOpen && sourceMode === 'upload' && storageStatus === 'idle') {
      void checkStorageAvailability();
    }
  }, [replaceOpen, sourceMode, storageStatus, checkStorageAvailability]);

  const loadHistory = useCallback(async (sectionKey: string) => {
    setHistoryLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'video_history'), orderBy('createdAt', 'desc'), limit(60))
      );
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<VideoHistoryRow, 'id'>) }))
        .filter((item) => item.sectionKey === sectionKey);
      setHistoryRows(list);
    } catch {
      setHistoryRows([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory(activeSlot.sectionKey);
  }, [activeSlot.sectionKey, loadHistory]);

  const handleVideoFileSelected = (file: File | undefined) => {
    if (!file) return;
    setUploadError('');
    const err = validateVideoFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    revokeLocalPreview();
    setSelectedFile(file);
    setLocalPreviewUrl(URL.createObjectURL(file));
    setUploadedVideoUrl('');
    setUploadedFileName(file.name);
    setUploadedFileSize(file.size);
    setUploadProgress(0);
    setReplaceOpen(true);
    setSourceMode('upload');
  };

  const handleStartUpload = async () => {
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required to upload videos.');
    if (!selectedFile) return setUploadError('Select a video file first.');
    setUploadError('');

    // Pre-check whether Firebase Storage bucket is activated to avoid cryptic storage/unknown errors
    const probeResult = await checkStorageAvailability();
    if (probeResult === 'not-found') {
      setUploadError(
        formatStorageError({ code: 'storage/bucket-not-found' }, storageErrorOptions)
      );
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const safeName = sanitizeStorageFileName(selectedFile.name);
    const targetPath = `videos/${activeSlot.sectionKey}/${Date.now()}-${safeName}`;
    const fileRef = storageRef(storage, targetPath);
    const task = uploadBytesResumable(fileRef, selectedFile, {
      contentType: getMimeTypeForVideo(selectedFile),
      cacheControl: 'public, max-age=31536000, immutable',
    });
    uploadTaskRef.current = task;

    task.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / Math.max(1, snapshot.totalBytes)) * 100);
        setUploadProgress(pct);
      },
      (error) => {
        console.error('Firebase Storage video upload failed:', error);
        setUploading(false);
        uploadTaskRef.current = null;
        if (isBucketMissingError(error)) {
          setStorageStatus('not-found');
        } else {
          void checkStorageAvailability();
        }
        setUploadError(formatStorageError(error, storageErrorOptions));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          setUploadedVideoUrl(url);
          setUploadProgress(100);
          setUploading(false);
          uploadTaskRef.current = null;
          showToast('Upload complete. Preview your video and click Save & Publish to go live.');
        } catch (err) {
          console.error('Firebase Storage getDownloadURL failed:', err);
          setUploading(false);
          uploadTaskRef.current = null;
          setUploadError(formatStorageError(err, storageErrorOptions));
        }
      }
    );
  };

  const handleCancelUpload = () => {
    if (uploadTaskRef.current) {
      uploadTaskRef.current.cancel();
      uploadTaskRef.current = null;
    }
    setUploading(false);
    setUploadProgress(0);
    setUploadError('Upload cancelled. Your existing published video remains active.');
  };

  const handleThumbnailFile = async (file: File | undefined) => {
    if (!file || !canEdit) return;
    const err = validateThumbnailFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    setThumbBusy(true);
    setUploadError('');
    try {
      const safeName = sanitizeStorageFileName(file.name);
      const tRef = storageRef(storage, `thumbnails/${activeSlot.sectionKey}/${Date.now()}-${safeName}`);
      const task = uploadBytesResumable(tRef, file, {
        contentType: file.type,
        cacheControl: 'public, max-age=31536000, immutable',
      });
      await new Promise<void>((resolve, reject) => {
        task.on('state_changed', undefined, reject, () => resolve());
      });
      const url = await getDownloadURL(task.snapshot.ref);
      setDraftThumbUrl(url);
      showToast('Custom thumbnail uploaded. Click Save & Publish to apply.');
    } catch (err) {
      console.error('Firebase Storage thumbnail upload failed:', err);
      if (isBucketMissingError(err)) setStorageStatus('not-found');
      setUploadError(formatStorageError(err, storageErrorOptions));
    } finally {
      setThumbBusy(false);
    }
  };

  const handleAutoCaptureThumbnail = async () => {
    if (!selectedFile) {
      return setUploadError('Select a local video file first to capture a thumbnail frame.');
    }
    setThumbBusy(true);
    setUploadError('');
    try {
      const blob = await captureVideoThumbnailBlob(selectedFile);
      const tRef = storageRef(
        storage,
        `thumbnails/${activeSlot.sectionKey}/${Date.now()}-auto-poster.jpg`
      );
      const task = uploadBytesResumable(tRef, blob, {
        contentType: 'image/jpeg',
        cacheControl: 'public, max-age=31536000, immutable',
      });
      await new Promise<void>((resolve, reject) => {
        task.on('state_changed', undefined, reject, () => resolve());
      });
      const url = await getDownloadURL(task.snapshot.ref);
      setDraftThumbUrl(url);
      showToast('Thumbnail captured automatically and uploaded.');
    } catch (err) {
      console.error('Thumbnail auto-capture/upload failed:', err);
      const hasStorageCode =
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        String((err as { code?: unknown }).code).startsWith('storage/');
      if (hasStorageCode) {
        if (isBucketMissingError(err)) setStorageStatus('not-found');
        setUploadError(formatStorageError(err, storageErrorOptions));
      } else {
        setUploadError(
          err instanceof Error ? err.message : 'Unable to capture thumbnail from this video.'
        );
      }
    } finally {
      setThumbBusy(false);
    }
  };

  const writeHistory = async (payload: Omit<VideoHistoryRow, 'id' | 'createdAt'>) => {
    try {
      await addDoc(collection(db, 'video_history'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Non-blocking if history rules pending deploy
    }
  };

  const handleSaveAndPublish = async (publishNow: boolean) => {
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    if (uploading) return setUploadError('Please wait for the active upload to finish before publishing.');
    setUploadError('');

    let nextVideoUrl = activeSlot.videoUrl;
    let nextSourceType: VideoSourceType = activeSlot.sourceType;
    let nextFileName = activeSlot.fileName;
    let nextFileSize = activeSlot.fileSizeBytes;
    let nextThumbUrl = draftThumbUrl.trim();
    let isVideoReplacement = false;

    if (replaceOpen) {
      if (sourceMode === 'upload') {
        if (selectedFile && !uploadedVideoUrl) {
          return setUploadError('Click "Start Upload" first and wait until upload reaches 100% before publishing.');
        }
        if (uploadedVideoUrl) {
          nextVideoUrl = uploadedVideoUrl;
          nextSourceType = 'uploaded';
          nextFileName = uploadedFileName;
          nextFileSize = uploadedFileSize;
          isVideoReplacement = true;
        }
      } else if (sourceMode === 'url') {
        const clean = draftUrlInput.trim();
        if (!clean || !isValidVideoUrl(clean, 'url')) {
          return setUploadError('Enter a valid HTTPS video URL (https://...).');
        }
        nextVideoUrl = clean;
        nextSourceType = 'url';
        nextFileName = clean.split('/').pop()?.split('?')[0] || '';
        nextFileSize = 0;
        isVideoReplacement = clean !== activeSlot.videoUrl;
      } else if (sourceMode === 'youtube') {
        const clean = draftUrlInput.trim();
        if (!clean || !extractYouTubeId(clean)) {
          return setUploadError('Enter a valid YouTube URL (youtube.com/watch?v=... or youtu.be/...).');
        }
        nextVideoUrl = clean;
        nextSourceType = 'youtube';
        nextFileName = '';
        nextFileSize = 0;
        if (!nextThumbUrl) {
          nextThumbUrl = getYouTubeThumbnailUrl(clean) || '';
        }
        isVideoReplacement = clean !== activeSlot.videoUrl;
      }
    }

    if (nextThumbUrl && !isValidVideoUrl(nextThumbUrl, 'url')) {
      return setUploadError('Thumbnail URL must start with https:// or /assets/.');
    }

    setSaving(true);
    try {
      const nextVersion = isVideoReplacement ? activeSlot.version + 1 : activeSlot.version;
      const previousVideoUrl = isVideoReplacement
        ? activeSlot.videoUrl
        : activeSlot.previousVideoUrl;
      const previousThumbnailUrl = isVideoReplacement
        ? activeSlot.thumbnailUrl
        : activeSlot.previousThumbnailUrl;

      await setDoc(doc(db, 'video_items', activeSlot.sectionKey), {
        sectionKey: activeSlot.sectionKey,
        title: truncate(draftTitle || activeSlot.sectionLabel, 180),
        description: truncate(draftDesc, 800),
        videoUrl: truncate(nextVideoUrl, 1000),
        previousVideoUrl: truncate(previousVideoUrl, 1000),
        thumbnailUrl: truncate(nextThumbUrl, 1000),
        previousThumbnailUrl: truncate(previousThumbnailUrl, 1000),
        sourceType: nextSourceType,
        durationLabel: truncate(draftDuration, 40),
        fileName: truncate(nextFileName, 200),
        fileSizeBytes: nextFileSize || 0,
        version: nextVersion,
        category: truncate(draftCategory || activeSlot.category, 60),
        startTimeSeconds: Math.max(0, Math.min(36000, Number(draftStartTime) || 0)),
        autoplay: Boolean(draftAutoplay),
        muted: Boolean(draftMuted),
        loop: Boolean(draftLoop),
        controls: Boolean(draftControls),
        sortOrder: activeSlot.sortOrder,
        status: publishNow ? 'published' : 'draft',
        updatedBy: userUid,
        updatedByEmail: userEmail,
        updatedAt: serverTimestamp(),
      });

      await writeHistory({
        sectionKey: activeSlot.sectionKey,
        sectionTitle: truncate(draftTitle || activeSlot.sectionLabel, 180),
        previousVideoUrl: truncate(activeSlot.videoUrl, 1000),
        newVideoUrl: truncate(nextVideoUrl, 1000),
        previousThumbnailUrl: truncate(activeSlot.thumbnailUrl, 1000),
        newThumbnailUrl: truncate(nextThumbUrl, 1000),
        previousSourceType: activeSlot.sourceType,
        newSourceType: nextSourceType,
        fileName: truncate(nextFileName, 200),
        action: isVideoReplacement ? 'replace' : 'update',
        actorUid: userUid,
        actorEmail: userEmail,
      });

      await logAudit(
        isVideoReplacement ? 'replace_video' : 'update_video',
        'video_items',
        activeSlot.sectionKey,
        `${isVideoReplacement ? 'Replaced' : 'Updated'} video for ${activeSlot.sectionLabel} (${publishNow ? 'published' : 'draft'})`
      );

      await Promise.all([refreshPublicContent(), reloadAdminData(), loadHistory(activeSlot.sectionKey)]);
      setReplaceOpen(false);
      setSelectedFile(null);
      setUploadedVideoUrl('');
      revokeLocalPreview();
      showToast(
        publishNow
          ? 'Video updated successfully. The new video is now live on your website.'
          : 'Video changes saved as draft. Existing live video remains active.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setErrorMsg(
        msg.toLowerCase().includes('permission')
          ? 'Database permission denied. Deploy the updated firestore.rules from Firebase Console or CLI.'
          : 'Failed to save video settings. Your previous published video remains active.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreVersion = async (
    targetUrl: string,
    targetThumb: string,
    targetSource: VideoSourceType
  ) => {
    if (!canEdit || !targetUrl) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'video_items', activeSlot.sectionKey), {
        sectionKey: activeSlot.sectionKey,
        title: activeSlot.title,
        description: activeSlot.description,
        videoUrl: truncate(targetUrl, 1000),
        previousVideoUrl: truncate(activeSlot.videoUrl, 1000),
        thumbnailUrl: truncate(targetThumb, 1000),
        previousThumbnailUrl: truncate(activeSlot.thumbnailUrl, 1000),
        sourceType: targetSource,
        durationLabel: activeSlot.durationLabel,
        fileName: '',
        fileSizeBytes: 0,
        version: activeSlot.version + 1,
        category: activeSlot.category,
        startTimeSeconds: activeSlot.startTimeSeconds,
        autoplay: activeSlot.autoplay,
        muted: activeSlot.muted,
        loop: activeSlot.loop,
        controls: activeSlot.controls,
        sortOrder: activeSlot.sortOrder,
        status: 'published',
        updatedBy: userUid,
        updatedByEmail: userEmail,
        updatedAt: serverTimestamp(),
      });

      await writeHistory({
        sectionKey: activeSlot.sectionKey,
        sectionTitle: activeSlot.title,
        previousVideoUrl: truncate(activeSlot.videoUrl, 1000),
        newVideoUrl: truncate(targetUrl, 1000),
        previousThumbnailUrl: truncate(activeSlot.thumbnailUrl, 1000),
        newThumbnailUrl: truncate(targetThumb, 1000),
        previousSourceType: activeSlot.sourceType,
        newSourceType: targetSource,
        action: 'restore',
        actorUid: userUid,
        actorEmail: userEmail,
      });

      await logAudit(
        'restore_video',
        'video_items',
        activeSlot.sectionKey,
        `Restored previous video for ${activeSlot.sectionLabel}`
      );
      await Promise.all([refreshPublicContent(), reloadAdminData(), loadHistory(activeSlot.sectionKey)]);
      showToast('Previous video restored successfully and is now live.');
    } catch {
      setErrorMsg('Failed to restore previous video.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveConfirmed = async () => {
    if (!canEdit) return;
    setSaving(true);
    try {
      if (activeSlot.isCustom && isSuper) {
        await deleteDoc(doc(db, 'video_items', activeSlot.sectionKey));
        await writeHistory({
          sectionKey: activeSlot.sectionKey,
          sectionTitle: activeSlot.title,
          previousVideoUrl: activeSlot.videoUrl,
          newVideoUrl: '',
          previousSourceType: activeSlot.sourceType,
          newSourceType: 'default',
          action: 'remove',
          actorUid: userUid,
          actorEmail: userEmail,
        });
        await logAudit('remove_video', 'video_items', activeSlot.sectionKey, `Removed custom video ${activeSlot.title}`);
        setSelectedKey(DEFAULT_VIDEO_SECTIONS[0].sectionKey);
      } else {
        // Built-in section: revert safely to unpublished or default without deleting history
        const base = DEFAULT_VIDEO_SECTIONS.find((d) => d.sectionKey === activeSlot.sectionKey);
        await setDoc(doc(db, 'video_items', activeSlot.sectionKey), {
          sectionKey: activeSlot.sectionKey,
          title: base?.title || activeSlot.title,
          description: base?.description || activeSlot.description,
          videoUrl: base?.videoUrl || '',
          previousVideoUrl: truncate(activeSlot.videoUrl, 1000),
          thumbnailUrl: '',
          previousThumbnailUrl: truncate(activeSlot.thumbnailUrl, 1000),
          sourceType: 'default',
          durationLabel: base?.durationLabel || '',
          fileName: '',
          fileSizeBytes: 0,
          version: activeSlot.version + 1,
          category: base?.category || activeSlot.category,
          startTimeSeconds: base?.startTimeSeconds || 0,
          autoplay: false,
          muted: false,
          loop: false,
          controls: true,
          sortOrder: base?.sortOrder ?? activeSlot.sortOrder,
          status: 'draft',
          updatedBy: userUid,
          updatedByEmail: userEmail,
          updatedAt: serverTimestamp(),
        });
        await writeHistory({
          sectionKey: activeSlot.sectionKey,
          sectionTitle: activeSlot.title,
          previousVideoUrl: activeSlot.videoUrl,
          newVideoUrl: base?.videoUrl || '',
          previousSourceType: activeSlot.sourceType,
          newSourceType: 'default',
          action: 'remove',
          actorUid: userUid,
          actorEmail: userEmail,
        });
        await logAudit('remove_video', 'video_items', activeSlot.sectionKey, `Reset ${activeSlot.sectionLabel} to default`);
      }
      setConfirmRemove(false);
      await Promise.all([refreshPublicContent(), reloadAdminData(), loadHistory(activeSlot.sectionKey)]);
      showToast('Video override removed safely. History retained for rollback.');
    } catch {
      setErrorMsg('Failed to remove video override.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateNewSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (newSectionTitle.trim().length < 2) return setErrorMsg('Enter a title for the new video card.');
    const key = makeSlug(newSectionTitle) || `video-${Date.now()}`;
    setSaving(true);
    try {
      await setDoc(doc(db, 'video_items', key), {
        sectionKey: key,
        title: truncate(newSectionTitle, 180),
        description: '',
        videoUrl: '',
        previousVideoUrl: '',
        thumbnailUrl: '',
        sourceType: 'url',
        durationLabel: '',
        category: truncate(newSectionCategory || 'Module Walkthrough', 60),
        startTimeSeconds: 0,
        autoplay: false,
        muted: false,
        loop: false,
        controls: true,
        sortOrder: slots.length + 1,
        status: 'draft',
        updatedBy: userUid,
        updatedByEmail: userEmail,
        updatedAt: serverTimestamp(),
      });
      await reloadAdminData();
      setSelectedKey(key);
      setCreatingNew(false);
      setNewSectionTitle('');
      setReplaceOpen(true);
      showToast('New draft video slot created. Upload or paste a video link, then Save & Publish.');
    } catch {
      setErrorMsg('Could not create new video slot.');
    } finally {
      setSaving(false);
    }
  };

  const currentPlaybackUrl = resolvePlaybackUrl(activeSlot.videoUrl, activeSlot.version);
  const currentYoutubeEmbed =
    activeSlot.sourceType === 'youtube' || extractYouTubeId(activeSlot.videoUrl)
      ? getYouTubeEmbedUrl(activeSlot.videoUrl, {
          autoplay: false,
          muted: activeSlot.muted,
          loop: activeSlot.loop,
          controls: activeSlot.controls,
          start: activeSlot.startTimeSeconds,
        })
      : null;

  const newPreviewYoutubeEmbed =
    sourceMode === 'youtube' ? getYouTubeEmbedUrl(draftUrlInput) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#087EA4]">
            Website Management → Video Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#020B2D]">Video Management</h1>
          <p className="mt-1 text-sm text-[#536579]">
            Manage and replace videos across all {slots.length} connected website sections without editing code or redeploying.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreatingNew((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Upload New Video
        </button>
      </div>

      {/* Create New Video Slot Form */}
      {creatingNew && (
        <form
          onSubmit={handleCreateNewSlot}
          className="bg-[#E8FCFF]/60 border border-[#12D9FF]/50 rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-sm font-bold text-[#020B2D]">Add a New Video Showcase Entry</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Video Title (e.g. IPD & Ward Management Demo)"
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              className={inputCls}
            />
            <input
              placeholder="Department / Category"
              value={newSectionCategory}
              onChange={(e) => setNewSectionCategory(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || !canEdit}
              className="px-4 py-2 rounded-lg bg-[#020B2D] text-white text-xs font-semibold cursor-pointer"
            >
              Create Draft Slot
            </button>
            <button
              type="button"
              onClick={() => setCreatingNew(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#020B2D] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Connected Website Video Sections List */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-[#F5F7FA]">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#020B2D]">
              Connected Sections ({slots.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
            {slots.map((slot) => {
              const isSelected = slot.sectionKey === activeSlot.sectionKey;
              return (
                <button
                  key={slot.sectionKey}
                  type="button"
                  onClick={() => setSelectedKey(slot.sectionKey)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E8FCFF] border-l-4 border-l-[#020B2D]'
                      : 'hover:bg-[#F5F7FA]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#020B2D] leading-snug">
                      {slot.sectionLabel}
                    </p>
                    <span
                      className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded ${
                        slot.isPublished
                          ? 'bg-[#E8FCFF] text-[#087EA4] border border-[#12D9FF]/50'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {slot.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#536579]">{slot.locationLabel}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {sourceBadgeLabel(slot.sourceType)}
                    {slot.hasOverride ? ' · Customized' : ' · Default'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Video Editor & Replacement Workspace */}
        <div className="xl:col-span-8 space-y-6">
          {/* CURRENT VIDEO PREVIEW */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#087EA4]">{activeSlot.locationLabel}</p>
                <h2 className="text-xl font-bold text-[#020B2D]">{activeSlot.sectionLabel}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F5F7FA] border border-slate-200 text-[#020B2D]">
                  {sourceBadgeLabel(activeSlot.sourceType)}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                    activeSlot.isPublished
                      ? 'bg-[#E8FCFF] text-[#087EA4] border border-[#12D9FF]/60'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {activeSlot.isPublished ? 'Active · Published' : 'Unpublished · Draft'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* Thumbnail / Inline Preview */}
              <div className="md:col-span-6 rounded-xl overflow-hidden bg-[#020B2D] border border-slate-200 aspect-video relative">
                {currentYoutubeEmbed ? (
                  <iframe
                    src={currentYoutubeEmbed}
                    title={activeSlot.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : activeSlot.videoUrl ? (
                  <video
                    key={currentPlaybackUrl}
                    src={currentPlaybackUrl}
                    poster={activeSlot.thumbnailUrl || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs gap-2 p-4 text-center">
                    <Film className="w-6 h-6" />
                    <span>No video assigned yet. Click Replace Video to upload or link one.</span>
                  </div>
                )}
              </div>

              {/* Metadata */}
              <div className="md:col-span-6 space-y-3 text-sm">
                <div>
                  <p className="text-xs font-medium text-[#536579]">Current Title</p>
                  <p className="font-semibold text-[#020B2D]">{activeSlot.title}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#536579]">Last Updated</p>
                    <p className="font-medium text-[#020B2D]">{formatDate(activeSlot.updatedAtSeconds)}</p>
                  </div>
                  <div>
                    <p className="text-[#536579]">Version</p>
                    <p className="font-mono font-semibold text-[#020B2D]">v{activeSlot.version}</p>
                  </div>
                  {activeSlot.fileName && (
                    <div className="col-span-2">
                      <p className="text-[#536579]">File</p>
                      <p className="font-mono text-[#020B2D] truncate">
                        {activeSlot.fileName} {activeSlot.fileSizeBytes ? `(${formatBytes(activeSlot.fileSizeBytes)})` : ''}
                      </p>
                    </div>
                  )}
                </div>
                {activeSlot.updatedByEmail && (
                  <p className="text-xs text-[#536579]">
                    Updated by <span className="font-medium text-[#020B2D]">{activeSlot.updatedByEmail}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() =>
                  setPreviewModal({
                    title: activeSlot.title,
                    url: currentPlaybackUrl,
                    sourceType: activeSlot.sourceType,
                    thumbnailUrl: activeSlot.thumbnailUrl,
                    autoplay: false,
                    muted: activeSlot.muted,
                    loop: activeSlot.loop,
                    controls: activeSlot.controls,
                    start: activeSlot.startTimeSeconds,
                  })
                }
                disabled={!activeSlot.videoUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#020B2D] hover:bg-[#F5F7FA] disabled:opacity-50 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview Video
              </button>

              <button
                type="button"
                disabled={!canEdit}
                onClick={() => setReplaceOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#020B2D] text-white text-xs font-semibold hover:bg-[#102746] disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Replace Video
              </button>

              {activeSlot.previousVideoUrl && (
                <button
                  type="button"
                  disabled={!canEdit || saving}
                  onClick={() =>
                    void handleRestoreVersion(
                      activeSlot.previousVideoUrl,
                      activeSlot.previousThumbnailUrl,
                      extractYouTubeId(activeSlot.previousVideoUrl) ? 'youtube' : 'url'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E8FCFF] border border-[#12D9FF]/60 text-xs font-semibold text-[#020B2D] hover:bg-[#d5f5fb] disabled:opacity-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore Previous Video
                </button>
              )}

              <button
                type="button"
                disabled={!canEdit || saving}
                onClick={() => setConfirmRemove(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer ml-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Video
              </button>
            </div>

            {confirmRemove && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-900">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {activeSlot.isCustom
                      ? 'Remove this custom video card from the public showcase? Replacement history is preserved.'
                      : 'Revert this section to its default built-in video state? Replacement history is preserved so you can restore anytime.'}
                  </span>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleRemoveConfirmed()}
                    disabled={saving}
                    className="px-3 py-1.5 rounded-lg bg-red-700 text-white font-semibold cursor-pointer"
                  >
                    Confirm Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(false)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-800 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* REPLACE / UPLOAD NEW VIDEO WORKSPACE */}
          {replaceOpen && (
            <div className="bg-white border-2 border-[#12D9FF]/60 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#020B2D]">New Video Replacement</h3>
                  <p className="text-xs text-[#536579]">
                    Your existing published video stays live until upload completes and you click <strong>Save &amp; Publish</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => resetDraftFromSlot(activeSlot)}
                  aria-label="Close replacement panel"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#020B2D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Source Mode Tabs */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'upload', label: 'Upload File (MP4 / WebM / MOV)', icon: Upload },
                  { id: 'url', label: 'Direct HTTPS Video URL', icon: LinkIcon },
                  { id: 'youtube', label: 'YouTube Link', icon: Video },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = sourceMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSourceMode(m.id as 'upload' | 'url' | 'youtube');
                        setUploadError('');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#020B2D] text-white border-[#020B2D]'
                          : 'bg-[#F5F7FA] text-[#536579] border-slate-200 hover:text-[#020B2D]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {sourceMode === 'upload' && (
                <div className="space-y-4">
                  {storageStatus === 'not-found' && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2.5 leading-relaxed">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-semibold">
                            Firebase Storage is not activated yet for{' '}
                            <span className="font-mono">{firebaseConfig.projectId}</span>
                          </p>
                          <p className="text-amber-900">
                            Bucket <span className="font-mono">{firebaseConfig.storageBucket}</span>{' '}
                            returned 404 Not Found, which causes direct uploads to fail with{' '}
                            <span className="font-mono">storage/unknown</span>. To enable direct
                            MP4/WebM/MOV uploads, open Firebase Console &rarr; Storage &rarr; click{' '}
                            <strong>Get Started</strong> and publish{' '}
                            <span className="font-mono">storage.rules</span>. Or update this video
                            right now using a YouTube or direct HTTPS link (saved straight to
                            Firestore).
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pl-6">
                        <button
                          type="button"
                          onClick={() => {
                            setSourceMode('youtube');
                            setUploadError('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#020B2D] text-white font-semibold cursor-pointer"
                        >
                          Use YouTube Link
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSourceMode('url');
                            setUploadError('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-[#020B2D] font-semibold cursor-pointer"
                        >
                          Use Direct HTTPS URL
                        </button>
                        <a
                          href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/storage`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100"
                        >
                          Open Firebase Storage Console
                        </a>
                        <button
                          type="button"
                          onClick={() => void checkStorageAvailability()}
                          className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold cursor-pointer"
                        >
                          Recheck Storage
                        </button>
                      </div>
                    </div>
                  )}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      handleVideoFileSelected(e.dataTransfer.files?.[0]);
                    }}
                    className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                      isDragging
                        ? 'border-[#12D9FF] bg-[#E8FCFF]'
                        : 'border-slate-300 bg-[#F5F7FA]'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-[#087EA4] mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#020B2D]">
                      Drag &amp; drop your video here, or browse files
                    </p>
                    <p className="mt-1 text-xs text-[#536579]">
                      Supported formats: MP4, WebM, MOV · Max {MAX_VIDEO_SIZE_MB} MB (subject to Firebase Storage quota)
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                      onChange={(e) => handleVideoFileSelected(e.target.files?.[0])}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 px-5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#020B2D] hover:bg-slate-50 cursor-pointer"
                    >
                      Browse Files
                    </button>
                  </div>

                  {selectedFile && (
                    <div className="p-4 rounded-xl border border-slate-200 bg-[#F5F7FA] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-semibold text-[#020B2D]">{selectedFile.name}</p>
                          <p className="text-[#536579]">{formatBytes(selectedFile.size)} · {selectedFile.type || 'video file'}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {localPreviewUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewModal({
                                  title: `Preview New Video: ${selectedFile.name}`,
                                  url: localPreviewUrl,
                                  sourceType: 'uploaded',
                                  controls: true,
                                })
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#020B2D] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Preview New Video
                            </button>
                          )}
                          {!uploading && !uploadedVideoUrl && (
                            <button
                              type="button"
                              onClick={handleStartUpload}
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#020B2D] text-white text-xs font-semibold cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              Start Upload
                            </button>
                          )}
                          {uploading && (
                            <button
                              type="button"
                              onClick={handleCancelUpload}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Cancel Upload
                            </button>
                          )}
                        </div>
                      </div>

                      {(uploading || uploadProgress > 0) && (
                        <div className="space-y-1">
                          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-[#12D9FF] transition-all duration-200"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                          <p className="text-xs font-mono text-[#020B2D] flex items-center gap-1.5">
                            {uploadedVideoUrl ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Upload complete (100%) — ready to Save &amp; Publish
                              </>
                            ) : (
                              `Upload progress: ${uploadProgress}%`
                            )}
                          </p>
                        </div>
                      )}

                      {selectedFile.name.toLowerCase().endsWith('.mov') && (
                        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          MOV files may not play in every browser without conversion. MP4 (H.264) or WebM is recommended for best desktop and mobile compatibility.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {(sourceMode === 'url' || sourceMode === 'youtube') && (
                <div className="space-y-3">
                  <div>
                    <label className={labelCls}>
                      {sourceMode === 'youtube'
                        ? 'YouTube Video URL (youtube.com/watch?v=... or youtu.be/...)'
                        : 'Direct HTTPS Video URL (MP4 / WebM)'}
                    </label>
                    <input
                      value={draftUrlInput}
                      onChange={(e) => setDraftUrlInput(e.target.value)}
                      placeholder={
                        sourceMode === 'youtube'
                          ? 'https://www.youtube.com/watch?v=...'
                          : 'https://cdn.yourdomain.com/taqvion-demo.mp4'
                      }
                      className={inputCls}
                    />
                  </div>
                  {sourceMode === 'youtube' && newPreviewYoutubeEmbed && (
                    <div className="rounded-xl overflow-hidden aspect-video bg-black max-w-md border border-slate-200">
                      <iframe
                        src={newPreviewYoutubeEmbed}
                        title="YouTube preview"
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  )}
                  {sourceMode === 'url' && draftUrlInput && isValidVideoUrl(draftUrlInput, 'url') && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal({
                          title: 'Preview New Video URL',
                          url: draftUrlInput,
                          sourceType: 'url',
                          controls: true,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F7FA] border border-slate-300 text-xs font-semibold text-[#020B2D] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview New Video
                    </button>
                  )}
                </div>
              )}

              {uploadError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed space-y-2.5">
                  <p>{uploadError}</p>
                  {sourceMode === 'upload' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSourceMode('youtube');
                          setUploadError('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#020B2D] text-white font-semibold cursor-pointer"
                      >
                        Switch to YouTube Link
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSourceMode('url');
                          setUploadError('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-[#020B2D] font-semibold cursor-pointer"
                      >
                        Switch to Direct HTTPS URL
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* VIDEO DISPLAY SETTINGS */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h3 className="text-base font-bold text-[#020B2D] border-b border-slate-100 pb-3">
              Video Display &amp; Playback Settings
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelCls}>Video Title</label>
                <input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Description</label>
                <textarea
                  rows={2}
                  value={draftDesc}
                  onChange={(e) => setDraftDesc(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Category / Department</label>
                <input
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Duration Label</label>
                  <input
                    value={draftDuration}
                    onChange={(e) => setDraftDuration(e.target.value)}
                    placeholder="e.g. 1:53"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Start Time (sec)</label>
                  <input
                    type="number"
                    min={0}
                    max={36000}
                    value={draftStartTime}
                    onChange={(e) => setDraftStartTime(Number(e.target.value))}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Thumbnail Controls */}
              <div className="sm:col-span-2 space-y-2">
                <label className={labelCls}>Thumbnail / Poster Image URL</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={draftThumbUrl}
                    onChange={(e) => setDraftThumbUrl(e.target.value)}
                    placeholder="https://... (optional poster image)"
                    className={inputCls}
                  />
                  <input
                    ref={thumbInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleThumbnailFile(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={thumbBusy || !canEdit}
                    onClick={() => thumbInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 bg-[#F5F7FA] text-xs font-semibold text-[#020B2D] whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    Upload Thumbnail
                  </button>
                  {selectedFile && (
                    <button
                      type="button"
                      disabled={thumbBusy || !canEdit}
                      onClick={() => void handleAutoCaptureThumbnail()}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#E8FCFF] border border-[#12D9FF]/60 text-xs font-semibold text-[#020B2D] whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Auto-Capture
                    </button>
                  )}
                </div>
                {draftThumbUrl && isValidVideoUrl(draftThumbUrl, 'url') && (
                  <img
                    src={draftThumbUrl}
                    alt="Thumbnail preview"
                    className="h-24 w-44 object-cover rounded-lg border border-slate-200"
                  />
                )}
              </div>
            </div>

            {/* Playback Toggles */}
            <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2 border-t border-slate-100 text-xs font-semibold text-[#020B2D]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={draftAutoplay} onChange={(e) => setDraftAutoplay(e.target.checked)} className="w-4 h-4 accent-[#020B2D]" />
                Autoplay (desktop muted recommended)
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={draftMuted} onChange={(e) => setDraftMuted(e.target.checked)} className="w-4 h-4 accent-[#020B2D]" />
                Muted
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={draftLoop} onChange={(e) => setDraftLoop(e.target.checked)} className="w-4 h-4 accent-[#020B2D]" />
                Loop
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={draftControls} onChange={(e) => setDraftControls(e.target.checked)} className="w-4 h-4 accent-[#020B2D]" />
                Playback Controls
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={draftPublished} onChange={(e) => setDraftPublished(e.target.checked)} className="w-4 h-4 accent-[#020B2D]" />
                Published on Live Website
              </label>
            </div>

            {/* Save / Cancel / Publish Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => resetDraftFromSlot(activeSlot)}
                disabled={saving}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-[#020B2D] hover:bg-[#F5F7FA] cursor-pointer"
              >
                Cancel Changes
              </button>
              <button
                type="button"
                disabled={saving || uploading || !canEdit}
                onClick={() => void handleSaveAndPublish(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E8FCFF] border border-[#12D9FF]/60 text-sm font-semibold text-[#020B2D] hover:bg-[#d5f5fb] disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
              <button
                type="button"
                disabled={saving || uploading || !canEdit}
                onClick={() => void handleSaveAndPublish(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Publishing...' : 'Save & Publish'}
              </button>
            </div>
          </div>

          {/* REPLACEMENT HISTORY & ROLLBACK */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <History className="w-4 h-4 text-[#087EA4]" />
              <h3 className="text-base font-bold text-[#020B2D]">
                Replacement History &amp; Rollback
              </h3>
            </div>
            {historyLoading ? (
              <p className="text-xs text-[#536579]">Loading replacement history...</p>
            ) : historyRows.length === 0 ? (
              <p className="text-xs text-[#536579]">
                No replacement history recorded yet for this video section.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {historyRows.map((h) => (
                  <div
                    key={h.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-semibold text-[#020B2D] capitalize">
                        {h.action} · {h.newSourceType} {h.fileName ? `(${h.fileName})` : ''}
                      </p>
                      <p className="text-[#536579] truncate">
                        {h.previousVideoUrl ? `From: ${h.previousVideoUrl}` : 'Initial entry'}
                      </p>
                      <p className="text-slate-400">
                        {h.actorEmail} · {formatDate(h.createdAt?.seconds)}
                      </p>
                    </div>
                    {h.previousVideoUrl && (
                      <button
                        type="button"
                        disabled={!canEdit || saving}
                        onClick={() =>
                          void handleRestoreVersion(
                            h.previousVideoUrl || '',
                            h.previousThumbnailUrl || '',
                            (h.previousSourceType as VideoSourceType) || 'url'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E8FCFF] border border-[#12D9FF]/60 font-semibold text-[#020B2D] shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Restore
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {previewModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#020B2D]/90"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl overflow-hidden border border-[#12D9FF]/40 bg-[#020B2D] shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <p className="text-sm font-semibold text-white truncate">{previewModal.title}</p>
              <button
                type="button"
                onClick={() => setPreviewModal(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              {previewModal.sourceType === 'youtube' || extractYouTubeId(previewModal.url) ? (
                <iframe
                  src={
                    getYouTubeEmbedUrl(previewModal.url, {
                      autoplay: false,
                      muted: previewModal.muted,
                      loop: previewModal.loop,
                      controls: previewModal.controls ?? true,
                      start: previewModal.start,
                    }) || undefined
                  }
                  title={previewModal.title}
                  className="w-full h-full"
                  allowFullScreen
                />
              ) : (
                <video
                  src={previewModal.url}
                  poster={previewModal.thumbnailUrl || undefined}
                  controls={previewModal.controls ?? true}
                  muted={previewModal.muted}
                  loop={previewModal.loop}
                  playsInline
                  autoPlay={false}
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
