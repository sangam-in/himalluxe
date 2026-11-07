import type { ProductCategory } from '../types';

const LEGACY_PRODUCT_CATEGORIES: Record<string, ProductCategory> = {
  'Resins & Elixirs': 'Shilajit',
  'Mountain Honey & Bee': 'Bee Products',
  'Herbal Infusions': 'Herbal Teas',
  'Artisan Apothecary': 'Natural Soaps'
};

export function normalizeProductCategory(category: ProductCategory): ProductCategory {
  return LEGACY_PRODUCT_CATEGORIES[category] ?? category;
}
