import React, { useState, useEffect } from 'react';
import { X, Check, Shield, ShoppingBag } from 'lucide-react';
import { Product, ProductVariant } from '../types';
import { getProductImages, handleProductImageError, resolveImageUrl } from '../services/images';
import { useEscapeKey } from '../utils/useEscapeKey';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart
}) => {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'terroir' | 'ritual' | 'lab'>('overview');
  const [addedNotice, setAddedNotice] = useState(false);

  useEscapeKey(Boolean(product), onClose);

  useEffect(() => {
    setQuantity(1);
    setSelectedVariant(product?.variants[0] ?? null);
    setActiveImageIndex(0);
  }, [product?.id]);

  if (!product) return null;

  const currentVariant = product.variants.find(variant => variant.id === selectedVariant?.id)
    ?? product.variants[0]
    ?? {
      id: 'default',
      name: 'Standard Unit',
      priceDiff: 0,
      stock: product.stock,
      sku: product.sku
    };

  const currentUnitPrice = (product.salePrice || product.basePrice) + currentVariant.priceDiff;
  const isAvailable = currentVariant.stock > 0;
  const productImages = getProductImages(product);
  const activeImage = productImages[activeImageIndex] ?? product.image;

  const handleAdd = () => {
    if (!isAvailable) return;
    onAddToCart(product, currentVariant, quantity);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div 
        className="bg-[#FBF9F5] w-full max-w-4xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden my-6 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE6DF] bg-white">
          <div className="flex items-center gap-2 text-xs font-medium text-[#7A8074]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-xs">{currentVariant.sku || product.sku}</span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#52574E] hover:text-[#1C1E1B] hover:bg-[#F4F1EA] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#EAE6DF] max-h-[80vh] overflow-y-auto">
          
          {/* Left: Product Image & Provenance Badges */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-[#F7F5F0]">
            <div>
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#EAE6DF] bg-white shadow-xs">
                <img
                  src={resolveImageUrl(activeImage)}
                  alt={`${product.name} image ${activeImageIndex + 1}`}
                  referrerPolicy="no-referrer"
                  onError={handleProductImageError}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              {productImages.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Product image gallery">
                  {productImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`Show product image ${index + 1}`}
                      aria-pressed={activeImageIndex === index}
                      className={`w-14 h-14 shrink-0 rounded-lg overflow-hidden border transition-colors ${
                        activeImageIndex === index
                          ? 'border-[#1C3F30] ring-2 ring-[#1C3F30]/20'
                          : 'border-[#EAE6DF] hover:border-[#1C3F30]/50'
                      }`}
                    >
                      <img
                        src={resolveImageUrl(image)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Provenance Metadata Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                {product.origin && (
                  <div className="p-3 bg-white rounded-lg border border-[#EAE6DF]">
                    <span className="text-[#7A8074] block mb-0.5">Product origin</span>
                    <span className="font-medium text-[#1C3F30]">{product.origin}</span>
                  </div>
                )}
                {product.altitude && (
                  <div className="p-3 bg-white rounded-lg border border-[#EAE6DF]">
                    <span className="text-[#7A8074] block mb-0.5">Elevation</span>
                    <span className="font-medium text-[#1C3F30] tabular-nums">{product.altitude}</span>
                  </div>
                )}
                {product.purityGrade && (
                  <div className="p-3 bg-white rounded-lg border border-[#EAE6DF]">
                    <span className="text-[#7A8074] block mb-0.5">Purity Grade</span>
                    <span className="font-medium text-[#1C3F30]">{product.purityGrade}</span>
                  </div>
                )}
                <div className="p-3 bg-white rounded-lg border border-[#EAE6DF]">
                  <span className="text-[#7A8074] block mb-0.5">Lab testing information</span>
                  <span className="font-medium text-[#1C3F30]">
                    {product.labTested ? 'Listed in product data' : 'Not listed'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quiet reassurance */}
            <div className="mt-6 flex items-center gap-2 text-xs text-[#6B7065] border-t border-[#EAE6DF] pt-4">
              <Shield className="w-4 h-4 text-[#1C3F30]" />
              <span>Check product packaging for complete ingredients and use instructions.</span>
            </div>
          </div>

          {/* Right: Purchase Module & Information Tabs */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-white">
            <div className="space-y-6">
              
              {/* Title & Subtitle */}
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C3F30] leading-tight">
                  {product.name}
                </h2>
                <p className="text-sm text-[#52574E] mt-2 font-light leading-relaxed">
                  {product.subtitle}
                </p>
              </div>

              {/* Price Display */}
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl font-semibold text-[#1C1E1B] tabular-nums">
                  Rs. {currentUnitPrice.toLocaleString()}
                </span>
                {product.salePrice && (
                  <span className="text-sm text-[#8A9084] line-through tabular-nums">
                    Rs. {(product.basePrice + currentVariant.priceDiff).toLocaleString()}
                  </span>
                )}
                <span className="text-xs text-[#7A8074]">
                  (Incl. all taxes in NPR)
                </span>
              </div>

              {/* Variant Selector */}
              {product.variants.length > 0 && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A8074]">
                    Select Specification / Size
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {product.variants.map((variant) => {
                      const isSelected = currentVariant.id === variant.id;
                      const hasStock = variant.stock > 0;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariant(variant);
                            setQuantity(1);
                          }}
                          className={`p-2.5 text-xs rounded-lg border text-left transition-all ${
                            isSelected
                              ? 'border-[#1C3F30] bg-[#1C3F30]/5 text-[#1C3F30] font-medium shadow-xs ring-1 ring-[#1C3F30]'
                              : 'border-[#EAE6DF] hover:border-[#1C3F30]/50 text-[#2A2C28]'
                          } ${!hasStock ? 'opacity-50 line-through' : ''}`}
                        >
                          <div className="font-medium truncate">{variant.name}</div>
                          <div className="text-[11px] text-[#7A8074] tabular-nums mt-0.5">
                            {variant.priceDiff > 0 ? `+ Rs. ${variant.priceDiff.toLocaleString()}` : 'Base'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Stepper & Stock Availability */}
              <div className="flex items-center justify-between pt-2">
                <div className="space-y-1">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#7A8074]">
                    Quantity
                  </span>
                  <div className="flex items-center border border-[#EAE6DF] rounded-lg bg-[#FBF9F5]">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1.5 text-sm text-[#1C1E1B] hover:bg-[#EAE6DF] rounded-l-lg transition-colors"
                      disabled={quantity <= 1}
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 text-sm font-medium tabular-nums text-center min-w-[2.5rem]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.min(currentVariant.stock, quantity + 1))}
                      className="px-3 py-1.5 text-sm text-[#1C1E1B] hover:bg-[#EAE6DF] rounded-r-lg transition-colors"
                      disabled={quantity >= currentVariant.stock}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-right text-xs">
                  {currentVariant.stock > 0 ? (
                    <span className="text-[#1C3F30] font-medium">
                      In Stock · {currentVariant.stock} units ready to ship
                    </span>
                  ) : (
                    <span className="text-red-600 font-medium">
                      Temporarily Sold Out
                    </span>
                  )}
                </div>
              </div>

              {/* Purchase Action Button */}
              <button
                type="button"
                onClick={handleAdd}
                disabled={!isAvailable}
                className={`w-full py-3.5 px-6 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-sm ${
                  isAvailable
                    ? 'bg-[#1C3F30] hover:bg-[#142C22] text-[#FBF9F5] active:scale-[0.99]'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {addedNotice ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Added to Bag!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag · Rs. {(currentUnitPrice * quantity).toLocaleString()}</span>
                  </>
                )}
              </button>

              {/* Information Tabs */}
              <div className="pt-4 border-t border-[#EAE6DF]">
                <div className="flex border-b border-[#EAE6DF] gap-4 text-xs font-medium pb-2">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`pb-1 transition-colors ${
                      activeTab === 'overview'
                        ? 'border-b-2 border-[#1C3F30] text-[#1C3F30]'
                        : 'text-[#7A8074] hover:text-[#1C1E1B]'
                    }`}
                  >
                    Details
                  </button>
                  <button
                    onClick={() => setActiveTab('ritual')}
                    className={`pb-1 transition-colors ${
                      activeTab === 'ritual'
                        ? 'border-b-2 border-[#1C3F30] text-[#1C3F30]'
                        : 'text-[#7A8074] hover:text-[#1C1E1B]'
                    }`}
                  >
                    Use &amp; Care
                  </button>
                  <button
                    onClick={() => setActiveTab('terroir')}
                    className={`pb-1 transition-colors ${
                      activeTab === 'terroir'
                        ? 'border-b-2 border-[#1C3F30] text-[#1C3F30]'
                        : 'text-[#7A8074] hover:text-[#1C1E1B]'
                    }`}
                  >
                    Product Info
                  </button>
                  <button
                    onClick={() => setActiveTab('lab')}
                    className={`pb-1 transition-colors ${
                      activeTab === 'lab'
                        ? 'border-b-2 border-[#1C3F30] text-[#1C3F30]'
                        : 'text-[#7A8074] hover:text-[#1C1E1B]'
                    }`}
                  >
                    Quality
                  </button>
                </div>

                <div className="py-3 text-xs text-[#4A4E46] leading-relaxed">
                  {activeTab === 'overview' && (
                    <div className="space-y-2">
                      <p>{product.description}</p>
                      {product.benefits.length > 0 && (
                        <div className="pt-2">
                          <span className="font-semibold text-[#1C3F30] block mb-1">Key Botanical Benefits:</span>
                          <ul className="space-y-1 pl-4 list-disc text-[#52574E]">
                            {product.benefits.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'ritual' && (
                    <div className="space-y-2">
                      <p className="font-medium text-[#1C3F30]">Use &amp; care instructions:</p>
                      <p>{product.ritual}</p>
                    </div>
                  )}

                  {activeTab === 'terroir' && (
                    <div className="space-y-2">
                      {product.origin && <p>Product origin: {product.origin}.</p>}
                      {product.ingredients.length > 0 ? (
                        <p className="text-[#7A8074]">Listed contents: {product.ingredients.join(', ')}.</p>
                      ) : (
                        <p className="text-[#7A8074]">Check the package for a complete ingredient list.</p>
                      )}
                    </div>
                  )}

                  {activeTab === 'lab' && (
                    <div className="space-y-2">
                      <div className="p-2.5 bg-[#F4F1EA] rounded-md font-mono text-[11px] text-[#1C3F30]">
                        {product.labTested
                          ? 'The catalog lists this product as lab tested.'
                          : 'No laboratory testing information is listed for this product.'}
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
