import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { profileApi } from "../services/profileApi";
import { ProfileHeader } from "../components/Profile/ProfileHeader";
import { EditProfileForm } from "../components/Profile/EditProfileForm";
import { ChangePasswordForm } from "../components/Profile/ChangePasswordForm";
import { AccountOverview } from "../components/Profile/AccountOverview";
import { ProfileSkeleton } from "../components/Profile/ProfileSkeleton";
import { ProfileError } from "../components/Profile/ProfileError";

export const Profile = () => {
  const { user: authUser, updateProfileData } = useAuth();
  const [userProfile, setUserProfile] = useState(authUser || null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Fetch full profile and calculated statistics concurrently
  const loadProfileData = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError(null);

      // Run profile and statistics requests in parallel with safe error isolation
      const [profileRes, statsRes] = await Promise.allSettled([
        profileApi.getProfile(),
        profileApi.getProfileStatistics(),
      ]);

      if (profileRes.status === "fulfilled" && profileRes.value.data?.success) {
        const fetchedUser = profileRes.value.data.data?.user || {};
        setUserProfile(fetchedUser);
        if (profileRes.value.data.data?.stats) {
          setStats(profileRes.value.data.data.stats);
        }
      } else if (authUser) {
        // Fallback to auth context if API response failed but auth user exists
        setUserProfile(authUser);
      }

      if (statsRes.status === "fulfilled" && statsRes.value.data?.success) {
        setStats((prev) => ({
          ...prev,
          ...statsRes.value.data.data,
        }));
      }

      // If both failed and we have no cached user, display isolated error
      if (
        profileRes.status === "rejected" &&
        statsRes.status === "rejected" &&
        !authUser
      ) {
        setFetchError("Unable to connect to the profile service.");
      }
    } catch (err) {
      console.error("Profile load failed:", err);
      if (!authUser) {
        setFetchError("Unable to load profile data.");
      }
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  // Handle Profile Info Update (Name, Email, Bio)
  const handleSaveProfile = async (formData) => {
    try {
      setSavingProfile(true);
      const res = await profileApi.updateProfile(formData);
      if (res.data?.success) {
        const updatedUser = res.data.data;
        setUserProfile(updatedUser);
        if (updateProfileData) {
          await updateProfileData(updatedUser);
        }
        return { success: true };
      }
      return {
        success: false,
        message: res.data?.message || "Unable to update profile.",
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message || "Unable to update profile. Please try again.",
      };
    } finally {
      setSavingProfile(false);
    }
  };

  // Handle Avatar Image Upload
  const handleAvatarUpload = async (formData) => {
    try {
      setUploadingAvatar(true);
      const res = await profileApi.uploadAvatar(formData);
      if (res.data?.success) {
        const newAvatarUrl =
          res.data.avatar_url ||
          res.data.data?.avatar_url ||
          res.data.data?.user?.avatar_url ||
          res.data.data?.user?.avatar;

        const updatedUser = {
          ...(userProfile || authUser || {}),
          ...(res.data.data?.user || {}),
          avatar: newAvatarUrl,
          avatar_url: newAvatarUrl,
        };

        setUserProfile(updatedUser);
        if (updateProfileData) {
          await updateProfileData(updatedUser);
        }
        return { success: true, avatar_url: newAvatarUrl };
      }
      return {
        success: false,
        message: res.data?.message || "Unable to upload image.",
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          "Unable to upload image. Please ensure it is JPG, PNG, or WEBP under 5 MB.",
      };
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Handle Avatar Removal
  const handleAvatarDelete = async () => {
    try {
      setUploadingAvatar(true);
      const res = await profileApi.deleteAvatar();
      if (res.data?.success) {
        const updatedUser = res.data.data?.user || {
          ...userProfile,
          avatar: null,
          avatar_url: null,
        };
        setUserProfile(updatedUser);
        if (updateProfileData) {
          await updateProfileData(updatedUser);
        }
        return { success: true };
      }
      return {
        success: false,
        message: res.data?.message || "Unable to remove avatar.",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Unable to remove avatar.",
      };
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (fetchError && !userProfile) {
    return <ProfileError message={fetchError} onRetry={loadProfileData} />;
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Account Profile & Discipline Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
          Manage your personal details, credentials, and track lifetime milestones
        </p>
      </div>

      {/* Main Profile Header Banner & Metrics */}
      <ProfileHeader
        user={userProfile || authUser || {}}
        stats={stats || {}}
        onAvatarUpload={handleAvatarUpload}
        onAvatarDelete={handleAvatarDelete}
        uploadingAvatar={uploadingAvatar}
      />

      {/* Account Mastery Overview (Level Gauge & Streaks) */}
      <AccountOverview stats={stats || {}} />

      {/* 2-Column Responsive Forms (Edit Profile + Change Password) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <EditProfileForm
          user={userProfile || authUser || {}}
          onSave={handleSaveProfile}
          saving={savingProfile}
        />

        <ChangePasswordForm />
      </div>
    </div>
  );
};

export default Profile;
