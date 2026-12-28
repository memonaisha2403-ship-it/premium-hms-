export const LIMITS = {
  TITLE_MIN: 1,
  TITLE_MAX: 200,
  SUBTITLE_MAX: 600,
  BODY_MAX: 4000,
  CTA_MAX: 80,
  URL_MAX: 500,
  EMAIL_MAX: 160,
  PHONE_MIN: 6,
  PHONE_MAX: 32,
  CITY_MAX: 100,
  HOSPITAL_NAME_MAX: 160,
  PERSON_NAME_MAX: 120,
  DESIGNATION_MAX: 120,
  MESSAGE_MAX: 2000,
  MODULES_LIST_MAX: 30,
  SLUG_MAX: 140,
  EXCERPT_MAX: 500,
  CONTENT_MAX: 12000,
  FAQ_QUESTION_MAX: 300,
  FAQ_ANSWER_MAX: 2000,
  SUMMARY_MAX: 500,
} as const;

export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const SLUG_REGEX = /^[a-z0-9-]+$/;
export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const SAFE_MEDIA_URL_REGEX = /^(https:\/\/.*|\/src\/assets\/.*|\/assets\/.*)$/;

export function makeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, LIMITS.SLUG_MAX);
}

export function isValidHttpsOrAssetUrl(url: string): boolean {
  if (!url.trim()) return true;
  return url.length <= LIMITS.URL_MAX && SAFE_MEDIA_URL_REGEX.test(url.trim());
}

export function truncate(str: string, max: number): string {
  return str.trim().slice(0, max);
}
