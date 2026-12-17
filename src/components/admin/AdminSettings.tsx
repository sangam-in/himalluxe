import React, { useState, useEffect } from 'react';
import { 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  Database, 
  Cloud, 
  Mail,
  RefreshCw, 
  UploadCloud, 
  AlertCircle, 
  Loader2, 
  Layers
} from 'lucide-react';
import { NotificationSettings, NotificationLog } from '../../types';
import { 
  fetchServerStatus, 
  testMongoConnection, 
  syncAllToMongoDB, 
  uploadImageToCloudinary, 
  testGmailNotification,
  ServerStatus 
} from '../../services/api';

interface AdminSettingsProps {
  settings: NotificationSettings;
  notifications: NotificationLog[];
  onSaveSettings: (settings: NotificationSettings) => void;
  onResetStore: () => void;
  onMarkAllRead: () => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  settings,
  notifications,
  onSaveSettings,
  onResetStore,
  onMarkAllRead
}) => {
  const [formData, setFormData] = useState<NotificationSettings>({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setFormData({ ...settings });
  }, [settings]);

  // MongoDB Atlas & Cloudinary states
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [mongoUriInput, setMongoUriInput] = useState('');
  const [isTestingMongo, setIsTestingMongo] = useState(false);
  const [mongoTestResult, setMongoTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncResult, setSyncResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isTestingCloudinary, setIsTestingCloudinary] = useState(false);
  const [cloudinaryTestResult, setCloudinaryTestResult] = useState<{ success: boolean; message: string; url?: string } | null>(null);
  const [isTestingGmail, setIsTestingGmail] = useState(false);
  const [gmailTestResult, setGmailTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const loadStatus = async () => {
    setIsLoadingStatus(true);
    try {
      const status = await fetchServerStatus();
      setServerStatus(status);
    } catch {
      // ignore
    } finally {
      setIsLoadingStatus(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleTestMongo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mongoUriInput.trim()) return;
    setIsTestingMongo(true);
    setMongoTestResult(null);
    try {
      const res = await testMongoConnection(mongoUriInput.trim());
      setMongoTestResult({ success: true, message: res.message });
      loadStatus();
    } catch (err: any) {
      setMongoTestResult({ success: false, message: err?.message || 'Connection failed' });
    } finally {
      setIsTestingMongo(false);
    }
  };

  const handleSyncToMongoDB = async () => {
    setIsSyncingAll(true);
    setSyncResult(null);
    try {
      const res = await syncAllToMongoDB();
      setSyncResult({ success: true, message: `${res.message} (${res.counts.products} products, ${res.counts.orders} orders)` });
      loadStatus();
    } catch (err: any) {
      setSyncResult({ success: false, message: err?.message || 'Sync failed' });
    } finally {
      setIsSyncingAll(false);
    }
  };

  const handleTestCloudinaryUpload = async () => {
    setIsTestingCloudinary(true);
    setCloudinaryTestResult(null);
    try {
      // 1x1 gold pixel sample to test Cloudinary API
      const sampleBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
      const res = await uploadImageToCloudinary(sampleBase64, 'himalluxe/test');
      if (res.success) {
        setCloudinaryTestResult({
          success: true,
          message: res.message || 'Cloudinary upload verified successfully!',
          url: res.url
        });
      } else {
        setCloudinaryTestResult({
          success: false,
          message: res.message || 'Upload did not complete'
        });
      }
      loadStatus();
    } catch (err: any) {
      setCloudinaryTestResult({
        success: false,
        message: err?.message || 'Cloudinary test failed'
      });
    } finally {
      setIsTestingCloudinary(false);
    }
  };

  const handleTestGmail = async () => {
    setIsTestingGmail(true);
    setGmailTestResult(null);
    try {
      const res = await testGmailNotification(formData.adminEmail);
      setGmailTestResult({ success: res.success, message: res.message });
      loadStatus();
    } catch (err: any) {
      setGmailTestResult({ success: false, message: err?.message || 'Gmail test failed' });
    } finally {
      setIsTestingGmail(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
          Dispensary Infrastructure &amp; Settings
        </h2>
        <p className="text-xs text-[#7A8074]">
          MongoDB Atlas data connection, Cloudinary media storage, customer dispatch automation, and inventory alerts
        </p>
      </div>

      {/* CLOUD DATA & MEDIA STORAGE HUB */}
      <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-[#EAE6DF] pb-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-[#1C3F30]" />
            <h3 className="font-serif text-lg font-medium text-[#1C3F30]">
              MongoDB Atlas &amp; Cloudinary Live Infrastructure
            </h3>
          </div>

          <button
            type="button"
            onClick={loadStatus}
            disabled={isLoadingStatus}
            className="px-3 py-1.5 text-xs font-medium text-[#1C3F30] bg-[#FBF9F5] border border-[#EAE6DF] hover:border-[#1C3F30] rounded-lg transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingStatus ? 'animate-spin' : ''}`} />
            <span>Check Live Status</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card 1: MongoDB Atlas */}
          <div className="p-5 rounded-xl border border-[#EAE6DF] bg-[#FBF9F5] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-700" />
                <span className="font-semibold text-xs text-[#1C3F30]">MongoDB Atlas Database</span>
              </div>
              <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                serverStatus?.mongodb?.connected 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : serverStatus?.mongodb?.state === 'connecting'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-gray-200 text-gray-700'
              }`}>
                {serverStatus?.mongodb?.connected ? 'Atlas Connected' : (serverStatus?.mongodb?.state || 'Checking...')}
              </span>
            </div>

            <div className="text-xs text-[#52574E] space-y-1.5 font-mono">
              <div className="flex justify-between border-b border-[#EAE6DF] pb-1">
                <span className="text-[#7A8074]">Database:</span>
                <span className="font-semibold text-[#1C1E1B]">{serverStatus?.mongodb?.database || 'himalluxe'}</span>
              </div>
              <div className="flex justify-between border-b border-[#EAE6DF] pb-1">
                <span className="text-[#7A8074]">Synced Products:</span>
                <span className="font-semibold text-[#1C1E1B]">{serverStatus?.mongodb?.productsCount ?? 0}</span>
              </div>
              <div className="flex justify-between border-b border-[#EAE6DF] pb-1">
                <span className="text-[#7A8074]">Customer Orders:</span>
                <span className="font-semibold text-[#1C1E1B]">{serverStatus?.mongodb?.ordersCount ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A8074]">Stock Logs:</span>
                <span className="font-semibold text-[#1C1E1B]">{serverStatus?.mongodb?.stockLogsCount ?? 0}</span>
              </div>
            </div>

            {/* Test connection form */}
            <form onSubmit={handleTestMongo} className="space-y-2 pt-2 border-t border-[#EAE6DF]">
              <label className="block text-[11px] font-medium text-[#52574E]">
                Connect / Test MongoDB Atlas Connection String
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={mongoUriInput}
                  onChange={(e) => setMongoUriInput(e.target.value)}
                  placeholder="mongodb+srv://user:pass@cluster.mongodb.net/himalluxe"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30] font-mono"
                />
                <button
                  type="submit"
                  disabled={isTestingMongo || !mongoUriInput.trim()}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#1C3F30] text-[#FBF9F5] rounded-lg hover:bg-[#142C22] disabled:opacity-50 transition-colors whitespace-nowrap flex items-center gap-1"
                >
                  {isTestingMongo && <Loader2 className="w-3 h-3 animate-spin" />}
                  <span>Connect</span>
                </button>
              </div>

              {mongoTestResult && (
                <p className={`text-[11px] font-medium flex items-center gap-1 ${
                  mongoTestResult.success ? 'text-emerald-700' : 'text-red-600'
                }`}>
                  {mongoTestResult.success ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {mongoTestResult.message}
                </p>
              )}

              {serverStatus?.mongodb?.message && !serverStatus.mongodb.connected && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed flex items-start gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">Network Access Requirement:</span>
                    <span>{serverStatus.mongodb.message}</span>
                  </div>
                </div>
              )}
            </form>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleSyncToMongoDB}
                disabled={isSyncingAll || !serverStatus?.mongodb?.connected}
                className="w-full py-2 text-xs font-semibold text-[#1C3F30] bg-white border border-[#1C3F30]/30 hover:border-[#1C3F30] rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                {isSyncingAll ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Syncing Store Data to MongoDB Atlas...</span>
                  </>
                ) : (
                  <>
                    <Layers className="w-3.5 h-3.5" />
                    <span>Push Current Catalog &amp; Logs to Atlas</span>
                  </>
                )}
              </button>

              {syncResult && (
                <p className={`text-[11px] font-medium mt-2 flex items-center gap-1 ${
                  syncResult.success ? 'text-emerald-700' : 'text-red-600'
                }`}>
                  {syncResult.success ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {syncResult.message}
                </p>
              )}
            </div>
          </div>

          {/* Card 2: Cloudinary Media Storage */}
          <div className="p-5 rounded-xl border border-[#EAE6DF] bg-[#FBF9F5] space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-sky-600" />
                  <span className="font-semibold text-xs text-[#1C3F30]">Cloudinary Image CDN</span>
                </div>
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                  serverStatus?.cloudinary?.configured 
                    ? 'bg-sky-100 text-sky-800' 
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {serverStatus?.cloudinary?.configured ? 'Cloudinary Active' : 'Setup Required'}
                </span>
              </div>

              <div className="text-xs text-[#52574E] space-y-1.5 font-mono">
                <div className="flex justify-between border-b border-[#EAE6DF] pb-1">
                  <span className="text-[#7A8074]">Cloud Name:</span>
                  <span className="font-semibold text-[#1C1E1B]">{serverStatus?.cloudinary?.cloudName || 'Not Set'}</span>
                </div>
                <div className="flex justify-between border-b border-[#EAE6DF] pb-1">
                  <span className="text-[#7A8074]">Storage Target:</span>
                  <span className="font-semibold text-[#1C1E1B]">himalluxe/products</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A8074]">Optimization:</span>
                  <span className="font-semibold text-[#1C1E1B]">f_auto, q_auto</span>
                </div>
              </div>

              <p className="text-[11px] text-[#6B7065] leading-relaxed">
                Whenever you add or modify a botanical item in the <strong>Catalog</strong>, you can directly upload product images. The server streams them to your Cloudinary bucket and stores the CDN URL in MongoDB Atlas.
              </p>

              {/* Environment Variable Names */}
              <div className="p-3 bg-white rounded-lg border border-[#EAE6DF] space-y-1 text-[11px] font-mono text-[#52574E]">
                <div className="text-[10px] font-sans font-semibold text-[#7A8074] uppercase">Required Environment Variables:</div>
                <div>CLOUDINARY_CLOUD_NAME</div>
                <div>CLOUDINARY_API_KEY</div>
                <div>CLOUDINARY_API_SECRET</div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#EAE6DF] space-y-2">
              <button
                type="button"
                onClick={handleTestCloudinaryUpload}
                disabled={isTestingCloudinary}
                className="w-full py-2 text-xs font-semibold text-sky-800 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                {isTestingCloudinary ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Testing Cloudinary API...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Run Cloudinary Connection Test</span>
                  </>
                )}
              </button>

              {cloudinaryTestResult && (
                <div className={`p-2.5 rounded-lg text-[11px] ${
                  cloudinaryTestResult.success ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}>
                  <p className="font-medium flex items-center gap-1">
                    {cloudinaryTestResult.success ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    {cloudinaryTestResult.message}
                  </p>
                  {cloudinaryTestResult.url && (
                    <a 
                      href={cloudinaryTestResult.url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-[10px] text-sky-700 underline truncate block mt-1"
                    >
                      {cloudinaryTestResult.url}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Card 3: Gmail Order Notifications */}
        <div className="p-5 rounded-xl border border-[#EAE6DF] bg-[#FBF9F5] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#1C3F30]" />
              <span className="font-semibold text-xs text-[#1C3F30]">Gmail Order Notifications (Free SMTP)</span>
              <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                serverStatus?.gmail?.configured ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {serverStatus?.gmail?.configured ? 'Gmail Active' : 'Setup Required'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleTestGmail}
              disabled={isTestingGmail}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#1C3F30] bg-white border border-[#1C3F30]/30 hover:border-[#1C3F30] rounded-lg transition-colors flex items-center gap-1.5 w-fit"
            >
              {isTestingGmail ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
              <span>{isTestingGmail ? 'Sending Test...' : 'Send Test Gmail Alert'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#52574E]">
            <div className="p-3 bg-white rounded-lg border border-[#EAE6DF] font-mono space-y-1">
              <div className="text-[10px] font-sans font-semibold text-[#7A8074] uppercase">Required Environment Variables:</div>
              <div>GMAIL_USER</div>
              <div>GMAIL_APP_PASSWORD</div>
              <div>ADMIN_NOTIFY_EMAIL (optional)</div>
            </div>
            <div className="p-3 bg-white rounded-lg border border-[#EAE6DF] space-y-1 text-[11px]">
              <div className="font-semibold text-[#1C3F30]">Active Configuration</div>
              <div>Sender: <span className="font-mono">{serverStatus?.gmail?.senderEmail || 'Not configured'}</span></div>
              <div>Owner Alert Target: <span className="font-mono">{serverStatus?.gmail?.notifyEmail || formData.adminEmail}</span></div>
            </div>
          </div>

          {gmailTestResult && (
            <p className={`text-[11px] font-medium flex items-center gap-1 ${
              gmailTestResult.success ? 'text-emerald-700' : 'text-red-600'
            }`}>
              {gmailTestResult.success ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {gmailTestResult.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-3">
            <h3 className="font-serif text-lg font-medium text-[#1C3F30]">
              Notification Automation Modes
            </h3>
            {savedSuccess && (
              <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Preferences saved!
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 text-xs">
            
            {/* Automatic vs Manual Notification Toggles */}
            <div className="space-y-4">
              <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#EAE6DF] space-y-3">
                <span className="font-semibold text-[#1C3F30] block">
                  Customer Dispatch Automation
                </span>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.autoOrderConfirm}
                    onChange={(e) => setFormData({ ...formData, autoOrderConfirm: e.target.checked })}
                    className="mt-0.5 rounded text-[#1C3F30]"
                  />
                  <div>
                    <span className="font-medium text-[#1C1E1B] block">
                      Automatic Order Confirmation Dispatch
                    </span>
                    <span className="text-[#7A8074] text-[11px]">
                      Instantly confirm order receipt to customer via SMS / simulated email upon submission.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.autoStatusUpdates}
                    onChange={(e) => setFormData({ ...formData, autoStatusUpdates: e.target.checked })}
                    className="mt-0.5 rounded text-[#1C3F30]"
                  />
                  <div>
                    <span className="font-medium text-[#1C1E1B] block">
                      Automatic Status Milestones
                    </span>
                    <span className="text-[#7A8074] text-[11px]">
                      Send automated notification whenever status shifts to Processing, Out for Delivery, or Delivered.
                    </span>
                  </div>
                </label>
              </div>

              <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#EAE6DF] space-y-3">
                <span className="font-semibold text-[#1C3F30] block">
                  Owner Alerts &amp; Safety Limits
                </span>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.notifyOnNewOrder}
                    onChange={(e) => setFormData({ ...formData, notifyOnNewOrder: e.target.checked })}
                    className="mt-0.5 rounded text-[#1C3F30]"
                  />
                  <div>
                    <span className="font-medium text-[#1C1E1B] block">
                      Notify Owner on New Customer Orders
                    </span>
                    <span className="text-[#7A8074] text-[11px]">
                      Generate high-priority notifications in admin header whenever a cart order is completed.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.autoStockAlert}
                    onChange={(e) => setFormData({ ...formData, autoStockAlert: e.target.checked })}
                    className="mt-0.5 rounded text-[#1C3F30]"
                  />
                  <div>
                    <span className="font-medium text-[#1C1E1B] block">
                      Automatic Low-Stock Threshold Alarms
                    </span>
                    <span className="text-[#7A8074] text-[11px]">
                      Trigger inventory warning banner when jars drop to or below safety thresholds.
                    </span>
                  </div>
                </label>
              </div>

              {/* Owner Contacts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#52574E] mb-1">
                    Owner Notification Email
                  </label>
                  <input
                    type="email"
                    value={formData.adminEmail}
                    onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#52574E] mb-1">
                    Owner SMS Alert Hotline
                  </label>
                  <input
                    type="tel"
                    value={formData.adminPhone}
                    onChange={(e) => setFormData({ ...formData, adminPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="py-2.5 px-5 bg-[#1C3F30] hover:bg-[#142C22] text-[#FBF9F5] font-semibold rounded-lg transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save System Settings</span>
            </button>
          </form>

          {/* Reset Store Section */}
          <div className="pt-6 border-t border-[#EAE6DF] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="font-semibold text-red-700 block text-xs">
                Reset Demo Store Data
              </span>
              <span className="text-[#7A8074] text-[11px]">
                Restores original authentic Himalayan products, inventory levels, sample orders, and FAQs.
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all Himalluxe store database state to original demo seeds?')) {
                  onResetStore();
                }
              }}
              className="px-3.5 py-1.5 text-xs text-red-700 hover:text-white border border-red-300 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Database</span>
            </button>
          </div>
        </div>

        {/* Right Column: Full Notification Activity Log (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-3">
            <div>
              <h3 className="font-serif text-lg font-medium text-[#1C3F30]">
                Event Notification Feed
              </h3>
              <span className="text-[11px] text-[#7A8074]">Audit trail of orders &amp; stock alerts</span>
            </div>

            <button
              onClick={onMarkAllRead}
              className="text-xs text-[#1C3F30] hover:underline font-medium"
            >
              Mark All Read
            </button>
          </div>

          <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-1">
            {notifications.length === 0 ? (
              <div className="text-center py-8 text-[#7A8074] text-xs">No notifications logged.</div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3.5 rounded-xl border text-xs space-y-1 transition-colors ${
                    notif.read ? 'bg-[#FBF9F5] border-[#EAE6DF]' : 'bg-amber-50/60 border-amber-200 ring-1 ring-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1C3F30]">{notif.title}</span>
                    <span className="text-[10px] text-[#7A8074] font-mono">
                      {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[#52574E] text-[11px] leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="text-[10px] font-mono text-[#7A8074] uppercase block pt-0.5">
                    Category: {notif.type}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
