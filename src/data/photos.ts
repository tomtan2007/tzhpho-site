import type { ImageMetadata } from 'astro';
import path from 'node:path';
import exifr from 'exifr';

// Finds every image under src/photos/<folder>/ at build time.
const all = import.meta.glob<{ default: ImageMetadata }>(
  '/src/photos/*/*.{jpg,jpeg,JPG,JPEG,png,webp}',
  { eager: true },
);

const fileOf = new WeakMap<ImageMetadata, string>();
for (const [key, mod] of Object.entries(all)) {
  fileOf.set(mod.default, path.join(process.cwd(), key));
}

export function photosIn(folder: string): ImageMetadata[] {
  return Object.entries(all)
    .filter(([key]) => key.split('/').at(-2) === folder)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, mod]) => mod.default);
}

// Camera settings line for the viewer, e.g. "1/250 · f/5.6 · 35mm · ISO 400".
// Empty when the file carries no EXIF (the photos pulled from Adobe Portfolio
// lost theirs; fresh Lightroom exports keep it).
const cache = new Map<string, Promise<string>>();
export function cameraLine(img: ImageMetadata): Promise<string> {
  const file = fileOf.get(img);
  if (!file) return Promise.resolve('');
  if (!cache.has(file)) cache.set(file, readLine(file));
  return cache.get(file)!;
}

async function readLine(file: string): Promise<string> {
  let t: Record<string, any> | undefined;
  try {
    t = await exifr.parse(file, { gps: true, pick: ['ExposureTime', 'FNumber', 'FocalLength', 'ISO', 'latitude', 'longitude'] });
  } catch {
    return '';
  }
  if (!t) return '';
  if (t.latitude !== undefined) {
    console.warn(`\n[photos] ${path.relative(process.cwd(), file)} contains GPS location. ` +
      `The source file is public on GitHub; re-export without location info.\n`);
  }
  const parts: string[] = [];
  if (t.ExposureTime) parts.push(t.ExposureTime >= 1 ? `${t.ExposureTime}s` : `1/${Math.round(1 / t.ExposureTime)}`);
  if (t.FNumber) parts.push(`f/${+t.FNumber.toFixed(1)}`);
  if (t.FocalLength) parts.push(`${Math.round(t.FocalLength)}mm`);
  if (t.ISO) parts.push(`ISO ${t.ISO}`);
  return parts.join(' · ');
}

// The photo's average colour, e.g. "rgb(182 120 84)". Frames paint it while
// the photo loads, so the page never shows empty grey boxes.
const tints = new Map<string, Promise<string>>();
export function tintOf(img: ImageMetadata): Promise<string> {
  const file = fileOf.get(img);
  if (!file) return Promise.resolve('');
  if (!tints.has(file)) {
    tints.set(
      file,
      import('sharp')
        .then(({ default: sharp }) => sharp(file).resize(1, 1, { fit: 'cover' }).removeAlpha().raw().toBuffer())
        .then((b) => `rgb(${b[0]} ${b[1]} ${b[2]})`)
        .catch(() => ''),
    );
  }
  return tints.get(file)!;
}
