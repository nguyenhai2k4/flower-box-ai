import type { SyntheticEvent } from 'react';

export function getFallbackSvgDataUri(labelText = 'Flower Box'): string {
  const safeLabel = labelText.replace(/[<>&'"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFD6E0"/>
        <stop offset="50%" stop-color="#F7F5EE"/>
        <stop offset="100%" stop-color="#E2D1F9"/>
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill="url(#g)"/>
    <circle cx="300" cy="270" r="95" fill="rgba(255,255,255,0.65)"/>
    <text x="300" y="290" font-size="76" text-anchor="middle">🌸</text>
    <text x="300" y="410" font-family="Georgia, serif" font-size="24" fill="#2D2A32" text-anchor="middle">${safeLabel}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

export function handleImageFallback(
  e: SyntheticEvent<HTMLImageElement>,
  labelText?: string
): void {
  const imgEl = e.currentTarget;
  imgEl.onerror = null;
  imgEl.src = getFallbackSvgDataUri(labelText || imgEl.alt || 'Flower Box');
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} ₫`;
}
