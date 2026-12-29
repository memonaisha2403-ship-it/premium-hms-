import { PITCH_VIDEO_URL } from '../data/hmsData';

export type VideoSourceType = 'default' | 'uploaded' | 'url' | 'youtube';

export const MAX_VIDEO_SIZE_MB = 500;
export const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;
export const MAX_THUMBNAIL_SIZE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
] as const;

export const ALLOWED_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov'] as const;

export const ALLOWED_THUMBNAIL_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export interface DefaultVideoSection {
  sectionKey: string;
  sectionLabel: string;
  locationLabel: string;
  title: string;
  description: string;
  category: string;
  videoUrl: string;
  durationLabel: string;
  startTimeSeconds: number;
  sortOrder: number;
  isFeatured?: boolean;
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
  controls: boolean;
}

/**
 * Registry of all existing public website video sections connected to the CMS.
 * Preserves the exact current layout, styling, and fallback video when no
 * replacement has been published yet.
 */
export const DEFAULT_VIDEO_SECTIONS: DefaultVideoSection[] = [
  {
    sectionKey: 'pitch-film',
    sectionLabel: 'Featured Walkthrough Film',
    locationLabel: 'Demo Page · Featured Player',
    title: 'Watch the TAQVION HMS overview before exploring live previews.',
    description:
      'A concise Hindi-narrated pitch with on-screen English labels covering hospital challenges, connected modules, and our future AI-assisted vision.',
    category: 'Featured Walkthrough',
    videoUrl: PITCH_VIDEO_URL,
    durationLabel: '1:53',
    startTimeSeconds: 0,
    sortOrder: 0,
    isFeatured: true,
    autoplay: false,
    muted: false,
    loop: false,
    controls: true,
  },
  {
    sectionKey: 'product-intro',
    sectionLabel: 'Product Introduction Video',
    locationLabel: 'Homepage · Video Showcase 01',
    title: 'TAQVION HMS — Official Product Introduction',
    description:
      'Full narrated overview film introducing the connected hospital management software platform.',
    category: 'Product Overview',
    videoUrl: PITCH_VIDEO_URL,
    durationLabel: '1:53 · Official Film',
    startTimeSeconds: 0,
    sortOrder: 1,
    isFeatured: true,
    autoplay: false,
    muted: false,
    loop: false,
    controls: true,
  },
  {
    sectionKey: 'before-after',
    sectionLabel: 'Before / After TAQVION HMS Video',
    locationLabel: 'Homepage · Video Showcase 02',
    title: 'Before HMS vs After TAQVION HMS',
    description:
      'Contrasting fragmented manual registers with structured digital workflows.',
    category: 'Transformation',
    videoUrl: PITCH_VIDEO_URL,
    durationLabel: 'Chapter · 0:10',
    startTimeSeconds: 10,
    sortOrder: 2,
    autoplay: false,
    muted: false,
    loop: false,
    controls: true,
  },
  {
    sectionKey: 'connected-platform',
    sectionLabel: 'HMS Platform Demonstration',
    locationLabel: 'Homepage · Video Showcase 03',
    title: 'One Platform. Connected Departments.',
    description:
      'How reception, doctors, lab, pharmacy, wards, and billing share structured records.',
    category: 'Platform',
    videoUrl: PITCH_VIDEO_URL,
    durationLabel: 'Chapter · 0:28',
    startTimeSeconds: 28,
    sortOrder: 3,
    autoplay: false,
    muted: false,
    loop: false,
    controls: true,
  },
  {
    sectionKey: 'reception-demo',
    sectionLabel: 'Reception & OPD Video',
    locationLabel: 'Homepage · Video Showcase 04',
    title: 'Reception & Patient Registration',
    description:
      'Digital registration, patient identifiers, token queues, and appointment booking.',
    category: 'Reception',
    videoUrl: PITCH_VIDEO_URL,
    durationLabel: 'Chapter · 0:44',
    startTimeSeconds: 44,
    sortOrder: 4,
    autoplay: false,
    muted: false,
    loop: false,
    controls: true,
  },
  {
    sectionKey: 'doctor-demo',
    sectionLabel: 'Doctor EMR Video',
    locationLabel: 'Homepage · Video Showcase 05',
    title: 'Doctor EMR Workspace',
    description:
      'Structured clinical documentation, visit history context, and e-prescriptions.',
    category: 'Doctor',
    videoUrl: PITCH_VIDEO_URL,
    durationLabel: 'Chapter · 0:52',
    startTimeSeconds: 52,
    sortOrder: 5,
    autoplay: false,
    muted: false,
    loop: false,
    controls: true,
  },
  {
    sectionKey: 'lab-pharmacy-demo',
    sectionLabel: 'Laboratory & Pharmacy Video',
    locationLabel: 'Homepage · Video Showcase 06',
    title: 'Laboratory & Pharmacy Workflows',
    description:
      'Barcode sample references, lab reporting, dispensing queues, and batch awareness.',
    category: 'Diagnostics',
    videoUrl: PITCH_VIDEO_URL,
    durationLabel: 'Chapter · 1:00',
    startTimeSeconds: 60,
    sortOrder: 6,
    autoplay: false,
    muted: false,
    loop: false,
    controls: true,
  },
  {
    sectionKey: 'billing-demo',
    sectionLabel: 'Billing & Operations Video',
    locationLabel: 'Homepage · Video Showcase 07',
    title: 'Hospital Billing & Operations',
    description:
      'Unified OPD/IPD, pharmacy, and laboratory billing visibility for management.',
    category: 'Billing',
    videoUrl: PITCH_VIDEO_URL,
    durationLabel: 'Chapter · 1:19',
    startTimeSeconds: 79,
    sortOrder: 7,
    autoplay: false,
    muted: false,
    loop: false,
    controls: true,
  },
];

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function sanitizeStorageFileName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 80) || 'video.mp4'
  );
}

