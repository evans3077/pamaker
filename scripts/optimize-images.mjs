#!/usr/bin/env node
/**
 * Pamaker Homes & Properties — Quality-Safe Responsive WebP Optimizer
 *
 * Converts source .jpg, .jpeg, .png, and oversized .webp assets into
 * responsive WebP variants (default: 640w, 960w, 1280w) with EXIF auto-rotation,
 * no upscaling (withoutEnlargement: true), and balanced perceptual quality.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const DEFAULT_WIDTHS = [640, 960, 1280];
export const DEFAULT_QUALITY = 80;
export const DEFAULT_EFFORT = 6;
export const DEFAULT_MIN_WEBP_BYTES = 110 * 1024;
export const SUPPORTED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);

export function parseCliArgs(argv = []) {
  const dirs = [];
  let outDir = null;
  let widths = [...DEFAULT_WIDTHS];
  let quality = DEFAULT_QUALITY;
  let effort = DEFAULT_EFFORT;
  let minWebpBytes = DEFAULT_MIN_WEBP_BYTES;
  let dryRun = false;
  let force = false;
  let rewriteOversizedWebp = false;
  let help = false;

  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--force') {
      force = true;
    } else if (arg === '--rewrite-oversized-webp') {
      rewriteOversizedWebp = true;
    } else if (arg.startsWith('--dir=')) {
      const value = arg.slice('--dir='.length).trim();
      for (const part of value.split(',')) {
        const clean = part.trim();
        if (clean) dirs.push(clean);
      }
    } else if (arg.startsWith('--out=')) {
      outDir = arg.slice('--out='.length).trim() || null;
    } else if (arg.startsWith('--widths=')) {
      const parsed = arg
        .slice('--widths='.length)
        .split(',')
        .map((n) => Number.parseInt(n.trim(), 10))
        .filter((n) => Number.isFinite(n) && n >= 64 && n <= 4096);
      if (parsed.length > 0) {
        widths = Array.from(new Set(parsed)).sort((a, b) => a - b);
      }
    } else if (arg.startsWith('--quality=')) {
      const q = Number.parseInt(arg.slice('--quality='.length), 10);
      if (Number.isFinite(q)) {
        quality = Math.max(1, Math.min(100, q));
      }
    } else if (arg.startsWith('--effort=')) {
      const e = Number.parseInt(arg.slice('--effort='.length), 10);
      if (Number.isFinite(e)) {
        effort = Math.max(0, Math.min(6, e));
      }
    } else if (arg.startsWith('--min-webp-kb=')) {
      const kb = Number.parseFloat(arg.slice('--min-webp-kb='.length));
      if (Number.isFinite(kb) && kb >= 0) {
        minWebpBytes = Math.round(kb * 1024);
      }
    }
  }

  return {
    dirs,
    outDir,
    widths,
    quality,
    effort,
    minWebpBytes,
    dryRun,
    force,
    rewriteOversizedWebp,
    help,
  };
}

export function formatKib(bytes) {
  return `${(bytes / 1024).toFixed(1)} KiB`;
}

export function computeSavingsPercent(originalBytes, optimizedBytes) {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 0;
  return Number(
    (((originalBytes - optimizedBytes) / originalBytes) * 100).toFixed(1)
  );
}

/**
 * Returns sorted target widths <= sourceWidth without upscaling.
 * If the image is smaller than the smallest requested width, emits a single
 * non-upscaled variant at the image's natural width.
 */
export function computeResponsiveTargetWidths(
  sourceWidth,
  requestedWidths = DEFAULT_WIDTHS
) {
  const sorted = Array.from(
    new Set(
      requestedWidths.filter((w) => Number.isFinite(w) && w > 0)
    )
  ).sort((a, b) => a - b);

  if (!Number.isFinite(sourceWidth) || sourceWidth <= 0) {
    return sorted;
  }

  const eligible = sorted.filter((w) => w <= sourceWidth);
  if (eligible.length > 0) {
    return eligible;
  }
  return [sourceWidth];
}

/**
 * Accounts for EXIF orientation tags 5-8 where pixel width & height swap
 * once .rotate() auto-orients the buffer.
 */
export function getOrientedWidth(metadata) {
  const width = metadata?.width ?? 0;
  const height = metadata?.height ?? 0;
  const orientation = metadata?.orientation ?? 1;
  if (orientation >= 5 && orientation <= 8 && height > 0) {
    return height;
  }
  return width;
}

