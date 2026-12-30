import { MEDIA_ASSETS } from '../data/hmsData';

export type VideoSourceType = 'url' | 'youtube';
export type VideoEmbedProvider =
  | 'youtube'
  | 'youtube-shorts'
  | 'vimeo'
  | 'loom'
  | 'dailymotion'
  | 'google-drive'
  | 'direct'
  | 'none';

export type ShowcaseSlotKey = 'before-taqvion' | 'after-taqvion-hms';

export const DEFAULT_BEFORE_VIDEO_URL =
  '/assets/aistudio/taqvion_part1_before_english_99d8f88d.mp4';
export const DEFAULT_AFTER_VIDEO_URL =
  '/assets/aistudio/taqvion_hms_promo_english_4be13e86.mp4';

export interface ShowcaseSlotDefinition {
  sectionKey: ShowcaseSlotKey;
  stageLabel: 'BEFORE' | 'AFTER';
  heading: string;
  subtitle: string;
  description: string;
  category: string;
  accentTheme: 'before' | 'after';
  backdropImage: string;
  defaultVideoUrl: string;
  startTimeSeconds: number;
  endTimeSeconds?: number;
  clipLabel: string;
  sortOrder: number;
}

/**
 * The two Transformation Showcase video slots.
 * Each defaults to its dedicated uploaded English video:
 * - BEFORE: Part 1 (daily hospital challenges before digital coordination)
 * - AFTER: TAQVION HMS promo (connected digital hospital ecosystem)
 * Admins can replace either slot with any YouTube, Shorts, or MP4 URL anytime.
 */
export const SHOWCASE_SLOTS: ShowcaseSlotDefinition[] = [
  {
    sectionKey: 'before-taqvion',
    stageLabel: 'BEFORE',
    heading: 'BEFORE TAQVION',
    subtitle: 'TAQVION – Original State',
    description:
      'Daily hospital challenges before digital coordination — rush-hour registration, searching paper records, long waiting times, complex billing, and disconnected departments.',
    category: 'Before Transformation',
    accentTheme: 'before',
    backdropImage: MEDIA_ASSETS.animeBeforeBackdrop,
    defaultVideoUrl: DEFAULT_BEFORE_VIDEO_URL,
    startTimeSeconds: 0,
    clipLabel: 'Part 1 · 0:45',
    sortOrder: 0,
  },
  {
    sectionKey: 'after-taqvion-hms',
    stageLabel: 'AFTER',
    heading: 'AFTER TAQVION HMS – SIVER HOSPITAL',
    subtitle: 'Connected Digital Hospital Ecosystem',
    description:
      'One hospital, one connected system — uniting patient registration, appointments, consultations, prescriptions, billing, laboratory, and administration inside TAQVION HMS.',
    category: 'After Transformation',
    accentTheme: 'after',
    backdropImage: MEDIA_ASSETS.animeAfterBackdrop,
    defaultVideoUrl: DEFAULT_AFTER_VIDEO_URL,
    startTimeSeconds: 0,
    clipLabel: 'Part 2 · 1:18',
    sortOrder: 1,
  },
];

export interface ParsedVideoSource {
  provider: VideoEmbedProvider;
  label: string;
  playbackKind: 'empty' | 'iframe' | 'video';
  src: string;
  originalUrl: string;
  autoThumbnailUrl?: string;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const VIMEO_ID_REGEX = /^\d{6,14}$/;
const LOOM_ID_REGEX = /^[a-zA-Z0-9]{16,40}$/;
const DAILYMOTION_ID_REGEX = /^[a-zA-Z0-9]{5,12}$/;
const GDRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{20,60}$/;

export function isValidHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.length > 1000) return false;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidThumbnailUrl(rawUrl: string): boolean {
  return isValidHttpsUrl(rawUrl);
}

export function extractYouTubeInfo(rawUrl: string): { id: string; isShorts: boolean } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let candidate = '';
    let isShorts = false;

    if (host === 'youtu.be') {
      candidate = parsed.pathname.slice(1).split('/')[0] || '';
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        candidate = parsed.pathname.split('/')[2] || '';
        isShorts = true;
      } else if (parsed.pathname.startsWith('/embed/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/live/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      }
    }

    return YOUTUBE_ID_REGEX.test(candidate) ? { id: candidate, isShorts } : null;
  } catch {
    return null;
  }
}

export function extractYouTubeId(rawUrl: string): string | null {
  return extractYouTubeInfo(rawUrl)?.id ?? null;
}

export function getYouTubeThumbnailUrl(rawUrl: string): string | null {
  const id = extractYouTubeId(rawUrl);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

function extractVimeoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'vimeo.com') {
      const segments = parsed.pathname.split('/').filter(Boolean);
      const id = segments[segments.length - 1] || '';
      return VIMEO_ID_REGEX.test(id) ? id : null;
    }
    if (host === 'player.vimeo.com' && parsed.pathname.startsWith('/video/')) {
      const id = parsed.pathname.split('/')[2] || '';
      return VIMEO_ID_REGEX.test(id) ? id : null;
    }
    return null;
  } catch {
    return null;
  }
}

