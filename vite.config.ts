import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'serve-android-deliverables',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const urlPath = (req.url || '').split('?')[0];
            const downloads: Record<string, {file: string; mime: string; name: string}> = {
              '/downloads/UNSTABLE_debug.apk': {
                file: path.resolve(__dirname, 'UNSTABLE_Android_Deliverable/UNSTABLE_debug.apk'),
                mime: 'application/vnd.android.package-archive',
                name: 'UNSTABLE_debug.apk',
              },
              '/downloads/UNSTABLE_godot_project.zip': {
                file: path.resolve(__dirname, 'UNSTABLE_Android_Deliverable/UNSTABLE_godot_project.zip'),
                mime: 'application/zip',
                name: 'UNSTABLE_godot_project.zip',
              },
            };
            const target = downloads[urlPath];
            if (!target || !fs.existsSync(target.file)) {
              return next();
            }
            const stat = fs.statSync(target.file);
            res.statusCode = 200;
            res.setHeader('Content-Type', target.mime);
            res.setHeader('Content-Length', String(stat.size));
            res.setHeader('Content-Disposition', `attachment; filename="${target.name}"`);
            res.setHeader('Cache-Control', 'no-cache');
            if (req.method === 'HEAD') {
              res.end();
              return;
            }
            fs.createReadStream(target.file).pipe(res);
          });
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const distDownloads = path.resolve(distDir, 'downloads');
          const apkSrc = path.resolve(__dirname, 'UNSTABLE_Android_Deliverable/UNSTABLE_debug.apk');
          const zipSrc = path.resolve(__dirname, 'UNSTABLE_Android_Deliverable/UNSTABLE_godot_project.zip');
          if (fs.existsSync(distDir)) {
            fs.mkdirSync(distDownloads, {recursive: true});
            if (fs.existsSync(apkSrc)) {
              fs.copyFileSync(apkSrc, path.resolve(distDownloads, 'UNSTABLE_debug.apk'));
            }
            if (fs.existsSync(zipSrc)) {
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