export async function optimizeBufferToWebpVariants({
  inputBuffer,
  widths = DEFAULT_WIDTHS,
  quality = DEFAULT_QUALITY,
  effort = DEFAULT_EFFORT,
}) {
  const probe = sharp(inputBuffer, { failOn: 'none' });
  const metadata = await probe.metadata();
  const orientedWidth = getOrientedWidth(metadata);
  const targetWidths = computeResponsiveTargetWidths(orientedWidth, widths);

  const variants = [];
  for (const targetWidth of targetWidths) {
    const pipeline = sharp(inputBuffer, { failOn: 'none' })
      .rotate()
      .resize({
        width: targetWidth,
        withoutEnlargement: true,
        fit: 'inside',
      })
      .webp({
        quality,
        effort,
        smartSubsample: true,
      });

    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    variants.push({
      requestedWidth: targetWidth,
      width: info.width,
      height: info.height,
      bytes: data.byteLength,
      buffer: data,
    });
  }

  return {
    sourceFormat: metadata.format ?? 'unknown',
    sourceWidth: orientedWidth,
    variants,
  };
}

export function isGeneratedVariantFile(fileName) {
  return /--\d+w\.webp$/i.test(fileName) || /-mobile\.webp$/i.test(fileName);
}

export function resolveOutputDirectory(sourceFile, cwd, customOutDir) {
  const rel = path.relative(cwd, path.dirname(sourceFile));
  const normalizedRel = rel.split(path.sep).join('/');

  if (customOutDir) {
    const baseOut = path.isAbsolute(customOutDir)
      ? customOutDir
      : path.join(cwd, customOutDir);
    if (/^assets\/listing \d+$/i.test(normalizedRel)) {
      return path.join(baseOut, path.basename(normalizedRel));
    }
    return baseOut;
  }

  if (/^assets\/listing \d+$/i.test(normalizedRel)) {
    return path.join(cwd, 'assets', 'responsive', path.basename(normalizedRel));
  }
  return path.join(path.dirname(sourceFile), 'responsive');
}

async function collectSourceFiles(rootDir) {
  const results = [];
  async function walk(dir) {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'responsive' || entry.name === 'node_modules' || entry.name === '.git') {
          continue;
        }
        await walk(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!SUPPORTED_EXTENSIONS.has(ext)) continue;
      if (isGeneratedVariantFile(entry.name)) continue;
      results.push(fullPath);
    }
  }

  await walk(rootDir);
  return results.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function printUsage() {
  console.log(`Usage: npm run optimize:images -- [options]

Options:
  --dir=<path>              Source directory (repeatable or comma-separated). Defaults: assets, src/assets/images
  --out=<path>              Output directory override. Defaults: assets/responsive/<listing> or <dir>/responsive
  --widths=640,960,1280     Responsive target widths (px, never upscaled)
  --quality=80              WebP perceptual quality (recommended 78-82)
  --effort=6                Sharp WebP compression effort 0-6 (recommended 5-6)
  --min-webp-kb=110         Threshold to flag oversized source .webp files
  --rewrite-oversized-webp  Also re-compress oversized source .webp files in place if >=5% smaller
  --force                   Regenerate variants even if target files already exist
  --dry-run                 Report projected work without writing files
  -h, --help                Show this help text`);
}

