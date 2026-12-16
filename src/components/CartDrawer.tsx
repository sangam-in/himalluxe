import React, { useState, useMemo } from 'react';
import { X, Trash2, ArrowRight, ShieldCheck, Tag, ShoppingBag } from 'lucide-react';
import { CartItem } from '../types';
import { validatePromoCode } from '../services/store';
import { handleProductImageError, resolveImageUrl } from '../services/images';
import { useEscapeKey } from '../utils/useEscapeKey';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, variantId: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onProceedToCheckout: (discountCode: string, discountAmount: number) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEscapeKey(isOpen, onClose);

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);

  // Re-validate promo whenever subtotal changes (e.g. removing items below minimum order)
  const promoValidation = useMemo(() => {
    if (!appliedPromoCode) return null;
    return validatePromoCode(appliedPromoCode, subtotal);
  }, [appliedPromoCode, subtotal]);

  if (!isOpen) return null;

  const activePromo = promoValidation?.valid
    ? { code: promoValidation.discount?.code || appliedPromoCode!, discountAmount: promoValidation.discountAmount }
    : null;
  const discountAmount = activePromo ? Math.min(activePromo.discountAmount, subtotal) : 0;
  const freeShippingThreshold = 2500;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const shippingFee = cart.length === 0 ? 0 : (isFreeShipping ? 0 : 150);
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyPromo = () => {
    if (!promoInput.trim()) return;
    const result = validatePromoCode(promoInput, subtotal);
    if (result.valid) {
      setAppliedPromoCode(result.discount?.code || promoInput.trim().toUpperCase());
      setPromoMessage({ text: result.message, isError: false });
    } else {
      setPromoMessage({ text: result.message, isError: true });
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromoCode(null);
    setPromoMessage(null);
    setPromoInput('');
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end cursor-pointer"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md bg-[#FBF9F5] h-full shadow-2xl flex flex-col justify-between border-l border-[#EAE6DF] transition-transform animate-in slide-in-from-right duration-300 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-6 py-5 border-b border-[#EAE6DF] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#1C3F30]" />
            <h2 className="font-serif text-xl font-medium text-[#1C3F30]">
              Shopping Bag
            </h2>
            <span className="text-xs text-[#7A8074] tabular-nums font-mono">
              ({cart.reduce((a, b) => a + b.quantity, 0)} items)
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[#52574E] hover:text-[#1C1E1B] rounded-lg hover:bg-[#F4F1EA] transition-colors"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Indicator */}
        <div className="bg-[#F4F1EA] px-6 py-2.5 text-xs text-[#52574E] border-b border-[#EAE6DF]">
          {isFreeShipping ? (
            <div className="flex items-center gap-1.5 text-[#1C3F30] font-medium">
              <ShieldCheck className="w-4 h-4 text-[#1C3F30]" />
              <span>Complimentary expedited shipping applied across Nepal!</span>
            </div>
          ) : (
            <span>
              Add <strong className="text-[#1C3F30] font-semibold tabular-nums">Rs. {(freeShippingThreshold - subtotal).toLocaleString()}</strong> more for complimentary delivery.
            </span>
          )}
        </div>

        {/* Itemized Cart List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#EAE6DF] flex items-center justify-center text-[#7A8074]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-serif text-lg text-[#1C3F30]">Your bag is currently empty</p>
              <p className="text-xs text-[#6B7065] max-w-xs">
                Explore Shilajit Resin, Bee Pollen, Hibiscus Flower Tea, and Honey Bee Soap.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#1C3F30] border border-[#1C3F30]/30 hover:border-[#1C3F30] rounded-lg transition-colors"
              >
                Browse Apothecary
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex gap-4 p-3.5 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F7F5F0] shrink-0 border border-[#EAE6DF]">
                  <img
                    src={resolveImageUrl(item.product.image)}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    onError={handleProductImageError}
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-serif text-sm font-medium text-[#1C3F30] line-clamp-1">
                        {item.product.name}
                      </h4>
                      <button
                        onClick={() => onRemoveItem(item.productId, item.variantId)}
                        className="text-[#9BA195] hover:text-red-600 transition-colors p-0.5"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-xs text-[#7A8074] block mt-0.5">
                      {item.variantName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#F4F1EA]">
                    {/* Quantity controls */}
                    <div className="flex items-center border border-[#EAE6DF] rounded-md bg-[#FBF9F5]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.variantId, item.quantity - 1)}
                        className="px-2 py-0.5 text-xs text-[#52574E] hover:text-black"
                      >
                        -
                      </button>
                      <span className="px-2.5 py-0.5 text-xs font-medium tabular-nums text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.variantId, item.quantity + 1)}
                        className="px-2 py-0.5 text-xs text-[#52574E] hover:text-black"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#1C1E1B] tabular-nums">
                      Rs. {(item.unitPrice * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Footer: Promo & Totals */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#EAE6DF] space-y-4">
            
            {/* Promo Code Input */}
            <div className="space-y-1.5">
              {!activePromo ? (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#7A8074] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Promo code (e.g. HIMAL10)"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyPromo()}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30] uppercase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-3.5 py-2 text-xs font-medium text-[#1C3F30] bg-[#1C3F30]/10 hover:bg-[#1C3F30]/15 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Apply
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-[#F4F1EA] px-3 py-2 rounded-lg text-xs">
                  <span className="font-mono text-[#1C3F30] font-semibold">
                    Code: {activePromo.code} (-Rs. {discountAmount.toLocaleString()})
                  </span>
                  <button
                    onClick={handleRemovePromo}
                    className="text-red-700 hover:text-red-800 text-[11px] underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {appliedPromoCode && promoValidation && !promoValidation.valid && (
                <p className="text-[11px] text-amber-700">
                  {promoValidation.message}
                </p>
              )}
              {promoMessage && (!appliedPromoCode || promoValidation?.valid) && (
                <p className={`text-[11px] ${promoMessage.isError ? 'text-red-600' : 'text-[#1C3F30]'}`}>
                  {promoMessage.text}
                </p>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-1.5 text-xs text-[#52574E] pt-2 border-t border-[#F4F1EA]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#1C1E1B]">
                  Rs. {subtotal.toLocaleString()}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#1C3F30]">
                  <span>Promotional Discount</span>
                  <span className="tabular-nums font-medium">
                    - Rs. {discountAmount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery across Nepal</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Complimentary' : `Rs. ${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1C1E1B] pt-2 border-t border-[#EAE6DF]">
                <span className="font-serif">Estimated Total</span>
                <span className="tabular-nums">
                  Rs. {finalTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              type="button"
              onClick={() => onProceedToCheckout(activePromo?.code || '', discountAmount)}
              className="w-full py-3.5 px-6 rounded-lg text-sm font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.99]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
