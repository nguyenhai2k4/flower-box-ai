/**
 * Uploads all Flower Box media assets from `backup/` to Cloudflare R2 bucket `flower-box-media`.
 *
 * Usage:
 *   node scripts/upload_to_r2.mjs --local                # Seed local Miniflare R2 for dev
 *   node scripts/upload_to_r2.mjs --remote               # Upload to live Cloudflare R2 bucket
 *   node scripts/upload_to_r2.mjs --remote --bucket=flower-box-media --concurrency=8
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const ROUTE_MAPPINGS = [
  { prefix: 'products', dir: 'backup/products' },
  { prefix: 'blogs', dir: 'backup/blogs' },
  { prefix: 'hero-banners', dir: 'backup/landing-page/hero-banners' },
  { prefix: 'membership', dir: 'backup/landing-page/membership' },
  { prefix: 'services', dir: 'backup/landing-page/services' },
  { prefix: 'branding', dir: 'backup/branding/logos' },
  { prefix: 'video', dir: 'backup/landing-page/video' },
];

const MEDIA_EXTS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.avif', '.svg', '.gif', '.mp4', '.webm', '.ico',
]);

const MIME_BY_EXT = {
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

function parseArgs(argv) {
  const opts = { bucket: 'flower-box-media', remote: true, concurrency: 6, limit: Infinity };
  for (const arg of argv) {
    if (arg === '--local') opts.remote = false;
    else if (arg === '--remote') opts.remote = true;
    else if (arg.startsWith('--bucket=')) opts.bucket = arg.slice('--bucket='.length);
    else if (arg.startsWith('--concurrency=')) opts.concurrency = Math.max(1, Number(arg.slice('--concurrency='.length)) || 6);
    else if (arg.startsWith('--limit=')) opts.limit = Number(arg.slice('--limit='.length)) || Infinity;
  }
  return opts;
}

function collectFiles() {
  const files = [];
  function walk(absDir, relBase, keyPrefix) {
    if (!fs.existsSync(absDir)) return;
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      const fullPath = path.join(absDir, entry.name);
      const nextRel = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(fullPath, nextRel, keyPrefix);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (MEDIA_EXTS.has(ext)) {
          files.push({
            filePath: fullPath,
            key: `${keyPrefix}/${nextRel}`,
            contentType: MIME_BY_EXT[ext] || 'application/octet-stream',
          });
        }
      }
    }
  }
  for (const m of ROUTE_MAPPINGS) {
    walk(path.resolve(ROOT, m.dir), '', m.prefix);
  }
  return files;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const files = collectFiles().slice(0, opts.limit);
  const modeFlag = opts.remote ? '--remote' : '--local';
  const wranglerJs = path.resolve(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js');

  console.log(
    `Uploading ${files.length} media files to R2 bucket "${opts.bucket}" (${modeFlag}, concurrency=${opts.concurrency})...`
  );

  let idx = 0;
  let uploaded = 0;
  let failed = 0;

  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= files.length) break;
      const item = files[i];
      let success = false;
      let lastErr;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          await execFileAsync(
            process.execPath,
            [
              wranglerJs,
              'r2',
              'object',
              'put',
              `${opts.bucket}/${item.key}`,
              '--file',
              item.filePath,
              '--content-type',
              item.contentType,
              modeFlag,
            ],
            { cwd: ROOT }
          );
          success = true;
          break;
        } catch (err) {
          lastErr = err;
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        }
      }
      if (success) {
        uploaded++;
        if (uploaded % 50 === 0 || uploaded === files.length) {
          console.log(`  [${uploaded}/${files.length}] Uploaded ${item.key}`);
        }
      } else {
        failed++;
        console.error(`  [error] ${item.key}:`, lastErr?.stderr || lastErr?.message || lastErr);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(opts.concurrency, files.length) }, () => worker()));
  console.log(`Finished R2 upload: uploaded=${uploaded}, failed=${failed}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