export function getMimeTypeForVideo(file: File): string {
  if (ALLOWED_VIDEO_MIME_TYPES.includes(file.type as (typeof ALLOWED_VIDEO_MIME_TYPES)[number])) {
    return file.type;
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.webm')) return 'video/webm';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
}

export function validateVideoFile(
  file: File,
  maxBytes: number = MAX_VIDEO_SIZE_BYTES
): string | null {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_VIDEO_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasAllowedMime =
    !file.type ||
    ALLOWED_VIDEO_MIME_TYPES.includes(file.type as (typeof ALLOWED_VIDEO_MIME_TYPES)[number]);

  if (!hasAllowedExt || !hasAllowedMime) {
    return 'Unsupported file format. Please upload an MP4, WebM, or MOV video file.';
  }
  if (file.size <= 0) {
    return 'The selected file appears to be empty.';
  }
  if (file.size > maxBytes) {
    return `File is too large (${formatBytes(file.size)}). Maximum allowed size is ${formatBytes(maxBytes)}.`;
  }
  return null;
}

export function validateThumbnailFile(file: File): string | null {
  if (!ALLOWED_THUMBNAIL_MIME_TYPES.includes(file.type as (typeof ALLOWED_THUMBNAIL_MIME_TYPES)[number])) {
    return 'Unsupported thumbnail format. Please select a JPEG, PNG, or WebP image.';
  }
  if (file.size <= 0) {
    return 'The selected thumbnail file appears to be empty.';
  }
  if (file.size > MAX_THUMBNAIL_SIZE_BYTES) {
    return `Thumbnail is too large (${formatBytes(file.size)}). Maximum allowed size is 5 MB.`;
  }
  return null;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a strict 11-character YouTube video ID and returns a safe
 * youtube-nocookie.com embed URL, preventing untrusted iframe origins.
 */
export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let candidate = '';
    if (host === 'youtu.be') {
      candidate = parsed.pathname.slice(1).split('/')[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      }
    }
    return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function getYouTubeEmbedUrl(
  rawUrl: string,
  options?: { autoplay?: boolean; muted?: boolean; loop?: boolean; controls?: boolean; start?: number }
): string | null {
  const id = extractYouTubeId(rawUrl);
  if (!id) return null;
  const params = new URLSearchParams({ rel: '0', modestbranding: '1' });
  if (options?.autoplay) params.set('autoplay', '1');
  if (options?.muted || options?.autoplay) params.set('mute', '1');
  if (options?.loop) {
    params.set('loop', '1');
    params.set('playlist', id);
  }
  if (options?.controls === false) params.set('controls', '0');
  if (options?.start && options.start > 0) params.set('start', String(Math.floor(options.start)));
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function getYouTubeThumbnailUrl(rawUrl: string): string | null {
  const id = extractYouTubeId(rawUrl);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function isValidVideoUrl(url: string, sourceType?: VideoSourceType): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 1000) return false;
  if (sourceType === 'youtube') {
    return extractYouTubeId(trimmed) !== null;
  }
  return /^(https:\/\/.*|\/assets\/.*|\/src\/assets\/.*)$/.test(trimmed);
}

/**
 * Returns a cache-safe playback URL. Firebase Storage tokenized URLs already
 * carry a unique object path per upload and must keep their exact token query.
 */
export function resolvePlaybackUrl(url: string, version?: number): string {
  const trimmed = url.trim();
  if (!trimmed) return PITCH_VIDEO_URL;
  if (
    !version ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.includes('firebasestorage.googleapis.com') ||
    trimmed.includes('firebasestorage.app') ||
    extractYouTubeId(trimmed) !== null
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    parsed.searchParams.set('v', String(version));
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

export type StorageBucketStatus = 'idle' | 'checking' | 'ready' | 'not-found' | 'unknown';

/**
 * Probes the configured Firebase Storage bucket endpoint.
 * HTTP 404 means Storage has not been activated yet in Firebase Console.
 * HTTP 200/401/403 means the bucket exists and is reachable.
 */
export async function probeStorageBucket(bucket?: string): Promise<'ready' | 'not-found' | 'unknown'> {
  const cleanBucket = (bucket || '').trim();
  if (!cleanBucket) return 'not-found';
  try {
    const res = await fetch(
      `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(cleanBucket)}/o?maxResults=1`,
      { method: 'GET' }
    );
    if (res.status === 404) return 'not-found';
    if (res.status === 200 || res.status === 401 || res.status === 403) return 'ready';
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

function getStorageErrorDetails(err: unknown): { code: string; message: string; serverResponse: string } {
  if (typeof err !== 'object' || err === null) {
    return { code: '', message: String(err || ''), serverResponse: '' };
  }
  const obj = err as {
    code?: unknown;
    message?: unknown;
    customData?: { serverResponse?: unknown };
  };
  return {
    code: typeof obj.code === 'string' ? obj.code : '',
    message: typeof obj.message === 'string' ? obj.message : '',
    serverResponse:
      typeof obj.customData?.serverResponse === 'string' ? obj.customData.serverResponse : '',
  };
}

export function isBucketMissingError(err: unknown): boolean {
  const { code, message, serverResponse } = getStorageErrorDetails(err);
  if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
    return true;
  }
  const combined = `${message} ${serverResponse}`.toLowerCase();
  return (
    combined.includes('"code": 404') ||
    combined.includes('"code":404') ||
    combined.includes('not found') ||
    combined.includes('does not exist') ||
    combined.includes('bucket')
  );
}

export function formatStorageError(
  err: unknown,
  options?: { projectId?: string; storageBucket?: string }
): string {
  const { code, message, serverResponse } = getStorageErrorDetails(err);
  const projectLabel = options?.projectId || 'steam-potential-8cbh2';
  const bucketLabel = options?.storageBucket || `${projectLabel}.firebasestorage.app`;

  if (code === 'storage/canceled') {
    return 'Upload cancelled. Your existing published video remains active.';
  }
  if (code === 'storage/unauthorized') {
    return `Storage permission denied. Confirm you are signed in with a verified admin account and publish storage.rules in Firebase Console -> Storage -> Rules (${projectLabel}).`;
  }
  if (isBucketMissingError(err)) {
    return `Firebase Storage bucket (${bucketLabel}) is not activated yet (404 Not Found). Open Firebase Console -> Storage -> click "Get Started" for ${projectLabel} and publish storage.rules — or use the YouTube Link / Direct HTTPS Video URL tab right now (works without Storage). Your previous live video remains active.`;
  }
  if (code === 'storage/retry-limit-exceeded') {
    return 'Upload interrupted due to network instability. Please try again on a stable connection — your existing live video remains active.';
  }
  if (code === 'storage/quota-exceeded') {
    return 'Storage quota exceeded. Consider compressing the video or using a YouTube/external HTTPS link.';
  }
  if (code === 'storage/invalid-checksum') {
    return 'Upload corrupted in transit. Please retry the upload.';
  }
  if (code === 'storage/unknown') {
    const combined = `${message} ${serverResponse}`.toLowerCase();
    if (combined.includes('403') || combined.includes('permission') || combined.includes('forbidden')) {
      return `Upload blocked by Firebase Storage permissions (403). Publish storage.rules in Firebase Console -> Storage -> Rules for ${projectLabel}, or use the YouTube Link / Direct HTTPS Video URL tab. Your previous live video remains active.`;
    }
    return `Direct file upload failed (storage/unknown) on ${bucketLabel}. This usually happens when Firebase Storage is not enabled yet in Firebase Console, storage.rules are unpublished, or CORS blocks browser uploads from this domain. Enable Storage in Firebase Console -> Storage -> Get Started, or switch to the YouTube Link / Direct HTTPS Video URL tab to update the video immediately. Your previous live video remains active.`;
  }
  const detail = code ? ` (${code})` : '';
  return `Video upload failed${detail}. Your previous live video remains active.`;
}

/**
 * Attempts to grab a frame from a local video File at ~1 second using an
 * offscreen HTML5 video element and canvas, returning a JPEG Blob.
 */
export function captureVideoThumbnailBlob(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    const cleanup = () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    const failTimer = window.setTimeout(() => {
      cleanup();
      reject(new Error('Thumbnail generation timed out.'));
    }, 10000);

    video.onloadedmetadata = () => {
      const target = Math.min(1, Math.max(0.1, (video.duration || 2) * 0.15));
      try {
        video.currentTime = target;
      } catch {
        clearTimeout(failTimer);
        cleanup();
        reject(new Error('Browser could not decode a frame from this video format.'));
      }
    };

    video.onseeked = () => {
      try {
        const width = Math.min(1280, video.videoWidth || 1280);
        const height = Math.round(
          ((video.videoHeight || 720) / (video.videoWidth || 1280)) * width
        );
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        ctx.drawImage(video, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            clearTimeout(failTimer);
            cleanup();
            if (blob) resolve(blob);
            else reject(new Error('Failed to encode thumbnail image.'));
          },
          'image/jpeg',
          0.86
        );
      } catch (err) {
        clearTimeout(failTimer);
        cleanup();
        reject(err instanceof Error ? err : new Error('Thumbnail capture failed.'));
      }
    };

    video.onerror = () => {
      clearTimeout(failTimer);
      cleanup();
      reject(new Error('This video format cannot be previewed or captured in your browser (try MP4/WebM).'));
    };
  });
}
