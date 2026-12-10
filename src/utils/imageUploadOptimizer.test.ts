import { afterEach, describe, expect, test, vi } from 'vitest';
import sharp from 'sharp';
import {
  computeByteSavingsPercent,
  computeConstrainedDimensions,
  DEFAULT_UPLOAD_MAX_DIMENSION,
  optimizeImageFileToWebp,
} from './imageUploadOptimizer';
import {
  computeResponsiveTargetWidths,
  computeSavingsPercent,
  formatKib,
  optimizeBufferToWebpVariants,
  parseCliArgs,
} from '../../scripts/optimize-images.mjs';

describe('imageUploadOptimizer (client /admin WebP upload helper)', () => {
  const originalCreateElement = document.createElement.bind(document);
  const originalCreateImageBitmap = globalThis.createImageBitmap;

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.createImageBitmap = originalCreateImageBitmap;
  });

  test('computeConstrainedDimensions preserves aspect ratio and avoids upscaling', () => {
    expect(computeConstrainedDimensions(2880, 1920, 1440)).toEqual({
      width: 1440,
      height: 960,
      resized: true,
    });
    expect(computeConstrainedDimensions(2000, 4000, 1440)).toEqual({
      width: 720,
      height: 1440,
      resized: true,
    });
    expect(computeConstrainedDimensions(1080, 1080, 1440)).toEqual({
      width: 1080,
      height: 1080,
      resized: false,
    });
    expect(computeConstrainedDimensions(0, 800, 1440)).toEqual({
      width: 0,
      height: 0,
      resized: false,
    });
    expect(DEFAULT_UPLOAD_MAX_DIMENSION).toBe(1440);
  });

  test('computeByteSavingsPercent calculates clean rounded savings', () => {
    expect(computeByteSavingsPercent(1000, 250)).toBe(75);
    expect(computeByteSavingsPercent(0, 100)).toBe(0);
  });

  test('optimizeImageFileToWebp downscales oversized uploads to maxDimension and exports WebP at ~0.82 quality when canvas supports WebP', async () => {
    const mockClose = vi.fn();
    globalThis.createImageBitmap = vi.fn().mockResolvedValue({
      width: 2880,
      height: 1920,
      close: mockClose,
    });

    const drawImageMock = vi.fn();
    const toDataUrlMock = vi.fn((mimeType: string) => {
      if (mimeType === 'image/webp') {
        return 'data:image/webp;base64,UklGRkYAAABXRUJQVlA4WAoAAAAQAAAADwAADwAAQUxQSBIAAAABBxAREYiI/gcAAABWUDggGAAAADABAJ0BKg8ADwADAD+/QAA==';
      }
      return 'data:image/png;base64,AAAA';
    });

    vi.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
      if (tagName.toLowerCase() === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ({
            imageSmoothingEnabled: false,
            imageSmoothingQuality: 'low',
            drawImage: drawImageMock,
          }),
          toDataURL: toDataUrlMock,
        } as unknown as HTMLCanvasElement;
      }
      return originalCreateElement(tagName);
    }) as typeof document.createElement);

    const payload = new Uint8Array(4096).fill(120);
    const jpegFile = new File([payload], 'villa-hero.jpg', {
      type: 'image/jpeg',
    });

    const result = await optimizeImageFileToWebp(jpegFile, {
      maxDimension: 1440,
      quality: 0.82,
    });

    expect(result.convertedToWebp).toBe(true);
    expect(result.outputMimeType).toBe('image/webp');
    expect(result.dataUrl.startsWith('data:image/webp;base64,')).toBe(true);
    expect(result.width).toBe(1440);
    expect(result.height).toBe(960);
    expect(result.wasResized).toBe(true);
    expect(drawImageMock).toHaveBeenCalledTimes(1);
    expect(toDataUrlMock).toHaveBeenCalledWith('image/webp', 0.82);
    expect(mockClose).toHaveBeenCalledTimes(1);
  });

  test('optimizeImageFileToWebp preserves GIFs and falls back cleanly when canvas context is unavailable', async () => {
    const gifFile = new File([new Uint8Array([71, 73, 70, 56])], 'walkthrough.gif', {
      type: 'image/gif',
    });
    const gifRes = await optimizeImageFileToWebp(gifFile);
    expect(gifRes.convertedToWebp).toBe(false);
    expect(gifRes.dataUrl.startsWith('data:image/gif;base64,')).toBe(true);

    // Default jsdom has null canvas 2d context -> graceful FileReader fallback
    const pngFile = new File([new Uint8Array([137, 80, 78, 71])], 'sample.png', {
      type: 'image/png',
    });
    const pngRes = await optimizeImageFileToWebp(pngFile);
    expect(pngRes.dataUrl.startsWith('data:image/png;base64,')).toBe(true);
    expect(pngRes.wasResized).toBe(false);
  });
});

describe('scripts/optimize-images.mjs (sharp batch WebP converter)', () => {
  test('parseCliArgs and target width guards respect withoutEnlargement', () => {
    const args = parseCliArgs([
      '--widths=1280,640,960',
      '--quality=81',
      '--effort=5',
      '--dry-run',
    ]);
    expect(args.widths).toEqual([640, 960, 1280]);
    expect(args.quality).toBe(81);
    expect(args.effort).toBe(5);
    expect(args.dryRun).toBe(true);

    expect(computeResponsiveTargetWidths(1080, [640, 960, 1280])).toEqual([
      640, 960,
    ]);
    expect(computeResponsiveTargetWidths(500, [640, 960, 1280])).toEqual([500]);
    expect(formatKib(2048)).toBe('2.0 KiB');
    expect(computeSavingsPercent(1000, 400)).toBe(60);
  });

  test('optimizeBufferToWebpVariants converts an oversized PNG buffer into non-enlarged responsive WebP variants', async () => {
    const sourcePng = await sharp({
      create: {
        width: 1400,
        height: 900,
        channels: 3,
        background: { r: 27, g: 94, b: 58 },
      },
    })
      .png()
      .toBuffer();

    const result = await optimizeBufferToWebpVariants({
      inputBuffer: sourcePng,
      widths: [640, 960, 1280],
      quality: 80,
      effort: 5,
    });

    expect(result.sourceFormat).toBe('png');
    expect(result.sourceWidth).toBe(1400);
    expect(result.variants.map((v) => v.width)).toEqual([640, 960, 1280]);
    expect(result.variants[0].height).toBe(411);
    expect(result.variants.every((v) => v.bytes > 0)).toBe(true);

    // Small 400px source is never enlarged beyond 400px
    const smallPng = await sharp({
      create: {
        width: 400,
        height: 300,
        channels: 3,
        background: { r: 200, g: 155, b: 60 },
      },
    })
      .png()
      .toBuffer();

    const smallResult = await optimizeBufferToWebpVariants({
      inputBuffer: smallPng,
      widths: [640, 960, 1280],
    });
    expect(smallResult.variants.map((v) => v.width)).toEqual([400]);
  });
});
