import React, { useState, useEffect } from 'react';
import { X, Check, Shield, Mountain, Droplets, Sparkles, AlertCircle, ShoppingBag } from 'lucide-react';
import { Product, ProductVariant } from '../types';
import { DEFAULT_PRODUCT_IMAGE, resolveImageUrl } from '../services/images';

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
  if (!product) return null;

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || {
      id: 'default',
      name: 'Standard Unit',
      priceDiff: 0,
      stock: product.stock,
      sku: product.sku
    }
  );

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'overview' | 'terroir' | 'ritual' | 'lab'>('overview');
  const [addedNotice, setAddedNotice] = useState(false);

  // Always reset to 1 quantity on default when opened
  useEffect(() => {
    if (product) {
      setQuantity(1);
      setSelectedVariant(
        product.variants[0] || {
          id: 'default',
          name: 'Standard Unit',
          priceDiff: 0,
          stock: product.stock,
          sku: product.sku
        }
      );
    }
  }, [product.id]);

  const currentUnitPrice = (product.salePrice || product.basePrice) + selectedVariant.priceDiff;
  const isAvailable = selectedVariant.stock > 0;

  const handleAdd = () => {
    if (!isAvailable) return;
    onAddToCart(product, selectedVariant, quantity);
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
            <span className="font-mono text-xs">{selectedVariant.sku || product.sku}</span>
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
                  src={resolveImageUrl(product.image)}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.onerror = null;
                    target.src = resolveImageUrl(DEFAULT_PRODUCT_IMAGE);
                  }}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              {/* Provenance Metadata Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-white rounded-lg border border-[#EAE6DF]">
                  <span className="text-[#7A8074] block mb-0.5">Sourcing Terroir</span>
                  <span className="font-medium text-[#1C3F30]">{product.origin}</span>
                </div>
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
                  <span className="text-[#7A8074] block mb-0.5">Quality Assurance</span>
                  <span className="font-medium text-[#1C3F30]">
                    {product.labTested ? 'Certified Lab Tested' : 'Wild Raw Authenticity'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quiet reassurance */}
            <div className="mt-6 flex items-center gap-2 text-xs text-[#6B7065] border-t border-[#EAE6DF] pt-4">
              <Shield className="w-4 h-4 text-[#1C3F30]" />
              <span>Directly sourced without intermediaries · Delivered fresh across Nepal</span>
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
                    Rs. {(product.basePrice + selectedVariant.priceDiff).toLocaleString()}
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
                      const isSelected = selectedVariant.id === variant.id;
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
                      onClick={() => setQuantity(Math.min(selectedVariant.stock, quantity + 1))}
                      className="px-3 py-1.5 text-sm text-[#1C1E1B] hover:bg-[#EAE6DF] rounded-r-lg transition-colors"
                      disabled={quantity >= selectedVariant.stock}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-right text-xs">
                  {selectedVariant.stock > 0 ? (
                    <span className="text-[#1C3F30] font-medium">
                      In Stock · {selectedVariant.stock} units ready to ship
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
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('ritual')}
                    className={`pb-1 transition-colors ${
                      activeTab === 'ritual'
                        ? 'border-b-2 border-[#1C3F30] text-[#1C3F30]'
                        : 'text-[#7A8074] hover:text-[#1C1E1B]'
                    }`}
                  >
                    Ritual &amp; Use
                  </button>
                  <button
                    onClick={() => setActiveTab('terroir')}
                    className={`pb-1 transition-colors ${
                      activeTab === 'terroir'
                        ? 'border-b-2 border-[#1C3F30] text-[#1C3F30]'
                        : 'text-[#7A8074] hover:text-[#1C1E1B]'
                    }`}
                  >
                    Terroir
                  </button>
                  <button
                    onClick={() => setActiveTab('lab')}
                    className={`pb-1 transition-colors ${
                      activeTab === 'lab'
                        ? 'border-b-2 border-[#1C3F30] text-[#1C3F30]'
                        : 'text-[#7A8074] hover:text-[#1C1E1B]'
                    }`}
                  >
                    Purity &amp; Lab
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
                      <p className="font-medium text-[#1C3F30]">Suggested Daily Ritual:</p>
                      <p>{product.ritual}</p>
                      <p className="text-[#7A8074] text-[11px] pt-1">
                        Best consumed consistently as part of a mindful morning or evening restorative practice.
                      </p>
                    </div>
                  )}

                  {activeTab === 'terroir' && (
                    <div className="space-y-2">
                      <p>
                        Harvested in harmony with high-altitude Himalayan ecosystems. {product.origin}. 
                        {product.harvestSeason ? ` Harvested strictly during: ${product.harvestSeason}.` : ''}
                      </p>
                      <p className="text-[#7A8074]">
                        Ingredients: {product.ingredients.join(', ')}.
                      </p>
                    </div>
                  )}

                  {activeTab === 'lab' && (
                    <div className="space-y-2">
                      <p>
                        Every batch undergoes rigorous quality assurance for heavy metals (Lead, Arsenic, Cadmium, Mercury), microbial purity, and active botanical constituent concentration.
                      </p>
                      <div className="p-2.5 bg-[#F4F1EA] rounded-md font-mono text-[11px] text-[#1C3F30]">
                        ✓ Heavy Metals: Negative (&lt;0.01 ppm) · Microbiologically Pure · Authentic Himalayan Origin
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
