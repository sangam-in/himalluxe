import React, { useState } from 'react';
import { X, Check, ArrowRight, QrCode, Banknote, MessageCircle, ExternalLink } from 'lucide-react';
import { CartItem, Order, OrderCustomer } from '../types';
import { createOrder } from '../services/store';
import { useEscapeKey } from '../utils/useEscapeKey';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  discountCode: string;
  discountAmount: number;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cart,
  discountCode,
  discountAmount,
  onOrderSuccess
}) => {
  const [customer, setCustomer] = useState<OrderCustomer>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: 'Kathmandu',
    district: 'Kathmandu Valley',
    notes: ''
  });

  const [paymentMethod, setPaymentMethod] = useState<'cash_on_delivery' | 'online_payment'>('cash_on_delivery');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEscapeKey(isOpen && cart.length > 0, onClose);

  if (!isOpen || cart.length === 0) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const freeShipping = subtotal >= 2500;
  const shippingFee = freeShipping ? 0 : 150;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  // WhatsApp redirection message URL
  const whatsappText = encodeURIComponent(
    `Namaste Himalluxe! I am completing an online payment for my order.\n\n` +
    `• Name: ${customer.name || 'Customer'}\n` +
    `• Phone: ${customer.phone || 'N/A'}\n` +
    `• Destination: ${customer.address || ''}, ${customer.city}\n` +
    `• Total Amount: Rs. ${totalAmount.toLocaleString()}\n` +
    `• Items:\n${cart.map(i => `  - ${i.quantity}x ${i.product.name} (${i.variantName})`).join('\n')}\n\n` +
    `Please share your Fonepay / eSewa / Bank details for payment confirmation.`
  );
  const whatsappUrl = `https://wa.me/9779851122334?text=${whatsappText}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address.trim()) {
      setFormError('Please fill in your Full Name, Phone Number, and Delivery Address.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const orderItems = cart.map(item => ({
        productId: item.productId,
        productName: item.product.name,
        variantName: item.variantName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.unitPrice * item.quantity,
        image: item.product.image
      }));

      const newOrder = createOrder({
        customer,
        items: orderItems,
        subtotal,
        discountAmount,
        discountCode: discountCode || undefined,
        shippingFee,
        totalAmount,
        paymentMethod
      });

      setIsSubmitting(false);
      onOrderSuccess(newOrder);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
      setFormError('An error occurred while creating your order. Please try again.');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div 
        className="bg-[#FBF9F5] w-full max-w-3xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden my-6 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE6DF] bg-white">
          <div className="space-y-0.5">
            <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
              Direct Guest Checkout
            </h2>
            <p className="text-[11px] text-[#7A8074]">
              No account, login, or registration needed. Enter your delivery contact below.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#52574E] hover:text-[#1C1E1B] hover:bg-[#F4F1EA] transition-colors"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Checkout Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8 max-h-[82vh] overflow-y-auto">
          {formError && (
            <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
              {formError}
            </div>
          )}

          {/* Section 1: Customer Details */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-2">
              <h3 className="font-serif text-lg font-medium text-[#1C3F30]">
                01. Delivery &amp; Contact Details
              </h3>
              <span className="text-[11px] text-[#7A8074]">No password needed</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#52574E] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Shrestha"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52574E] mb-1">
                  Phone Number * <span className="text-[#7A8074] font-normal">(for delivery dispatch)</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+977 98XXXXXXXX"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52574E] mb-1">
                  Email Address <span className="text-[#7A8074] font-normal">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="aarav@example.com (optional)"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
                <span className="text-[10px] text-[#7A8074] block mt-0.5">Leave empty if you only want SMS/call updates.</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52574E] mb-1">
                  City / Region *
                </label>
                <select
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                >
                  <option value="Kathmandu">Kathmandu</option>
                  <option value="Lalitpur">Lalitpur (Patan)</option>
                  <option value="Bhaktapur">Bhaktapur</option>
                  <option value="Pokhara">Pokhara</option>
                  <option value="Chitwan">Chitwan / Narayangarh</option>
                  <option value="Dharan / Biratnagar">Dharan / Biratnagar</option>
                  <option value="Butwal / Bhairahawa">Butwal / Bhairahawa</option>
                  <option value="Other Nepal Location">Other District / Province</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#52574E] mb-1">
                  Street Address &amp; Landmarks *
                </label>
                <input
                  type="text"
                  required
                  placeholder="House number, Ward no., Street name, Nearby prominent landmark"
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#52574E] mb-1">
                  Delivery Instructions <span className="text-[#7A8074] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Leave with security desk, call before arriving"
                  value={customer.notes}
                  onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Exactly 2 Payment Systems */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-medium text-[#1C3F30] border-b border-[#EAE6DF] pb-2">
              02. Payment Selection (2 Options)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Cash on Delivery */}
              <button
                type="button"
                onClick={() => setPaymentMethod('cash_on_delivery')}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'cash_on_delivery'
                    ? 'border-[#1C3F30] bg-[#1C3F30]/5 ring-1 ring-[#1C3F30]'
                    : 'border-[#EAE6DF] bg-white hover:border-[#1C3F30]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Banknote className="w-5 h-5 text-[#1C3F30]" />
                  {paymentMethod === 'cash_on_delivery' && (
                    <Check className="w-4 h-4 text-[#1C3F30]" />
                  )}
                </div>
                <div>
                  <span className="block text-sm font-semibold text-[#1C1E1B]">1. Cash on Delivery</span>
                  <span className="text-xs text-[#6B7065] mt-1 block leading-relaxed">
                    Pay in cash upon doorstep delivery &amp; package inspection anywhere in Nepal.
                  </span>
                </div>
              </button>

              {/* Option 2: Online Payment */}
              <button
                type="button"
                onClick={() => setPaymentMethod('online_payment')}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'online_payment'
                    ? 'border-[#1C3F30] bg-[#1C3F30]/5 ring-1 ring-[#1C3F30]'
                    : 'border-[#EAE6DF] bg-white hover:border-[#1C3F30]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-[#1C3F30]" />
                    <MessageCircle className="w-4 h-4 text-[#1C3F30]" />
                  </div>
                  {paymentMethod === 'online_payment' && (
                    <Check className="w-4 h-4 text-[#1C3F30]" />
                  )}
                </div>
                <div>
                  <span className="block text-sm font-semibold text-[#1C1E1B]">2. Online Payment</span>
                  <span className="text-xs text-[#6B7065] mt-1 block leading-relaxed">
                    Pay via Fonepay / eSewa QR or chat directly with the business owner on WhatsApp.
                  </span>
                </div>
              </button>
            </div>

            {/* Online Payment Details & WhatsApp Business Redirect */}
            {paymentMethod === 'online_payment' && (
              <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] space-y-4">
                
                {/* Primary Option: WhatsApp Business Redirect */}
                <div className="p-4 bg-[#F7F5F0] rounded-xl border border-[#EAE6DF] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[#1C3F30] font-semibold text-xs">
                      <MessageCircle className="w-4 h-4 text-emerald-700" />
                      <span>WhatsApp Business Owner Direct Chat</span>
                    </div>
                    <p className="text-xs text-[#52574E] leading-relaxed">
                      Connect directly with the Himalluxe owner on WhatsApp for online payment verification or account details.
                    </p>
                  </div>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-[#1C3F30] hover:bg-[#142C22] text-[#FBF9F5] text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Pay via WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                  </a>
                </div>

                {/* Secondary Option: Direct Fonepay / eSewa Merchant QR */}
                <div className="flex flex-col sm:flex-row gap-4 items-center pt-1">
                  <div className="w-24 h-24 bg-[#F7F5F0] rounded-lg border border-[#EAE6DF] p-2 flex flex-col items-center justify-center text-center shrink-0">
                    <QrCode className="w-14 h-14 text-[#1C3F30]" />
                    <span className="text-[9px] font-mono text-[#7A8074] mt-0.5">SCAN QR</span>
                  </div>
                  <div className="text-xs text-[#52574E] space-y-1">
                    <span className="font-semibold text-[#1C3F30] block">
                      Merchant: HIMALLUXE BOTANICALS NEPAL
                    </span>
                    <p>Fonepay ID: <strong>9841239999@fonepay</strong> (or WhatsApp: <strong>+977 9851122334</strong>)</p>
                    <p className="text-[11px] text-[#7A8074]">
                      Compatible with eSewa, Khalti, Nabil, Global IME, and all Nepali mobile banking apps.
                    </p>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Section 3: Order Review */}
          <div className="space-y-3 pt-2">
            <h3 className="font-serif text-lg font-medium text-[#1C3F30] border-b border-[#EAE6DF] pb-2">
              03. Order Items Summary
            </h3>

            <div className="divide-y divide-[#EAE6DF] bg-white rounded-xl border border-[#EAE6DF] p-4 text-xs">
              {cart.map((item) => (
                <div key={`${item.productId}-${item.variantId}`} className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded bg-[#F4F1EA] text-[#1C3F30] font-mono flex items-center justify-center text-xs tabular-nums">
                      {item.quantity}x
                    </span>
                    <div>
                      <span className="font-medium text-[#1C1E1B] block">{item.product.name}</span>
                      <span className="text-[#7A8074] text-[11px]">{item.variantName}</span>
                    </div>
                  </div>
                  <span className="font-semibold text-[#1C1E1B] tabular-nums">
                    Rs. {(item.unitPrice * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="p-4 bg-[#F4F1EA] rounded-xl space-y-2 text-xs text-[#52574E]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#1C1E1B]">
                  Rs. {subtotal.toLocaleString()}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#1C3F30]">
                  <span>Discount ({discountCode})</span>
                  <span className="tabular-nums font-medium">
                    - Rs. {discountAmount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span className="tabular-nums">
                  {freeShipping ? 'Complimentary' : `Rs. ${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1C1E1B] pt-2 border-t border-[#EAE6DF]">
                <span className="font-serif">Total Payable</span>
                <span className="tabular-nums">
                  Rs. {totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Submission Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 rounded-xl text-sm font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.99]"
            >
              {isSubmitting ? (
                <span>Generating Sacred Order...</span>
              ) : (
                <>
                  <span>
                    Confirm {paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : 'Online Payment'} Order · Rs. {totalAmount.toLocaleString()}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-[#7A8074] mt-2">
              By confirming, you agree to receive dispatch updates via phone/SMS &amp; email.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
