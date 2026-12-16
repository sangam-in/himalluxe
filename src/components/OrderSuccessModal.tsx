import React from 'react';
import { CheckCircle2, Printer, Compass, MessageCircle } from 'lucide-react';
import { Order } from '../types';
import { useEscapeKey } from '../utils/useEscapeKey';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onTrackOrder: (orderId: string) => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  onClose,
  onTrackOrder
}) => {
  useEscapeKey(Boolean(order), onClose);

  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const whatsappMessage = encodeURIComponent(
    `Namaste Himalluxe! I placed Order #${order.id} for Rs. ${order.totalAmount.toLocaleString()}.\n` +
    `Customer Name: ${order.customer.name}\n` +
    `Phone: ${order.customer.phone}\n` +
    `I would like to complete online payment. Please share Fonepay / QR / account info.`
  );
  const whatsappUrl = `https://wa.me/9779851122334?text=${whatsappMessage}`;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div 
        className="bg-[#FBF9F5] w-full max-w-2xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden my-6 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Celebration Banner */}
        <div className="bg-[#1C3F30] text-[#FBF9F5] p-8 text-center space-y-3">
          <div className="w-14 h-14 bg-[#FBF9F5]/10 rounded-full flex items-center justify-center mx-auto text-[#C89B53]">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="text-xs uppercase tracking-widest text-[#C89B53] font-semibold block">
            Dhanyabad · Order Confirmed
          </span>
          <h2 className="font-serif text-3xl font-normal">
            Your Himalayan Order is Received
          </h2>
          <p className="text-xs text-white/80 max-w-md mx-auto">
            Order <strong className="text-white font-mono">{order.id}</strong> has been logged into our Patan dispensary queue.
          </p>
        </div>

        {/* Printable Order Receipt */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[65vh] overflow-y-auto bg-white">
          
          {/* WhatsApp Online Payment Action Box */}
          {order.paymentMethod === 'online_payment' && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                <MessageCircle className="w-4 h-4 text-emerald-700" />
                <span>Online Payment via WhatsApp</span>
              </div>
              <p className="text-emerald-900/80 leading-relaxed text-[11px]">
                You selected Online Payment. Click below to chat directly with the business owner on WhatsApp to send payment proof or receive Fonepay / QR credentials.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#1C3F30] hover:bg-[#142C22] text-[#FBF9F5] rounded-lg font-medium text-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Redirect to WhatsApp Business Owner</span>
              </a>
            </div>
          )}

          {/* Order Details Header */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#F7F5F0] rounded-xl text-xs border border-[#EAE6DF]">
            <div>
              <span className="text-[#7A8074] block mb-0.5">Order Number</span>
              <span className="font-mono font-bold text-[#1C3F30]">{order.id}</span>
            </div>
            <div>
              <span className="text-[#7A8074] block mb-0.5">Order Date</span>
              <span className="font-medium text-[#1C1E1B]">
                {new Date(order.date).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-[#7A8074] block mb-0.5">Payment Method</span>
              <span className="font-medium text-[#1C1E1B] capitalize">
                {order.paymentMethod === 'online_payment' ? 'Online Payment (WhatsApp/QR)' : 'Cash on Delivery'}
              </span>
            </div>
            <div>
              <span className="text-[#7A8074] block mb-0.5">Delivery Status</span>
              <span className="font-medium text-[#1C3F30]">{order.status}</span>
            </div>
          </div>

          {/* Destination */}
          <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#EAE6DF] text-xs space-y-1">
            <span className="font-semibold text-[#1C3F30] block uppercase tracking-wider text-[11px]">
              Delivery Destination
            </span>
            <p className="font-medium text-[#1C1E1B]">{order.customer.name} · {order.customer.phone}</p>
            <p className="text-[#52574E]">{order.customer.address}, {order.customer.city}</p>
            {order.customer.notes && (
              <p className="text-[#7A8074] italic">Note: {order.customer.notes}</p>
            )}
          </div>

          {/* Itemized List */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074] block">
              Ordered Items
            </span>
            <div className="border border-[#EAE6DF] rounded-xl divide-y divide-[#EAE6DF] text-xs">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between">
                  <div>
                    <span className="font-medium text-[#1C1E1B]">{item.productName}</span>
                    <span className="text-[#7A8074] block text-[11px]">{item.variantName} (Qty: {item.quantity})</span>
                  </div>
                  <span className="font-semibold text-[#1C1E1B] tabular-nums">
                    Rs. {item.totalPrice.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Totals */}
          <div className="p-4 bg-[#F7F5F0] rounded-xl space-y-1.5 text-xs text-[#52574E]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#1C1E1B]">
                Rs. {order.subtotal.toLocaleString()}
              </span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#1C3F30]">
                <span>Promotional Discount ({order.discountCode})</span>
                <span className="tabular-nums font-medium">
                  - Rs. {order.discountAmount.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span className="tabular-nums">
                {order.shippingFee === 0 ? 'Complimentary' : `Rs. ${order.shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#1C1E1B] pt-2 border-t border-[#EAE6DF]">
              <span className="font-serif">Total Payable</span>
              <span className="tabular-nums">
                Rs. {order.totalAmount.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => onTrackOrder(order.id)}
              className="flex-1 py-3 px-4 rounded-xl text-xs font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] transition-colors flex items-center justify-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>Track Live Delivery Status</span>
            </button>

            <button
              onClick={handlePrint}
              className="py-3 px-4 rounded-xl text-xs font-medium text-[#1C3F30] border border-[#1C3F30]/30 hover:bg-[#1C3F30]/5 transition-colors flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>

            <button
              onClick={onClose}
              className="py-3 px-4 rounded-xl text-xs font-medium text-[#52574E] hover:text-[#1C1E1B] hover:bg-[#EAE6DF] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
