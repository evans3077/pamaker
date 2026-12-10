import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

const HERO_LCP_STEMS = [
  'pamaker_ke_1796284426_4043849088900308577_52389635950',
  'pamaker_ke_1796284426_4043849095040856796_52389635950',
  'pamaker_ke_1796284426_4043849102657655313_52389635950',
] as const;

const HERO_PANEL_SLOTS = [
  {
    stem: HERO_LCP_STEMS[0],
    sizes: '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 34vw',
    media: undefined,
  },
  {
    stem: HERO_LCP_STEMS[1],
    sizes: '(max-width: 1023px) 50vw, 33vw',
    media: '(min-width: 640px)',
  },
  {
    stem: HERO_LCP_STEMS[2],
    sizes: '33vw',
    media: '(min-width: 1024px)',
  },
] as const;

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function buildPreloadTag({
  srcSet,
  sizes,
  media,
}: {
  srcSet: string;
  sizes: string;
  media?: string;
}): string {
  const mediaAttr = media ? ` media="${escapeAttr(media)}"` : '';
  return `<link rel="preload" as="image" imagesrcset="${escapeAttr(
    srcSet
  )}" imagesizes="${escapeAttr(sizes)}" fetchpriority="high"${mediaAttr} />`;
}

function heroLcpPreloadPlugin(): Plugin {
  return {
    name: 'hero-lcp-preload',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (ctx.server) {
          const tags = HERO_PANEL_SLOTS.map((slot) => {
            const base = `/assets/responsive/listing%2015/${slot.stem}`;
            const master = `/assets/listing%2015/${slot.stem}.webp`;
            const srcSet = `${base}--480w.webp 480w, ${base}--640w.webp 640w, ${base}--960w.webp 960w, ${master} 1080w`;
            return buildPreloadTag({
              srcSet,
              sizes: slot.sizes,
              media: slot.media,
            });
          }).join('\n    ');
          return html.replace('</head>', `    ${tags}\n  </head>`);
        }

        if (ctx.bundle) {
          const fileNames = Object.keys(ctx.bundle);
          const tags: string[] = [];

          for (const slot of HERO_PANEL_SLOTS) {
            const entries: {width: number; url: string}[] = [];
            for (const w of [480, 640, 960]) {
              const prefix = `assets/${slot.stem}--${w}w-`;
              const match = fileNames.find(
                (name) => name.startsWith(prefix) && name.endsWith('.webp')
              );
              if (match) {
                entries.push({width: w, url: `/${match}`});
              }
            }
            const masterMatch = fileNames.find(
              (name) =>
                name.startsWith(`assets/${slot.stem}-`) &&
                !name.includes('--') &&
                name.endsWith('.webp')
            );
            if (masterMatch) {
              entries.push({width: 1080, url: `/${masterMatch}`});
            }
            if (entries.length > 0) {
              const srcSet = entries
                .map((e) => `${e.url} ${e.width}w`)
                .join(', ');
              tags.push(
                buildPreloadTag({
                  srcSet,
                  sizes: slot.sizes,
                  media: slot.media,
                })
              );
            }
          }

          if (tags.length > 0) {
            return html.replace(
              '</head>',
              `    ${tags.join('\n    ')}\n  </head>`
            );
          }
        }

        return html;
      },
    },
  };
}

export default defineConfig(({ command }) => {
  if (command === 'build') {
    process.env.NODE_ENV = 'production';
  }
  return {
    plugins: [
      react(),
      tailwindcss(),
      heroLcpPreloadPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react-router')) {
              return 'router-vendor';
            }
            if (
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react/')
            ) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'icons-vendor';
            }
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
