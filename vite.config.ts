import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const REFERENCED_SRC_ASSETS = new Set([
  'hero_global_trade_1796217596811.jpg',
  'product_nuts_bolts_1796217597702.jpg',
]);

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies referenced src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. JSON-LD image / JPEG fallback) still resolve
      // in production builds without copying unused megabytes.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcImages = path.resolve(__dirname, 'src/assets/images');
          const distImages = path.resolve(distDir, 'src/assets/images');
          if (fs.existsSync(distDir) && fs.existsSync(srcImages)) {
            fs.mkdirSync(distImages, {recursive: true});
            for (const fileName of REFERENCED_SRC_ASSETS) {
              const srcFile = path.join(srcImages, fileName);
              if (fs.existsSync(srcFile)) {
                fs.copyFileSync(srcFile, path.join(distImages, fileName));
              }
            }
          }
        },
      },
      {
        name: 'inline-built-css',
        apply: 'build',
        enforce: 'post',
        transformIndexHtml(html, ctx) {
          if (!ctx?.bundle) return html;
          let updatedHtml = html;
          for (const [fileName, asset] of Object.entries(ctx.bundle)) {
            if (
              fileName.endsWith('.css') &&
              asset.type === 'asset' &&
              typeof asset.source === 'string'
            ) {
              const escapedName = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
              const linkRegex = new RegExp(
                `<link[^>]+href=["']/?${escapedName}["'][^>]*>`,
                'i'
              );
              if (linkRegex.test(updatedHtml)) {
                updatedHtml = updatedHtml.replace(
                  linkRegex,
                  `<style>${asset.source}</style>`
                );
                delete ctx.bundle[fileName];
              }
            }
          }
          return updatedHtml;
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router') ||
              id.includes('node_modules/@remix-run/')
            ) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/lucide-react/')) {
              return 'icons';
            }
          },
        },
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
    },
  };
});
