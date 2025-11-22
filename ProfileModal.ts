import React from 'react';
import { X, CheckCircle, Bell, BellOff, Camera } from 'lucide-react';
import { User } from '../../types';
import Avatar from '../Avatar';
import { validateName, validateBio, validateUrl } from '../../utils/validation';

interface ProfileModalProps {
  user: User | null;
  form: Partial<User>;
  onChange: (updates: Partial<User>) => void;
  onSave: () => void;
  onClose: () => void;
  notificationsEnabled: boolean;
  onNotificationsToggle: (enabled: boolean) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({
  user,
  form,
  onChange,
  onSave,
  onClose,
  notificationsEnabled,
  onNotificationsToggle
}) => {
  const handleSave = () => {
    const nameValidation = validateName(form.name || '');
    if (!nameValidation.valid) {
      alert(nameValidation.error);
      return;
    }

    const bioValidation = validateBio(form.bio || '');
    if (!bioValidation.valid) {
      alert(bioValidation.error);
      return;
    }

    if (form.pic) {
      const urlValidation = validateUrl(form.pic);
      if (!urlValidation.valid) {
        alert(urlValidation.error);
        return;
      }
    }

    onSave();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 rounded-3xl border border-white/20 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-bold text-xl">Your Profile</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Avatar Section */}
          <div className="text-center">
            <Avatar 
              src={form.pic} 
              name={form.name || 'U'} 
              size={80} 
            />
            <input
              value={form.pic || ''}
              onChange={(e) => onChange({ pic: e.target.value })}
              placeholder="Profile image URL"
              className="mt-3 w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm placeholder-white/30 focus:outline-none focus:border-violet-500 transition-colors"
            />
            <p className="text-xs text-white/40 mt-1">
              Paste a direct image link
            </p>
          </div>

          {/* Basic Info */}
          <div>
            <label className="block text-sm font-medium text-white/60 mb-2">
              Display Name *
            </label>
            <input
              value={form.name || ''}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="Your public name"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm placeholder-white/30 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/60 mb-2">
              Bio
            </label>
            <textarea
              value={form.bio || ''}
              onChange={(e) => onChange({ bio: e.target.value })}
              placeholder="Tell everyone about yourself..."
              rows={3}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm placeholder-white/30 focus:outline-none focus:border-violet-500 transition-colors resize-none"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-white/60 mb-2">
              Status
            </label>
            <div className="grid grid-cols-2 gap-3">
              {['online', 'offline'].map((statusOption) => (
                <button
                  key={statusOption}
                  onClick={() => onChange({ status: statusOption as 'online' | 'offline' })}
                  className={`p-3 rounded-xl border text-sm flex items-center justify-center gap-3 transition-all ${
                    form.status === statusOption
                      ? statusOption === 'online'
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                        : 'border-gray-500 bg-gray-500/20 text-gray-400'
                      : 'border-white/10 bg-white/5 text-white/60 hover:border-white/20'
                  }`}
                >
                  <div
                    className={`w-3 h-3 rounded-full ${
                      statusOption === 'online' ? 'bg-emerald-500' : 'bg-gray-500'
                    }`}
                  />
                  {statusOption.charAt(0).toUpperCase() + statusOption.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Social Links */}
          <div className="border-t border-white/10 pt-4">
            <label className="block text-sm font-medium text-white/60 mb-3">
              Social Links (Optional)
            </label>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-pink-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-pink-400 text-xs font-bold">IG</span>
                </div>
                <input
                  value={form.instagram || ''}
                  onChange={(e) => onChange({ instagram: e.target.value })}
                  placeholder="Instagram username"
                  className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm placeholder-white/30 focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-indigo-400 text-xs font-bold">DC</span>
                </div>
                <input
                  value={form.discord || ''}
                  onChange={(e) => onChange({ discord: e.target.value })}
                  placeholder="Discord username"
                  className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm placeholder-white/30 focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-yellow-400 text-xs font-bold">SC</span>
                </div>
                <input
                  value={form.snapchat || ''}
                  onChange={(e) => onChange({ snapchat: e.target.value })}
                  placeholder="Snapchat username"
                  className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm placeholder-white/30 focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="border-t border-white/10 pt-4">
            <label className="block text-sm font-medium text-white/60 mb-3">
              Settings
            </label>
            <div className="space-y-3">
              <button
                onClick={() => onNotificationsToggle(!notificationsEnabled)}
                className="w-full flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10 hover:border-white/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {notificationsEnabled ? (
                    <Bell className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <BellOff className="w-4 h-4 text-gray-400" />
                  )}
                  <span>Push Notifications</span>
                </div>
                <div
                  className={`w-10 h-6 rounded-full transition-colors ${
                    notificationsEnabled ? 'bg-emerald-500' : 'bg-gray-600'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full transition-transform ${
                      notificationsEnabled ? 'translate-x-5' : 'translate-x-1'
                    } mt-1`}
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:from-violet-700 hover:to-fuchsia-700 transition-all mt-4"
          >
            <CheckCircle className="w-4 h-4" />
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;