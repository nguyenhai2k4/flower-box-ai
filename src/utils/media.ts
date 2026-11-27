/**
 * Central media URL resolver.
 *
 * - Local development: leave `VITE_MEDIA_BASE_URL` unset (or empty) so Vite's
 *   `flowerBoxMediaPlugin` serves assets directly from `backup/` as the single
 *   source of truth.
 * - Cloudflare R2 production: set `VITE_MEDIA_BASE_URL` to your R2 public
 *   bucket URL (e.g. `https://pub-<id>.r2.dev` or a custom domain).
 */
const MEDIA_BASE_URL = (import.meta.env.VITE_MEDIA_BASE_URL ?? '').trim().replace(/\/+$/, '');

export function mediaUrl(assetPath: string): string {
  if (!assetPath) return assetPath;
  const trimmed = assetPath.trim();
  if (
    !trimmed ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return MEDIA_BASE_URL ? `${MEDIA_BASE_URL}${normalized}` : normalized;
}

/**
 * Rewrites root-relative media attributes (`src` and `data-lightbox-src`)
 * inside sanitized blog HTML blocks when `VITE_MEDIA_BASE_URL` is configured.
 */
export function rewriteHtmlMediaUrls(html: string): string {
  if (!html || !MEDIA_BASE_URL) return html;
  return html.replace(
    /((?:src|data-lightbox-src)=")(\/(?:products|blogs|hero-banners|membership|branding|services|video)\/[^"]+)(")/g,
    (_match, prefix: string, urlPath: string, suffix: string) =>
      `${prefix}${MEDIA_BASE_URL}${urlPath}${suffix}`
  );
}
