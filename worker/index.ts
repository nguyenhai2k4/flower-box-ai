import { getAgentByName, routeAgentRequest } from 'agents';
import {
  DEFAULT_WORKERS_AI_CHAT_MODEL,
  DEFAULT_WORKERS_AI_IMAGE_MODEL,
  FALLBACK_WORKERS_AI_CHAT_MODELS,
  FALLBACK_WORKERS_AI_IMAGE_MODELS,
  FloristAgent,
} from './floristAgent';
import { getCatalogCount } from './catalogSearch';
import type { Env } from './env';

export { FloristAgent };

const R2_MEDIA_PREFIXES = [
  '/generated/',
  '/products/',
  '/blogs/',
  '/hero-banners/',
  '/membership/',
  '/services/',
  '/branding/',
  '/video/',
];

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  gif: 'image/gif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  ico: 'image/x-icon',
};

function guessContentType(key: string): string {
  const ext = key.split('.').pop()?.toLowerCase() || '';
  return MIME_BY_EXT[ext] || 'application/octet-stream';
}

function resolveR2Key(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (decoded === '/contract-form-background.mp4') {
    return 'video/contract-form-background.mp4';
  }
  if (R2_MEDIA_PREFIXES.some((prefix) => decoded.startsWith(prefix))) {
    return decoded.slice(1);
  }
  return null;
}

async function serveFromR2(
  request: Request,
  bucket: R2Bucket,
  key: string
): Promise<Response | null> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const rangeHeader = request.headers.get('range');
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    if (match) {
      const headObj = await bucket.head(key);
      if (!headObj) return null;
      const total = headObj.size;
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
        return new Response(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${total}` },
        });
      }
      const length = end - start + 1;
      const obj = await bucket.get(key, { range: { offset: start, length } });
      if (!obj) return null;

      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      if (!headers.has('Content-Type')) headers.set('Content-Type', guessContentType(key));
      headers.set('Accept-Ranges', 'bytes');
      headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
      headers.set('Content-Length', String(length));
      headers.set('Cache-Control', 'public, max-age=86400');

      return new Response(request.method === 'HEAD' ? null : obj.body, {
        status: 206,
        headers,
      });
    }
  }

  const obj = await bucket.get(key);
  if (!obj) return null;

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', guessContentType(key));
  }
  headers.set('ETag', obj.httpEtag);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', key.startsWith('generated/') ? 'public, max-age=604800, immutable' : 'public, max-age=86400');

  return new Response(request.method === 'HEAD' ? null : obj.body, {
    status: 200,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. Live Cloudflare health & model diagnostics endpoint
    if (url.pathname === '/api/health') {
      return Response.json({
        ok: true,
        runtime: 'cloudflare-workers',
        sdk: 'cloudflare-agents-sdk',
        catalogProducts: getCatalogCount(),
        r2Bound: Boolean(env.MEDIA_BUCKET),
        models: {
          chatPrimary: env.FLORIST_CHAT_MODEL || DEFAULT_WORKERS_AI_CHAT_MODEL,
          chatFallbacks: FALLBACK_WORKERS_AI_CHAT_MODELS,
          imagePrimary: env.FLORIST_IMAGE_MODEL || DEFAULT_WORKERS_AI_IMAGE_MODEL,
          imageFallbacks: FALLBACK_WORKERS_AI_IMAGE_MODELS,
        },
      });
    }

    // 2. Fallback bespoke image endpoint (when R2 is not bound yet)
    const bespokeMatch = url.pathname.match(/^\/api\/bespoke-image\/([^/]+)\/([a-zA-Z0-9._-]+)$/);
    if (bespokeMatch) {
      const sessionId = decodeURIComponent(bespokeMatch[1]);
      const imageId = bespokeMatch[2];
      const stub = await getAgentByName(env.FloristAgent, sessionId);
      const internalUrl = new URL(request.url);
      internalUrl.pathname = `/bespoke-image/${imageId}`;
      return stub.fetch(new Request(internalUrl.toString(), request));
    }

    // 3. Cloudflare Agents SDK WebSocket + HTTP routing (/agents/florist-agent/:sessionId)
    if (url.pathname.startsWith('/agents/')) {
      const agentResponse = await routeAgentRequest(request, env);
      if (agentResponse) return agentResponse;
    }

    // 4. Object Storage media serving via Cloudflare R2
    const r2Key = resolveR2Key(url.pathname);
    if (r2Key && env.MEDIA_BUCKET) {
      const r2Response = await serveFromR2(request, env.MEDIA_BUCKET, r2Key);
      if (r2Response) return r2Response;
    }

    // 5. Static SPA assets (Workers Static Assets)
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