export async function runOptimizeImagesCli(argv = process.argv.slice(2), cwd = process.cwd()) {
  const options = parseCliArgs(argv);
  if (options.help) {
    printUsage();
    return { filesProcessed: 0, variantsWritten: 0 };
  }

  const scanDirs =
    options.dirs.length > 0
      ? options.dirs.map((d) => (path.isAbsolute(d) ? d : path.join(cwd, d)))
      : [path.join(cwd, 'assets'), path.join(cwd, 'src', 'assets', 'images')];

  const sourceFiles = [];
  for (const dir of scanDirs) {
    const discovered = await collectSourceFiles(dir);
    sourceFiles.push(...discovered);
  }

  if (sourceFiles.length === 0) {
    console.log('[optimize:images] No source images found.');
    return { filesProcessed: 0, variantsWritten: 0 };
  }

  console.log(
    `[optimize:images] Processing ${sourceFiles.length} source image(s) | widths=[${options.widths.join(
      ','
    )}] quality=${options.quality} effort=${options.effort}${
      options.dryRun ? ' [DRY RUN]' : ''
    }`
  );

  let filesProcessed = 0;
  let variantsWritten = 0;
  let totalOriginalBytes = 0;
  let totalFirstVariantBytes = 0;
  let totalPrimaryBytesSaved = 0;

  for (const sourceFile of sourceFiles) {
    const stat = await fs.stat(sourceFile);
    const originalBytes = stat.size;
    const ext = path.extname(sourceFile).toLowerCase();
    const stem = path.basename(sourceFile, ext);
    const targetDir = resolveOutputDirectory(sourceFile, cwd, options.outDir);

    const inputBuffer = await fs.readFile(sourceFile);
    const { variants } = await optimizeBufferToWebpVariants({
      inputBuffer,
      widths: options.widths,
      quality: options.quality,
      effort: options.effort,
    });

    if (!options.dryRun) {
      await fs.mkdir(targetDir, { recursive: true });
    }

    const writtenLabels = [];
    let fileLargestVariantBytes = 0;
    let fileSmallestVariantBytes = Infinity;

    for (const variant of variants) {
      const outFileName = `${stem}--${variant.width}w.webp`;
      const outPath = path.join(targetDir, outFileName);

      let shouldWrite = options.force;
      if (!shouldWrite) {
        try {
          await fs.access(outPath);
        } catch {
          shouldWrite = true;
        }
      }

      if (shouldWrite && !options.dryRun) {
        await fs.writeFile(outPath, variant.buffer);
        variantsWritten += 1;
      } else if (shouldWrite && options.dryRun) {
        variantsWritten += 1;
      }

      fileLargestVariantBytes = Math.max(fileLargestVariantBytes, variant.bytes);
      fileSmallestVariantBytes = Math.min(fileSmallestVariantBytes, variant.bytes);
      const pct = computeSavingsPercent(originalBytes, variant.bytes);
      writtenLabels.push(
        `${variant.width}w=${formatKib(variant.bytes)} (${pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`})`
      );
    }

    // Optionally optimize oversized source .webp masters in place when meaningfully smaller
    let masterNote = '';
    if (
      options.rewriteOversizedWebp &&
      ext === '.webp' &&
      originalBytes >= options.minWebpBytes
    ) {
      const { data: reencodedMaster } = await sharp(inputBuffer, { failOn: 'none' })
        .rotate()
        .webp({ quality: options.quality, effort: options.effort, smartSubsample: true })
        .toBuffer({ resolveWithObject: true });

      const masterSavedPct = computeSavingsPercent(
        originalBytes,
        reencodedMaster.byteLength
      );
      if (masterSavedPct >= 5) {
        if (!options.dryRun) {
          await fs.writeFile(sourceFile, reencodedMaster);
        }
        totalPrimaryBytesSaved += originalBytes - reencodedMaster.byteLength;
        masterNote = ` | master ${formatKib(originalBytes)} -> ${formatKib(
          reencodedMaster.byteLength
        )} (-${masterSavedPct}%)`;
      }
    }

    const representativeVariantBytes =
      Number.isFinite(fileSmallestVariantBytes) ? fileSmallestVariantBytes : originalBytes;
    totalOriginalBytes += originalBytes;
    totalFirstVariantBytes += representativeVariantBytes;
    filesProcessed += 1;

    const relPath = path.relative(cwd, sourceFile);
    console.log(
      `  • ${relPath}: orig ${formatKib(originalBytes)} -> [${writtenLabels.join(', ')}]${masterNote}`
    );
  }

  const avgSavings = computeSavingsPercent(
    totalOriginalBytes,
    totalFirstVariantBytes
  );
  console.log(
    `[optimize:images] Done. Files: ${filesProcessed}, Variants created/updated: ${variantsWritten}, Original total: ${formatKib(
      totalOriginalBytes
    )}, Mobile-first variant total: ${formatKib(
      totalFirstVariantBytes
    )} (-${avgSavings}% average mobile payload)${
      totalPrimaryBytesSaved > 0
        ? `, Master WebP trimmed: ${formatKib(totalPrimaryBytesSaved)}`
        : ''
    }`
  );

  return {
    filesProcessed,
    variantsWritten,
    totalOriginalBytes,
    totalFirstVariantBytes,
    avgSavings,
  };
}

const isMainModule =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  runOptimizeImagesCli().catch((err) => {
    console.error('[optimize:images] Failed:', err);
    process.exitCode = 1;
  });
}
