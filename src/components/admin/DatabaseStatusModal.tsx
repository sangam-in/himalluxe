import React, { useState, useEffect } from 'react';
import { Database, Cloud, CheckCircle2, AlertTriangle, RefreshCw, X, Server, ExternalLink, Key } from 'lucide-react';
import { fetchSystemStatus, reconnectMongo, SystemStatus } from '../../services/api';

interface DatabaseStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatabaseStatusModal: React.FC<DatabaseStatusModalProps> = ({ isOpen, onClose }) => {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);

  const loadStatus = async () => {
    setLoading(true);
    const data = await fetchSystemStatus();
    setStatus(data);
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      loadStatus();
    }
  }, [isOpen]);

  const handleTestReconnect = async () => {
    setReconnecting(true);
    await reconnectMongo();
    await loadStatus();
    setReconnecting(false);
  };

  if (!isOpen) return null;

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
        <div className="px-6 py-4 border-b border-[#EAE6DF] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#1C3F30]/10 text-[#1C3F30]">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-[#1C3F30]">
                Cloud Infrastructure &amp; Services
              </h3>
              <p className="text-xs text-[#7A8074]">
                MongoDB Atlas (Cluster Storage) &amp; Cloudinary (Image CDN)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#7A8074] hover:text-[#1C1E1B] hover:bg-[#F4F1EA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Section 1: MongoDB Atlas */}
          <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${status?.mongo.connected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#1C1E1B]">MongoDB Atlas</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                      status?.mongo.connected 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {status?.mongo.connected ? 'Live Connected' : 'Local Fallback Active'}
                    </span>
                  </div>
                  <p className="text-xs text-[#7A8074] mt-0.5">
                    {status?.mongo.connected 
                      ? `Syncing products, orders, and inventory changes directly to database: ${status.mongo.databaseName}`
                      : 'Changes save to local store. Connect your MongoDB Atlas URI in .env to sync with your cloud cluster.'}
                  </p>
                </div>
              </div>

              <button
                onClick={handleTestReconnect}
                disabled={reconnecting}
                className="px-3 py-1.5 text-xs font-medium text-[#1C3F30] border border-[#1C3F30]/30 hover:border-[#1C3F30] rounded-lg transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${reconnecting ? 'animate-spin' : ''}`} />
                <span>{reconnecting ? 'Connecting...' : 'Test Connection'}</span>
              </button>
            </div>

            {status?.mongo.activeUriMasked && (
              <div className="text-xs font-mono bg-[#F7F5F0] p-2.5 rounded-lg border border-[#EAE6DF] text-[#52574E] break-all">
                Connected URI: {status.mongo.activeUriMasked}
              </div>
            )}

            {!status?.mongo.connected && (
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-2">
                <div className="font-semibold flex items-center gap-1.5 text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>MongoDB Atlas Connection Checklist:</span>
                </div>
                <div className="space-y-1.5 text-[11px] leading-relaxed">
                  <div className="p-2 bg-white rounded-lg border border-amber-200">
                    <p className="font-semibold text-amber-950">
                      Step 1. Network Access (Crucial):
                    </p>
                    <p className="text-[#52574E] mt-0.5">
                      In MongoDB Atlas &rarr; <strong>Network Access</strong> &rarr; Click <strong>"Add IP Address"</strong> &rarr; Choose <strong>"Allow Access from Anywhere"</strong> (<code className="bg-amber-50 px-1 py-0.5 rounded text-amber-900 font-bold">0.0.0.0/0</code>).
                    </p>
                    <p className="text-[#7A8074] text-[10px] mt-0.5">
                      Without this setting, Atlas automatically rejects cloud TLS connections with SSL Alert 80.
                    </p>
                  </div>

                  <p className="font-semibold text-amber-950 pt-1">
                    Step 2. Connection String:
                  </p>
                  <p className="text-[#52574E]">
                    In MongoDB Atlas Dashboard, copy your connection string and add it to your <strong>.env</strong> file:
                  </p>
                  <code className="block p-2 bg-white rounded border border-amber-200 font-mono text-[10px] text-amber-950 overflow-x-auto">
                    MONGODB_URI="mongodb+srv://&lt;username&gt;:&lt;password&gt;@cluster0.mongodb.net/himalluxe?retryWrites=true&amp;w=majority"
                  </code>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Cloudinary Image Storage */}
          <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${status?.cloudinary.configured ? 'bg-sky-50 text-sky-700' : 'bg-amber-50 text-amber-700'}`}>
                  <Cloud className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#1C1E1B]">Cloudinary Image Storage</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                      status?.cloudinary.configured 
                        ? 'bg-sky-100 text-sky-800' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {status?.cloudinary.configured ? 'Cloud CDN Active' : 'Setup Required'}
                    </span>
                  </div>
                  <p className="text-xs text-[#7A8074] mt-0.5">
                    {status?.cloudinary.configured 
                      ? `Connected to cloud: ${status.cloudinary.cloudName}. Product images uploaded in Admin Inventory are hosted on Cloudinary.`
                      : 'Add your Cloudinary credentials in .env to upload & store botanical photos directly.'}
                  </p>
                </div>
              </div>
            </div>

            {!status?.cloudinary.configured ? (
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900 space-y-1.5">
                <div className="font-semibold flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-amber-600" />
                  <span>Cloudinary Environment Variables:</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Sign in to your free Cloudinary account (<a href="https://console.cloudinary.com" target="_blank" rel="noreferrer" className="underline font-medium">console.cloudinary.com</a>) and configure in <strong>.env</strong>:
                </p>
                <pre className="p-2 bg-white rounded border border-amber-200 font-mono text-[10px] text-amber-950 overflow-x-auto">
{`CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"`}
                </pre>
              </div>
            ) : (
              <div className="p-3 bg-sky-50 rounded-lg border border-sky-200 text-xs text-sky-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
                <span>Cloudinary image service is active. Photos uploaded in the inventory or catalog are instantly optimized and delivered via global CDN.</span>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F4F1EA] border-t border-[#EAE6DF] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#1C3F30] text-[#FBF9F5] hover:bg-[#142C22] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
