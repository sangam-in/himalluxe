const bundledImages = import.meta.glob<string>('../assets/images/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
  query: '?url'
});

export const DEFAULT_PRODUCT_IMAGE = '/src/assets/images/product_shilajit_resin.jpg';

export function normalizeImagePath(imagePath?: string): string {
  if (!imagePath) return DEFAULT_PRODUCT_IMAGE;
  if (/^(https?:|data:|blob:)/i.test(imagePath)) return imagePath;

  const filename = imagePath
    .split(/[?#]/, 1)[0]
    .split('/')
    .pop()
    ?.replace(/_1790\d+(?=\.[^.]+$)/i, '');

  if (!filename || !bundledImages[`../assets/images/${filename}`]) return imagePath;
  return `/src/assets/images/${filename}`;
}

export function resolveImageUrl(imagePath?: string): string {
  const normalizedPath = normalizeImagePath(imagePath);
  const filename = normalizedPath.split(/[?#]/, 1)[0].split('/').pop();
  return filename
    ? bundledImages[`../assets/images/${filename}`] ?? normalizedPath
    : normalizedPath;
}