function extractLoomId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'loom.com') return null;
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts[0] === 'share' || parts[0] === 'embed') {
      const id = parts[1] || '';
      return LOOM_ID_REGEX.test(id) ? id : null;
    }
    return null;
  } catch {
    return null;
  }
}

function extractDailymotionId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'dai.ly') {
      const id = parsed.pathname.slice(1).split('/')[0] || '';
      return DAILYMOTION_ID_REGEX.test(id) ? id : null;
    }
    if (host === 'dailymotion.com' || host === 'geo.dailymotion.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const idx = parts.findIndex((p) => p === 'video');
      if (idx >= 0 && parts[idx + 1]) {
        const id = parts[idx + 1].split('_')[0] || '';
        return DAILYMOTION_ID_REGEX.test(id) ? id : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

function extractGoogleDriveId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'drive.google.com') return null;
    const fileMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    const id = fileMatch?.[1] || parsed.searchParams.get('id') || '';
    return GDRIVE_ID_REGEX.test(id) ? id : null;
  } catch {
    return null;
  }
}

/**
 * Parses an externally hosted video URL into a safe, lazy-loadable embed or
 * direct HTML5 video configuration. Never allows non-HTTPS or untrusted iframe origins.
 */
export function parseVideoSource(
  rawUrl: string,
  options?: { autoplay?: boolean; muted?: boolean; loop?: boolean }
): ParsedVideoSource {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed || !isValidHttpsUrl(trimmed)) {
    return {
      provider: 'none',
      label: 'No Video Link',
      playbackKind: 'empty',
      src: '',
      originalUrl: trimmed,
    };
  }

  const yt = extractYouTubeInfo(trimmed);
  if (yt) {
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      playsinline: '1',
    });
    if (options?.autoplay) {
      params.set('autoplay', '1');
      params.set('mute', '1');
    } else if (options?.muted) {
      params.set('mute', '1');
    }
    if (options?.loop) {
      params.set('loop', '1');
      params.set('playlist', yt.id);
    }
    return {
      provider: yt.isShorts ? 'youtube-shorts' : 'youtube',
      label: yt.isShorts ? 'YouTube Shorts' : 'YouTube Video',
      playbackKind: 'iframe',
      src: `https://www.youtube-nocookie.com/embed/${yt.id}?${params.toString()}`,
      originalUrl: trimmed,
      autoThumbnailUrl: `https://i.ytimg.com/vi/${yt.id}/hqdefault.jpg`,
    };
  }

  const vimeoId = extractVimeoId(trimmed);
  if (vimeoId) {
    const params = new URLSearchParams({ dnt: '1', title: '0', byline: '0' });
    if (options?.autoplay) {
      params.set('autoplay', '1');
      params.set('muted', '1');
    }
    if (options?.loop) params.set('loop', '1');
    return {
      provider: 'vimeo',
      label: 'Vimeo Video',
      playbackKind: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoId}?${params.toString()}`,
      originalUrl: trimmed,
    };
  }

  const loomId = extractLoomId(trimmed);
  if (loomId) {
    return {
      provider: 'loom',
      label: 'Loom Video',
      playbackKind: 'iframe',
      src: `https://www.loom.com/embed/${loomId}`,
      originalUrl: trimmed,
    };
  }

  const dailymotionId = extractDailymotionId(trimmed);
  if (dailymotionId) {
    const params = new URLSearchParams();
    if (options?.autoplay) {
      params.set('autoplay', '1');
      params.set('mute', '1');
    }
    const qs = params.toString();
    return {
      provider: 'dailymotion',
      label: 'Dailymotion Video',
      playbackKind: 'iframe',
      src: `https://www.dailymotion.com/embed/video/${dailymotionId}${qs ? `?${qs}` : ''}`,
      originalUrl: trimmed,
    };
  }

  const gdriveId = extractGoogleDriveId(trimmed);
  if (gdriveId) {
    return {
      provider: 'google-drive',
      label: 'Google Drive Video',
      playbackKind: 'iframe',
      src: `https://drive.google.com/file/d/${gdriveId}/preview`,
      originalUrl: trimmed,
    };
  }

  const lower = trimmed.toLowerCase().split('?')[0];
  const isDirectExt = /\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(lower);
  return {
    provider: 'direct',
    label: isDirectExt ? `Direct ${lower.split('.').pop()?.toUpperCase()} Video` : 'Direct HTTPS Video',
    playbackKind: 'video',
    src: trimmed,
    originalUrl: trimmed,
  };
}

export function getFirestoreSourceType(rawUrl: string): VideoSourceType {
  return extractYouTubeInfo(rawUrl) ? 'youtube' : 'url';
}
