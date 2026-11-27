import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const MEDIA_ROUTE_MAP: ReadonlyArray<{ prefix: string; targetDir: string }> = [
  { prefix: '/products/', targetDir: 'backup/products' },
  { prefix: '/blogs/', targetDir: 'backup/blogs' },
  { prefix: '/hero-banners/', targetDir: 'backup/landing-page/hero-banners' },
  { prefix: '/membership/', targetDir: 'backup/landing-page/membership' },
  { prefix: '/services/', targetDir: 'backup/landing-page/services' },
  { prefix: '/branding/', targetDir: 'backup/branding/logos' },
  { prefix: '/video/', targetDir: 'backup/landing-page/video' },
];

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ico': 'image/x-icon',
};

/**
 * Local dev media fallback: serves static media straight from `backup/` during `vite dev`
 * so developers don't have to upload 750MB to local Miniflare R2 before previewing.
 * `/generated/*`, `/agents/*`, and `/api/*` are always handled by the Cloudflare Worker + R2.
 */
function createLocalBackupMediaMiddleware(rootDir: string) {
  const contractVideoPath = path.resolve(
    rootDir,
    'backup/landing-page/video/contract-form-background.mp4'
  );
  const resolvedRoutes = MEDIA_ROUTE_MAP.map((route) => {
    const absDir = path.resolve(rootDir, route.targetDir);
    return {
      prefix: route.prefix,
      absDir,
      absPrefix: absDir.endsWith(path.sep) ? absDir : absDir + path.sep,
    };
  });

  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
      return next();
    }

    const rawUrlPath = req.url.split('?')[0];
    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(rawUrlPath);
    } catch {
      return next();
    }

    let filePath: string | null = null;

    if (decodedPath === '/contract-form-background.mp4') {
      filePath = contractVideoPath;
    } else {
      const matchedRoute = resolvedRoutes.find((r) => decodedPath.startsWith(r.prefix));
      if (matchedRoute) {
        const relativePath = decodedPath.slice(matchedRoute.prefix.length);
        const candidate = path.resolve(matchedRoute.absDir, relativePath);
        if (!candidate.startsWith(matchedRoute.absPrefix)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }
        filePath = candidate;
      }
    }

    if (!filePath) {
      return next();
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        return next();
      }

      const ext = path.extname(filePath!).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const totalSize = stats.size;
      const rangeHeader = req.headers.range;

      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('Accept-Ranges', 'bytes');

      if (rangeHeader && ext === '.mp4') {
        const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
        if (!match) {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${totalSize}`);
          res.end();
          return;
        }

        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), totalSize - 1) : totalSize - 1;

        if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= totalSize) {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${totalSize}`);
          res.end();
          return;
        }

        const chunkSize = end - start + 1;
        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
        res.setHeader('Content-Length', chunkSize);
        res.setHeader('Content-Type', contentType);

        if (req.method === 'HEAD') {
          res.end();
          return;
        }

        const stream = fs.createReadStream(filePath!, { start, end });
        stream.on('error', () => {
          if (!res.headersSent) res.statusCode = 500;
          res.end();
        });
        stream.pipe(res);
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', totalSize);

      if (req.method === 'HEAD') {
        res.end();
        return;
      }

      const stream = fs.createReadStream(filePath!);
      stream.on('error', () => {
        if (!res.headersSent) res.statusCode = 500;
        res.end();
      });
      stream.pipe(res);
    });
  };
}

function flowerBoxLocalMediaPlugin(): Plugin {
  let rootDir = process.cwd();
  return {
    name: 'flower-box-local-media-plugin',
    configResolved(config) {
      rootDir = config.root;
    },
    configureServer(server) {
      server.middlewares.use(createLocalBackupMediaMiddleware(rootDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLocalBackupMediaMiddleware(rootDir));
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [flowerBoxLocalMediaPlugin(), react(), cloudflare()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'lucide-react'],
        },
      },
    },
  },
});
