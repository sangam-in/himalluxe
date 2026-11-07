import React from 'react';
import { Product } from '../types';
import { DEFAULT_PRODUCT_IMAGE, resolveImageUrl } from '../services/images';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onQuickAdd
}) => {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= product.lowStockThreshold;

  return (
    <div className="group flex flex-col cursor-pointer" onClick={() => onSelect(product)}>
      {/* Product Image Frame */}
      <div className="relative aspect-[4/3] bg-[#F4F1EA] overflow-hidden transition-all duration-300">
        <img
          src={resolveImageUrl(product.image)}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = resolveImageUrl(DEFAULT_PRODUCT_IMAGE);
          }}
          className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500 ease-out"
        />

        {/* Quiet stock indicator */}
        {isOutOfStock ? (
          <span className="absolute top-3 left-3 text-[10px] tracking-widest uppercase font-medium text-red-800 bg-white/90 px-2 py-0.5">
            Sold Out
          </span>
        ) : isLowStock ? (
          <span className="absolute top-3 left-3 text-[10px] tracking-widest uppercase font-medium text-[#7A8074] bg-white/90 px-2 py-0.5 tabular-nums">
            {product.stock} Left
          </span>
        ) : null}

        {/* Subtle quick add slide-up on hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product);
          }}
          disabled={isOutOfStock}
          className={`absolute bottom-0 inset-x-0 py-3 text-[11px] tracking-widest uppercase font-medium transition-all duration-200 transform translate-y-0 sm:translate-y-full sm:group-hover:translate-y-0 ${
            isOutOfStock
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-[#1C3F30] text-[#FBF9F5] hover:bg-[#142C22]'
          }`}
        >
          {isOutOfStock ? 'Unavailable' : '+ Quick Add to Bag'}
        </button>
      </div>

      {/* Product Info - Minimalist Typography */}
      <div className="pt-4 pb-2 space-y-1.5 flex flex-col flex-grow justify-between">
        <div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#7A8074] font-medium block">
            {product.category}
          </span>
          <h3 className="font-serif text-lg font-normal text-[#1C3F30] group-hover:opacity-80 transition-opacity line-clamp-1">
            {product.name}
          </h3>
        </div>

        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="text-sm font-medium text-[#1C1E1B] tabular-nums">
            Rs. {(product.salePrice || product.basePrice).toLocaleString()}
          </span>
          {product.salePrice && (
            <span className="text-xs text-[#8A9084] line-through tabular-nums">
              Rs. {product.basePrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
