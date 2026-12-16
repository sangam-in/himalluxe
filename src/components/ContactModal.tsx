import React, { useState } from 'react';
import { X, Send, Phone, Mail, MapPin, CheckCircle2, MessageSquare } from 'lucide-react';
import { createNotification } from '../services/store';
import { useEscapeKey } from '../utils/useEscapeKey';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState('Product Sourcing & Dosage Consultation');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) return;

    createNotification({
      title: `Inquiry from ${name}`,
      message: `Subject: ${subject}. Contact: ${contact}. Message: "${message}"`,
      type: 'customer'
    });

    setSubmitted(true);
    setTimeout(() => {
      setName('');
      setContact('');
      setMessage('');
    }, 1000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div 
        className="bg-[#FBF9F5] w-full max-w-2xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden my-6 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE6DF] bg-white">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#1C3F30]" />
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1C3F30]">
              Contact Himalluxe Dispensary
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#52574E] hover:text-[#1C1E1B] hover:bg-[#F4F1EA] transition-colors"
            aria-label="Close contact dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 bg-white rounded-xl border border-[#EAE6DF] flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[#1C3F30] font-semibold">
                <Phone className="w-3.5 h-3.5" />
                <span>Direct Hotline</span>
              </div>
              <span className="font-mono text-[#52574E]">+977 9851122334</span>
              <span className="text-[10px] text-[#7A8074]">WhatsApp available</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#EAE6DF] flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[#1C3F30] font-semibold">
                <Mail className="w-3.5 h-3.5" />
                <span>Concierge Email</span>
              </div>
              <span className="font-mono text-[#52574E] truncate">apothecary@himalluxe.com</span>
              <span className="text-[10px] text-[#7A8074]">24-hr response</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#EAE6DF] flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[#1C3F30] font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>Dispensary</span>
              </div>
              <span className="text-[#52574E]">Sanepa, Lalitpur</span>
              <span className="text-[10px] text-[#7A8074]">Kathmandu Valley, Nepal</span>
            </div>
          </div>

          {/* Form */}
          {submitted ? (
            <div className="p-8 bg-white rounded-xl border border-[#EAE6DF] text-center space-y-3">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl text-[#1C3F30]">Dhanyabad for Reaching Out</h3>
              <p className="text-xs text-[#52574E] max-w-sm mx-auto">
                Your message has been registered in our dispensary owner logs. We will contact you shortly via phone or email.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-3 px-4 py-2 text-xs font-semibold text-[#1C3F30] border border-[#1C3F30]/30 rounded-lg hover:bg-[#1C3F30]/5"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl border border-[#EAE6DF]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Suman Thapa"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Phone / Email *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+977 98XXXXXXXX or email"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52574E] mb-1">
                  Topic of Consultation
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                >
                  <option value="Product Sourcing & Dosage Consultation">Product Sourcing &amp; Dosage Consultation</option>
                  <option value="Order Tracking & Expedited Dispatch">Order Tracking &amp; Expedited Dispatch</option>
                  <option value="Bulk / Wholesale Botanical Order">Bulk / Wholesale Botanical Order</option>
                  <option value="Ayurvedic Practitioner Partnership">Ayurvedic Practitioner Partnership</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52574E] mb-1">
                  Your Inquiry / Message *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="How may our herbalists assist you today?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-lg text-xs font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Transmit Message to Dispensary</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
