import type { ImageMetadata } from 'astro';

// Finds every image under src/photos/<folder>/ at build time.
const all = import.meta.glob<{ default: ImageMetadata }>(
  '/src/photos/*/*.{jpg,jpeg,JPG,JPEG,png,webp}',
  { eager: true },
);

export function photosIn(folder: string): ImageMetadata[] {
  return Object.entries(all)
    .filter(([path]) => path.split('/').at(-2) === folder)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, mod]) => mod.default);
}
