import React, { useState, useRef, useEffect } from "react";
import { Camera, Upload, Trash2, X, Check, Loader2, AlertCircle } from "lucide-react";
import { resolveAvatarUrl } from "../../services/profileApi";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const ProfileAvatar = ({
  avatar,
  name = "User",
  onUpload,
  onDelete,
  uploading = false,
}) => {
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [cacheBust, setCacheBust] = useState(Date.now());
  const fileInputRef = useRef(null);

  // Clean up object URLs when preview changes
  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleAvatarChange = (e) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type (JPG, JPEG, PNG, WEBP)
    const fileType = (file.type || "").toLowerCase();
    const fileName = (file.name || "").toLowerCase();
    const isAllowedExt = /\.(jpe?g|png|webp)$/i.test(fileName);
    const isAllowedMime = ALLOWED_TYPES.includes(fileType);

    if (!isAllowedMime && !isAllowedExt) {
      setErrorMsg("Please upload a JPG, PNG, or WEBP image under 5 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Validate size (5MB)
    if (file.size > MAX_FILE_SIZE) {
      setErrorMsg("Image file size exceeds the 5 MB limit.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedAvatarFile(file);
    setAvatarPreview(objectUrl);
  };

  const handleCancelPreview = () => {
    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarPreview(null);
    setSelectedAvatarFile(null);
    setErrorMsg("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveAvatar = async () => {
    if (!selectedAvatarFile) {
      setErrorMsg("No image file selected. Please choose a JPG, PNG, or WEBP image under 5 MB.");
      return;
    }
    if (!onUpload) return;

    // Debug logging verification
    console.log("SELECTED AVATAR FILE:", selectedAvatarFile);
    console.log("FILE NAME:", selectedAvatarFile?.name);
    console.log("FILE TYPE:", selectedAvatarFile?.type);
    console.log("FILE SIZE:", selectedAvatarFile?.size);

    try {
      setErrorMsg("");
      const formData = new FormData();
      formData.append("avatar", selectedAvatarFile);
      const res = await onUpload(formData);
      if (res?.success) {
        setCacheBust(Date.now());
        handleCancelPreview();
      } else {
        setErrorMsg(res?.message || "Unable to update profile image");
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Unable to update profile image");
    }
  };

  const handleDeleteAvatar = async () => {
    if (!onDelete) return;
    const confirmed = window.confirm("Are you sure you want to remove your profile photo and restore the default avatar?");
    if (!confirmed) return;

    try {
      setErrorMsg("");
      const res = await onDelete();
      if (res?.success) {
        setCacheBust(Date.now());
        handleCancelPreview();
      } else {
        setErrorMsg(res?.message || "Unable to remove profile image");
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Unable to remove profile image");
    }
  };

  const currentDisplaySrc = avatarPreview || (avatar ? resolveAvatarUrl(avatar, cacheBust) : null);
  const initials = name ? name.trim().charAt(0).toUpperCase() : "U";

  return (
    <div className="flex flex-col items-center sm:items-start space-y-3">
      {/* Avatar Display Container */}
      <div className="relative group">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden ring-4 ring-blue-500/20 dark:ring-blue-500/30 shadow-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center relative">
          {currentDisplaySrc ? (
            <img
              src={currentDisplaySrc}
              alt={name || "Profile"}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                // Defensive fallback if image fails to load
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span className="text-3xl font-extrabold text-white select-none">
              {initials}
            </span>
          )}

          {/* Uploading Overlay Spinner */}
          {uploading && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-10">
              <Loader2 className="w-7 h-7 text-blue-400 animate-spin" />
            </div>
          )}

          {/* Preview Tag Banner */}
          {avatarPreview && !uploading && (
            <div className="absolute top-1.5 left-1.5 right-1.5 bg-blue-600/90 backdrop-blur-xs text-[9px] font-bold text-white text-center py-0.5 rounded-lg shadow-sm">
              PREVIEW
            </div>
          )}
        </div>

        {/* Change Photo Camera Overlay Badge */}
        {!uploading && !avatarPreview && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Change profile photo"
            className="absolute -bottom-1 -right-1 p-2 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/30 border-2 border-white dark:border-slate-900 transition-transform active:scale-90"
          >
            <Camera className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleAvatarChange}
        className="hidden"
      />

      {/* Action Controls when Image is Previewed */}
      {avatarPreview ? (
        <div className="flex items-center space-x-2 animate-fade-in">
          <button
            type="button"
            disabled={uploading}
            onClick={handleSaveAvatar}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>Save Photo</span>
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={handleCancelPreview}
            className="inline-flex items-center space-x-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition-all"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 text-xs font-bold rounded-xl transition-all active:scale-95"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Change Photo</span>
          </button>

          {avatar && (
            <button
              type="button"
              onClick={handleDeleteAvatar}
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-xs font-semibold rounded-xl transition-colors"
              title="Remove profile image"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="p-2 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 text-[11px] text-red-600 dark:text-red-400 flex items-center space-x-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
