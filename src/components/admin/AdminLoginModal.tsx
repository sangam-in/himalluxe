import React, { useState } from 'react';
import { Lock, ShieldCheck, ArrowRight, X } from 'lucide-react';
import { setAdminAuthenticated } from '../../services/store';
import { useEscapeKey } from '../../utils/useEscapeKey';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Default pass is admin123 or himalluxe
    if (password === 'admin123' || password === 'himalluxe' || password === 'admin') {
      setAdminAuthenticated(true);
      onLoginSuccess();
    } else {
      setError('Incorrect owner passcode. Use "admin123" for demo access.');
    }
  };

  const handleQuickDemoAccess = () => {
    setAdminAuthenticated(true);
    onLoginSuccess();
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-[#FBF9F5] w-full max-w-md rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C89B53]">
            <ShieldCheck className="w-4 h-4 text-[#1C3F30]" />
            <span>Himalluxe Owner Gateway</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#7A8074] hover:text-[#1C1E1B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
            Dispensary Authorization
          </h2>
          <p className="text-xs text-[#52574E] leading-relaxed">
            Please enter your administrator passkey to access product inventory, customer manifests, and fulfillment queues.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#52574E] mb-1">
              Owner Passcode
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#7A8074] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Enter passcode (default: admin123)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-[#EAE6DF] rounded-xl focus:outline-none focus:border-[#1C3F30]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl text-xs font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] transition-colors flex items-center justify-center gap-2 shadow-xs"
          >
            <span>Authenticate Session</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-[#EAE6DF] flex items-center justify-between text-xs">
          <span className="text-[#7A8074]">Owner Demo Credential:</span>
          <button
            type="button"
            onClick={handleQuickDemoAccess}
            className="px-2.5 py-1 text-xs font-mono font-medium text-[#1C3F30] bg-[#1C3F30]/10 hover:bg-[#1C3F30]/20 rounded-md transition-colors"
          >
            One-Click Unlock (admin123)
          </button>
        </div>
      </div>
    </div>
  );
};
