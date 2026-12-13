import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const APK_CHUNK_SIZE = 4 * 1024 * 1024; // 4 MiB chunks (safely below Cloud Run's 32 MiB response cap)

interface ChunkedApkMeta {
  apkFile: string | null;
  chunksDir: string;
  filename: string;
  size: number;
  chunkSize: number;
  totalChunks: number;
  sha256: string;
}

function attachDownloadsMiddleware(middlewares: {
  use: (
    handler: (
      req: { url?: string; method?: string; headers: Record<string, string | string[] | undefined> },
      res: NodeJS.WritableStream & {
        statusCode: number;
        setHeader: (k: string, v: string) => void;
        end: (data?: string | Buffer) => void;
        on: (ev: string, fn: () => void) => void;
        destroyed?: boolean;
      },
      next: () => void
    ) => void
  ) => void;
}) {
  const apkCandidates = [
    path.resolve(__dirname, 'godot_project/builds/android/UNSTABLE_debug.apk'),
    path.resolve(__dirname, 'UNSTABLE_Android.apk'),
    path.resolve(__dirname, 'UNSTABLE_debug.apk'),
    path.resolve(__dirname, 'UNSTABLE_Android_Deliverable/UNSTABLE_debug.apk'),
  ];
  const publicDownloads = path.resolve(__dirname, 'public/downloads');
  const publicManifest = path.resolve(publicDownloads, 'apk-manifest.json');
  const publicChunksDir = path.resolve(publicDownloads, 'apk-chunk');
  const zipFile = path.resolve(__dirname, 'UNSTABLE_Godot_Project_FIXED.zip');
  let cachedApkPath: string | null = null;
  let cachedSha256: string | null = null;
  let cachedMtimeMs = -1;

  const resolveApkFile = (): string | null => {
    for (const candidate of apkCandidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
    return null;
  };

  const getApkMeta = (): ChunkedApkMeta | null => {
    const apkFile = resolveApkFile();
    if (apkFile) {
      const stat = fs.statSync(apkFile);
      if (!cachedSha256 || cachedApkPath !== apkFile || cachedMtimeMs !== stat.mtimeMs) {
        const hash = crypto.createHash('sha256');
        hash.update(fs.readFileSync(apkFile));
        cachedSha256 = hash.digest('hex');
        cachedApkPath = apkFile;
        cachedMtimeMs = stat.mtimeMs;
      }
      return {
        apkFile,
        chunksDir: publicChunksDir,
        filename: 'UNSTABLE_Android.apk',
        size: stat.size,
        chunkSize: APK_CHUNK_SIZE,
        totalChunks: Math.ceil(stat.size / APK_CHUNK_SIZE),
        sha256: cachedSha256,
      };
    }

    if (fs.existsSync(publicManifest) && fs.existsSync(publicChunksDir)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(publicManifest, 'utf8')) as Partial<ChunkedApkMeta>;
        if (
          typeof parsed.size === 'number' &&
          typeof parsed.chunkSize === 'number' &&
          typeof parsed.totalChunks === 'number' &&
          typeof parsed.sha256 === 'string' &&
          fs.existsSync(path.resolve(publicChunksDir, '0'))
        ) {
          return {
            apkFile: null,
            chunksDir: publicChunksDir,
            filename: parsed.filename || 'UNSTABLE_Android.apk',
            size: parsed.size,
            chunkSize: parsed.chunkSize,
            totalChunks: parsed.totalChunks,
            sha256: parsed.sha256,
          };
        }
      } catch {
        return null;
      }
    }
    return null;
  };

  const streamChunkRange = (
    meta: ChunkedApkMeta,
    startByte: number,
    endByte: number,
    res: NodeJS.WritableStream & {
      end: (data?: string | Buffer) => void;
      on: (ev: string, fn: () => void) => void;
      destroyed?: boolean;
    }
  ) => {
    if (meta.apkFile) {
      fs.createReadStream(meta.apkFile, { start: startByte, end: endByte }).pipe(res);
      return;
    }
    const firstChunk = Math.floor(startByte / meta.chunkSize);
    const lastChunk = Math.floor(endByte / meta.chunkSize);
    let closed = false;
    res.on('close', () => {
      closed = true;
    });
    const pump = (idx: number) => {
      if (closed || res.destroyed) return;
      if (idx > lastChunk) {
        res.end();
        return;
      }
      const chunkPath = path.resolve(meta.chunksDir, String(idx));
      if (!fs.existsSync(chunkPath)) {
        res.end();
        return;
      }
      const chunkBase = idx * meta.chunkSize;
      const chunkLen = fs.statSync(chunkPath).size;
      const localStart = Math.max(0, startByte - chunkBase);
      const localEnd = Math.min(chunkLen - 1, endByte - chunkBase);
      if (localEnd < localStart) {
        pump(idx + 1);
        return;
      }
      const rs = fs.createReadStream(chunkPath, { start: localStart, end: localEnd });
      rs.on('error', () => res.end());
      rs.on('end', () => pump(idx + 1));
      rs.pipe(res, { end: false });
    };
    pump(firstChunk);
  };

  middlewares.use((req, res, next) => {
    const urlPath = (req.url || '').split('?')[0];

    if (urlPath === '/downloads/apk-manifest.json') {
      const meta = getApkMeta();
      if (!meta) return next();
      const body = JSON.stringify({
        filename: meta.filename,
        size: meta.size,
        chunkSize: meta.chunkSize,
        totalChunks: meta.totalChunks,
        sha256: meta.sha256,
      });
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Length', String(Buffer.byteLength(body)));
      res.setHeader('Cache-Control', 'no-store');
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      res.end(body);
      return;
    }

    const chunkMatch = urlPath.match(/^\/downloads\/apk-chunk\/(\d+)$/);
    if (chunkMatch) {
      const meta = getApkMeta();
      if (!meta) return next();
      const index = Number.parseInt(chunkMatch[1], 10);
      if (!Number.isFinite(index) || index < 0 || index >= meta.totalChunks) {
        res.statusCode = 404;
        res.end('Chunk out of range');
        return;
      }
      if (meta.apkFile) {
        const start = index * meta.chunkSize;
        const end = Math.min(start + meta.chunkSize - 1, meta.size - 1);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', String(end - start + 1));
        res.setHeader('Cache-Control', 'no-store');
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        fs.createReadStream(meta.apkFile, { start, end }).pipe(res);
        return;
      }
      const chunkPath = path.resolve(meta.chunksDir, String(index));
      if (!fs.existsSync(chunkPath)) return next();
      const chunkStat = fs.statSync(chunkPath);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Length', String(chunkStat.size));
      res.setHeader('Cache-Control', 'no-store');
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(chunkPath).pipe(res);
      return;
    }

    if (urlPath === '/downloads/UNSTABLE_Android.apk' || urlPath === '/downloads/UNSTABLE_debug.apk') {
      const meta = getApkMeta();
      if (!meta) return next();
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', 'attachment; filename="UNSTABLE_Android.apk"');
      res.setHeader('Cache-Control', 'no-store');

      const rawRange = req.headers.range;
      const rangeHeader = Array.isArray(rawRange) ? rawRange[0] : rawRange;
      if (rangeHeader && rangeHeader.startsWith('bytes=')) {
        const [startStr, endStr] = rangeHeader.replace('bytes=', '').split('-');
        const start = Number.parseInt(startStr, 10);
        const end = endStr ? Math.min(Number.parseInt(endStr, 10), meta.size - 1) : meta.size - 1;
        if (!Number.isFinite(start) || start < 0 || start >= meta.size || end < start) {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${meta.size}`);
          res.end();
          return;
        }
        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${meta.size}`);
        res.setHeader('Content-Length', String(end - start + 1));
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        streamChunkRange(meta, start, end, res);
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Length', String(meta.size));
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      streamChunkRange(meta, 0, meta.size - 1, res);
      return;
    }

    const zipDownloads: Record<string, { file: string; mime: string; name: string }> = {
      '/downloads/UNSTABLE_Godot_Project_FIXED.zip': {
        file: zipFile,
        mime: 'application/zip',
        name: 'UNSTABLE_Godot_Project_FIXED.zip',
      },
      '/downloads/UNSTABLE_godot_project.zip': {
        file: zipFile,
        mime: 'application/zip',
        name: 'UNSTABLE_Godot_Project_FIXED.zip',
      },
    };
    const target = zipDownloads[urlPath];
    if (!target || !fs.existsSync(target.file)) {
      return next();
    }
    const stat = fs.statSync(target.file);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', target.mime);
    res.setHeader('Content-Disposition', `attachment; filename="${target.name}"`);
    res.setHeader('Cache-Control', 'no-cache');
    res.statusCode = 200;
    res.setHeader('Content-Length', String(stat.size));
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(target.file).pipe(res);
  });
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Serves the existing untouched UNSTABLE_debug.apk via 4 MiB chunks + HTTP Range
      // so downloads succeed through Cloud Run / AI Studio proxies without hitting 32 MiB limits.
      {
        name: 'serve-android-deliverables',
        configureServer(server) {
          attachDownloadsMiddleware(server.middlewares);
        },
        configurePreviewServer(server) {
          attachDownloadsMiddleware(server.middlewares);
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const distDownloads = path.resolve(distDir, 'downloads');
          const distChunksDir = path.resolve(distDownloads, 'apk-chunk');
          const apkCandidates = [
            path.resolve(__dirname, 'godot_project/builds/android/UNSTABLE_debug.apk'),
            path.resolve(__dirname, 'UNSTABLE_Android.apk'),
            path.resolve(__dirname, 'UNSTABLE_debug.apk'),
            path.resolve(__dirname, 'UNSTABLE_Android_Deliverable/UNSTABLE_debug.apk'),
          ];
          const apkSrc = apkCandidates.find((p) => fs.existsSync(p));
          const zipSrc = path.resolve(__dirname, 'UNSTABLE_Godot_Project_FIXED.zip');
          if (fs.existsSync(distDir)) {
            fs.mkdirSync(distChunksDir, {recursive: true});
            if (apkSrc) {
              const apkBuf = fs.readFileSync(apkSrc);
              const sha256 = crypto.createHash('sha256').update(apkBuf).digest('hex');
              const totalChunks = Math.ceil(apkBuf.length / APK_CHUNK_SIZE);
              for (let i = 0; i < totalChunks; i += 1) {
                const start = i * APK_CHUNK_SIZE;
                const end = Math.min(start + APK_CHUNK_SIZE, apkBuf.length);
                fs.writeFileSync(path.resolve(distChunksDir, String(i)), apkBuf.subarray(start, end));
              }
              fs.writeFileSync(
                path.resolve(distDownloads, 'apk-manifest.json'),
                JSON.stringify({
                  filename: 'UNSTABLE_Android.apk',
                  size: apkBuf.length,
                  chunkSize: APK_CHUNK_SIZE,
                  totalChunks,
                  sha256,
                })
              );
            }
            if (fs.existsSync(zipSrc)) {
              fs.copyFileSync(zipSrc, path.resolve(distDownloads, 'UNSTABLE_Godot_Project_FIXED.zip'));
              fs.copyFileSync(zipSrc, path.resolve(distDownloads, 'UNSTABLE_godot_project.zip'));
            }
          }
        },
      },
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
