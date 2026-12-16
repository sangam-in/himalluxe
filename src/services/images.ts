import type { SyntheticEvent } from 'react';

const bundledImages = import.meta.glob<string>('../assets/images/product_*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
  query: '?url'
});
const bundledProductImages = import.meta.glob<string>('../assets/products/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
  query: '?url'
});

export const DEFAULT_PRODUCT_IMAGE = '/src/assets/products/premium-shilajit.png';

export function getProductImages(product: { image: string; images?: string[] }): string[] {
  return [...new Set([product.image, ...(product.images ?? [])].filter(Boolean))];
}

function getBundledImage(imagePath: string): string | undefined {
  const filename = imagePath
    .split(/[?#]/, 1)[0]
    .split('/')
    .pop()
    ?.replace(/_1790\d+(?=\.[^.]+$)/i, '');

  if (!filename) return undefined;

  const productAssetFirst = /(?:^|\/)products\//i.test(imagePath);
  const imagePaths = productAssetFirst
    ? [
        bundledProductImages[`../assets/products/${filename}`],
        bundledImages[`../assets/images/${filename}`]
      ]
    : [
        bundledImages[`../assets/images/${filename}`],
        bundledProductImages[`../assets/products/${filename}`]
      ];

  return imagePaths.find((image): image is string => Boolean(image));
}

export function normalizeImagePath(imagePath?: string): string {
  if (!imagePath) return DEFAULT_PRODUCT_IMAGE;
  if (/^(https?:|data:|blob:)/i.test(imagePath)) return imagePath;

  const cleanPath = imagePath.split(/[?#]/, 1)[0];
  const filename = cleanPath.split('/').pop()?.replace(/_1790\d+(?=\.[^.]+$)/i, '');
  if (!filename) return imagePath;

  if (/(?:^|\/)products\//i.test(cleanPath) && bundledProductImages[`../assets/products/${filename}`]) {
    return `/src/assets/products/${filename}`;
  }
  if (bundledImages[`../assets/images/${filename}`]) {
    return `/src/assets/images/${filename}`;
  }
  if (bundledProductImages[`../assets/products/${filename}`]) {
    return `/src/assets/products/${filename}`;
  }
  return imagePath;
}

export function resolveImageUrl(imagePath?: string): string {
  const normalizedPath = normalizeImagePath(imagePath);
  return getBundledImage(normalizedPath) ?? normalizedPath;
}

export function handleProductImageError(e: SyntheticEvent<HTMLImageElement>): void {
  const target = e.currentTarget;
  target.onerror = null;
  target.src = resolveImageUrl(DEFAULT_PRODUCT_IMAGE);
}
