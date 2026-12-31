import React, { useState, useEffect } from 'react';
import { X, Shuffle, Upload, Trash2, Sparkles, Camera, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../services/userService';
import { AVATAR_STYLES, AVATAR_BG_COLORS, buildDicebearUrl } from '../utils/avatar';

const RANDOM_WORDS = ['nova', 'cedar', 'cobalt', 'solstice', 'atlas', 'tempo', 'orbit', 'meadow', 'prism', 'spark'];

const AvatarCustomizerModal = ({ isOpen, onClose, user, onUpdated }) => {
  const [tab, setTab] = useState(user?.profilePicture ? 'photo' : 'avatar');
  const [style, setStyle] = useState(user?.avatar?.style || 'avataaars');
  const [seed, setSeed] = useState(user?.avatar?.seed || user?.fullname?.firstname || 'User');
  const [backgroundColor, setBackgroundColor] = useState(user?.avatar?.backgroundColor || '');
  const [savingAvatar, setSavingAvatar] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    setTab(user?.profilePicture ? 'photo' : 'avatar');
    setStyle(user?.avatar?.style || 'avataaars');
    setSeed(user?.avatar?.seed || user?.fullname?.firstname || 'User');
    setBackgroundColor(user?.avatar?.backgroundColor || '');
    setSelectedFile(null);
    setPreviewUrl(null);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, user, onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const avatarPreviewUrl = buildDicebearUrl({ style, seed, backgroundColor });

  const handleRandomize = () => {
    const word = RANDOM_WORDS[Math.floor(Math.random() * RANDOM_WORDS.length)];
    const num = Math.floor(100 + Math.random() * 900);
    setSeed(`${word}-${num}`);
  };

  const handleSaveAvatar = async (e) => {
    e.preventDefault();
    setSavingAvatar(true);
    try {
      const res = await userService.updateProfile({
        avatar: {
          style,
          seed: seed.trim() || user?.fullname?.firstname || 'User',
          backgroundColor,
        },
        profilePicture: '',
      });
      if (res.data?.user) {
        onUpdated(res.data.user);
      }
      toast.success('Avatar updated');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save avatar');
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, or WebP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile picture must be under 5MB');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);
      const res = await userService.uploadProfilePicture(formData);
      if (res.data?.user) {
        onUpdated(res.data.user);
      }
      toast.success('Profile picture uploaded');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload profile picture');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    setRemovingPhoto(true);
    try {
      const res = await userService.deleteProfilePicture();
      if (res.data?.user) {
        onUpdated(res.data.user);
      }
      setSelectedFile(null);
      setPreviewUrl(null);
      setTab('avatar');
      toast.success('Profile picture removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove profile picture');
    } finally {
      setRemovingPhoto(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="z-[300] ui-card w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F6F7F9]">
          <h2 id="avatar-modal-title" className="heading-h2 text-base text-[#111827]">
            Customize avatar & photo
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 p-1 bg-[#EEF1F6] rounded-lg" role="tablist" aria-label="Avatar source">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'avatar'}
              onClick={() => setTab('avatar')}
              className={`py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'avatar' ? 'bg-white text-[#111827] shadow-xs' : 'text-[#475569] hover:text-[#111827]'
              }`}
            >
              <Sparkles size={14} className={tab === 'avatar' ? 'text-[#1D4ED8]' : ''} />
              <span>Customize avatar</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'photo'}
              onClick={() => setTab('photo')}
              className={`py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'photo' ? 'bg-white text-[#111827] shadow-xs' : 'text-[#475569] hover:text-[#111827]'
              }`}
            >
              <Camera size={14} className={tab === 'photo' ? 'text-[#1D4ED8]' : ''} />
              <span>Upload photo</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {tab === 'avatar' ? (
            <form onSubmit={handleSaveAvatar} className="space-y-5">
              {/* Live Preview + Randomize */}
              <div className="flex items-center gap-5 p-4 rounded-xl bg-[#F6F7F9]">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white border border-[#E2E8F0] shrink-0">
                  <img src={avatarPreviewUrl} alt="Avatar preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="input-group">
                    <label htmlFor="avatar-seed-input" className="input-label text-xs">
                      Avatar seed
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="avatar-seed-input"
                        type="text"
                        value={seed}
                        onChange={(e) => setSeed(e.target.value)}
                        maxLength={64}
                        placeholder="Type any word or name..."
                        className="input-field py-1.5 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleRandomize}
                        className="btn btn-secondary min-h-[34px] px-3 text-xs shrink-0"
                        aria-label="Randomize avatar"
                      >
                        <Shuffle size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Style Grid */}
              <div>
                <span className="input-label text-xs block mb-2">Style</span>
                <div className="grid grid-cols-4 gap-2">
                  {AVATAR_STYLES.map((item) => {
                    const active = style === item.id;
                    const thumbUrl = buildDicebearUrl({ style: item.id, seed, backgroundColor });
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setStyle(item.id)}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1D4ED8] bg-[#EFF4FF] text-[#1E40AF]'
                            : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F6F7F9]">
                          <img src={thumbUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[11px] font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background Swatches */}
              <div>
                <span className="input-label text-xs block mb-2">Background</span>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_BG_COLORS.map((swatch) => {
                    const active = backgroundColor === swatch.hex;
                    return (
                      <button
                        key={swatch.label}
                        type="button"
                        onClick={() => setBackgroundColor(swatch.hex)}
                        aria-label={swatch.label}
                        title={swatch.label}
                        style={swatch.hex ? { backgroundColor: `#${swatch.hex}` } : undefined}
                        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-transform cursor-pointer ${
                          !swatch.hex ? 'bg-white' : ''
                        } ${
                          active
                            ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/30 scale-105'
                            : 'border-[#CBD5E1] hover:scale-105'
                        }`}
                      >
                        {active && <Check size={14} className="text-[#1D4ED8]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={onClose} className="flex-1 btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={savingAvatar} className="flex-1 btn btn-primary">
                  {savingAvatar ? 'Saving...' : 'Save avatar'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleUploadPhoto} className="space-y-5">
              {/* Current / Selected Photo Preview */}
              <div className="flex flex-col items-center gap-3 p-5 rounded-xl bg-[#F6F7F9]">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white border border-[#E2E8F0]">
                  <img
                    src={previewUrl || user?.profilePicture || avatarPreviewUrl}
                    alt="Profile picture preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-[#5B687D]">
                  {previewUrl
                    ? selectedFile?.name
                    : user?.profilePicture
                    ? 'Current profile picture'
                    : 'No custom photo uploaded yet'}
                </p>
              </div>

              {/* File Picker */}
              <label
                htmlFor="profile-photo-upload"
                className="border-2 border-dashed border-[#CBD5E1] hover:border-[#1D4ED8] rounded-xl p-6 flex flex-col items-center justify-center gap-2 bg-white hover:bg-[#EFF4FF]/40 cursor-pointer transition-colors"
              >
                <input
                  id="profile-photo-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-10 h-10 rounded-lg bg-[#EFF4FF] text-[#1D4ED8] flex items-center justify-center">
                  <Upload size={18} />
                </div>
                <p className="text-sm font-medium text-[#111827]">Choose a photo from your device</p>
                <p className="text-xs text-[#5B687D]">PNG, JPG, or WebP · max 5MB</p>
              </label>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                {user?.profilePicture && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={removingPhoto}
                    className="btn btn-danger-outline text-xs sm:w-auto"
                  >
                    <Trash2 size={14} />
                    <span>{removingPhoto ? 'Removing...' : 'Remove photo'}</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!selectedFile || uploadingPhoto}
                  className="flex-1 btn btn-primary"
                >
                  {uploadingPhoto ? 'Uploading...' : 'Upload photo'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvatarCustomizerModal;
