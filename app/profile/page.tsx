"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useAuth } from "@/contexts/auth-context";
import { useProfileEdit } from "@/contexts/profile-edit-context";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { ConfirmationModal } from "@/shared/components/ui/confirmation-modal";
import { LearningStats } from "@/shared/components/profile/learning-stats";

export default function ProfilePage() {
  const { user, isLoading, refreshUser } = useAuth();
  const router = useRouter();
  const { openDrawer } = useProfileEdit();
  const t = useTranslations();
  const [isActivatingCreator, setIsActivatingCreator] = useState(false);
  const [creatorSuccess, setCreatorSuccess] = useState("");
  const [creatorError, setCreatorError] = useState("");
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [isDeactivatingCreator, setIsDeactivatingCreator] = useState(false);
  const [showDeactivationModal, setShowDeactivationModal] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0E0E13] flex items-center justify-center transition-colors duration-200">
        <div className="flex flex-col items-center gap-6">
          <div className="animate-spin h-6 w-6 border border-black dark:border-white border-t-transparent rounded-full"></div>
          <p className="text-gray-500 dark:text-[#71717A] font-light text-lg tracking-wide">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Redirection in progress
  }

  const getInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return user.email[0].toUpperCase();
  };

  const getDisplayName = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.email;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const handleShowConfirmation = () => {
    setShowConfirmationModal(true);
  };

  const handleConfirmActivation = async () => {
    setIsActivatingCreator(true);
    setCreatorError("");
    setCreatorSuccess("");
    setShowConfirmationModal(false);

    try {
      const response = await fetch("/api/v1/profile/activate-creator", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (result.success) {
        setCreatorSuccess("Creator mode activated successfully");
        await refreshUser();
        setTimeout(() => {
          setCreatorSuccess("");
        }, 5000);
      } else {
        setCreatorError(result.error || "Error activating creator mode");
      }
    } catch (error) {
      setCreatorError("Connection error");
    } finally {
      setIsActivatingCreator(false);
    }
  };

  const handleShowDeactivationModal = () => {
    setShowDeactivationModal(true);
  };

  const handleConfirmDeactivation = async () => {
    setIsDeactivatingCreator(true);
    setCreatorError("");
    setCreatorSuccess("");
    setShowDeactivationModal(false);

    try {
      const response = await fetch("/api/v1/profile/deactivate-creator", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (result.success) {
        setCreatorSuccess("Creator mode deactivated successfully");
        await refreshUser();
        setTimeout(() => {
          setCreatorSuccess("");
        }, 5000);
      } else {
        setCreatorError(result.error || "Error deactivating creator mode");
      }
    } catch (error) {
      setCreatorError("Connection error");
    } finally {
      setIsDeactivatingCreator(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0E0E13] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Header - Vapi inspired minimal style */}
        <div className="mb-20">
          <div className="max-w-3xl">
            <h1 className="text-6xl font-light tracking-tighter text-black dark:text-white mb-6 leading-[1.1]">
              Profile
            </h1>
            <p className="text-xl text-gray-600 dark:text-[#A1A1AA] font-light leading-relaxed">
              Manage your account settings and preferences
            </p>
          </div>
        </div>

        {/* Profile Overview - Vapi minimal style */}
        <div className="mb-20">
          <div className="border border-gray-200 dark:border-[#27272A] rounded-lg p-8 bg-white dark:bg-[#0E0E13]">
            <div className="flex flex-col lg:flex-row items-start justify-between gap-8">
              <div className="flex items-center gap-8">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-24 h-24 bg-black dark:bg-white rounded-lg flex items-center justify-center">
                    {user.avatar ? (
                      <img 
                        src={user.avatar} 
                        alt={getDisplayName()}
                        className="w-full h-full rounded-lg object-cover"
                      />
                    ) : (
                      <span className="text-white dark:text-black text-2xl font-medium tracking-tight">
                        {getInitials()}
                      </span>
                    )}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white dark:border-[#0E0E13] ${user.status === 'ACTIVE' ? 'bg-green-500' : 'bg-amber-500'}`} />
                </div>
                
                {/* User Info */}
                <div className="space-y-3">
                  <div>
                    <h2 className="text-3xl font-light text-black dark:text-white mb-2 tracking-tight">
                      {getDisplayName()}
                    </h2>
                    <p className="text-gray-500 dark:text-[#71717A] text-lg font-light">
                      {user.email}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${user.emailVerified ? 'bg-green-500' : 'bg-amber-500'}`} />
                      <span className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                        {user.emailVerified ? "Email Verified" : "Email Not Verified"}
                      </span>
                    </div>
                    
                    {(user.role === 'CREATOR' || user.role === 'ADMIN') && (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                        <span className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider">
                          Creator
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Edit Button */}
              <button
                onClick={openDrawer}
                className="px-6 py-3 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide"
              >
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* Information Grid - Vapi minimal style */}
        <div className="mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-px bg-gray-200 dark:bg-[#27272A] rounded-lg overflow-hidden">
            {/* Personal Information */}
            <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
              <h3 className="text-xl font-light text-black dark:text-white mb-6 tracking-tight">
                Personal Information
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    First Name
                  </label>
                  <p className="text-base text-black dark:text-white font-light">
                    {user.firstName || "Not specified"}
                  </p>
                </div>
                
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    Last Name
                  </label>
                  <p className="text-base text-black dark:text-white font-light">
                    {user.lastName || "Not specified"}
                  </p>
                </div>
                
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    Email
                  </label>
                  <p className="text-base text-black dark:text-white font-light break-all">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Account Status */}
            <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
              <h3 className="text-xl font-light text-black dark:text-white mb-6 tracking-tight">
                Account Status
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    Status
                  </label>
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${user.status === 'ACTIVE' ? 'bg-green-500' : 'bg-amber-500'}`} />
                    <p className="text-base text-black dark:text-white font-light">
                      {user.status === 'ACTIVE' ? "Active" : "Inactive"}
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    Email Status
                  </label>
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${user.emailVerified ? 'bg-green-500' : 'bg-red-500'}`} />
                    <p className="text-base text-black dark:text-white font-light">
                      {user.emailVerified ? "Verified" : "Not Verified"}
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    Role
                  </label>
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${user.role === 'CREATOR' || user.role === 'ADMIN' ? 'bg-blue-500' : 'bg-gray-400'}`} />
                    <p className="text-base text-black dark:text-white font-light">
                      {user.role === 'CREATOR' || user.role === 'ADMIN' ? "Creator" : "User"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Account Details */}
            <div className="bg-white dark:bg-[#0E0E13] p-8 hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200">
              <h3 className="text-xl font-light text-black dark:text-white mb-6 tracking-tight">
                Account Details
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    Member Since
                  </label>
                  <p className="text-base text-black dark:text-white font-light">
                    {user.createdAt ? formatDate(user.createdAt) : "Information not available"}
                  </p>
                </div>
                
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    Account Type
                  </label>
                  <p className="text-base text-black dark:text-white font-light">
                    {user.role === 'ADMIN' ? 'Administrator' : user.role === 'CREATOR' ? 'Creator' : 'User'}
                  </p>
                </div>
                
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#71717A] font-medium uppercase tracking-wider mb-2 block">
                    User ID
                  </label>
                  <p className="text-sm text-gray-500 dark:text-[#71717A] font-mono break-all">
                    {user.id}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Statistics */}
        <div className="mb-20">
          <div className="mb-12">
            <h2 className="text-3xl font-light text-black dark:text-white mb-4 tracking-tight">
              Learning Statistics
            </h2>
          </div>
          
          <LearningStats userId={user.id} />
        </div>

        {/* Creator Mode Section */}
        {user.role === 'USER' && (
          <div className="mb-20">
            <div className="border border-gray-200 dark:border-[#27272A] rounded-lg p-8 bg-white dark:bg-[#0E0E13]">
              <div className="mb-8">
                <h2 className="text-2xl font-light text-black dark:text-white mb-3 tracking-tight">
                  Become a Creator
                </h2>
                <p className="text-gray-600 dark:text-[#A1A1AA] text-lg font-light leading-relaxed">
                  Create and share your own courses with the community
                </p>
              </div>

              {/* Messages */}
              {creatorSuccess && (
                <div className="border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <Icons.checkCircle className="w-5 h-5 text-green-500" />
                    <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                      {creatorSuccess}
                    </p>
                  </div>
                </div>
              )}

              {creatorError && (
                <div className="border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <Icons.error className="w-5 h-5 text-red-500" />
                    <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                      {creatorError}
                    </p>
                  </div>
                </div>
              )}
              
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <button
                  onClick={handleShowConfirmation}
                  disabled={!user.emailVerified || user.status !== 'ACTIVE' || isActivatingCreator}
                  className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors duration-200 text-sm font-medium tracking-wide disabled:opacity-50"
                >
                  {isActivatingCreator ? "Activating..." : "Activate Creator Mode →"}
                </button>
                
                {(!user.emailVerified || user.status !== 'ACTIVE') && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <Icons.warning className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                      {!user.emailVerified 
                        ? "Please verify your email first" 
                        : "Account must be active"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Deactivate Creator Mode Section */}
        {user.role === 'CREATOR' && (
          <div className="mb-20">
            <div className="border border-gray-200 dark:border-[#27272A] rounded-lg p-8 bg-white dark:bg-[#0E0E13]">
              <div className="mb-8">
                <h2 className="text-2xl font-light text-black dark:text-white mb-3 tracking-tight">
                  Deactivate Creator Mode
                </h2>
                <p className="text-gray-600 dark:text-[#A1A1AA] text-lg font-light leading-relaxed">
                  Return to standard user mode
                </p>
              </div>

              {/* Messages */}
              {creatorSuccess && (
                <div className="border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <Icons.checkCircle className="w-5 h-5 text-green-500" />
                    <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                      {creatorSuccess}
                    </p>
                  </div>
                </div>
              )}

              {creatorError && (
                <div className="border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <Icons.error className="w-5 h-5 text-red-500" />
                    <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                      {creatorError}
                    </p>
                  </div>
                </div>
              )}
              
              <button
                onClick={handleShowDeactivationModal}
                disabled={isDeactivatingCreator}
                className="px-6 py-3 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide disabled:opacity-50"
              >
                {isDeactivatingCreator ? "Deactivating..." : "Deactivate Creator Mode"}
              </button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/catalog"
            className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors duration-200 text-sm font-medium tracking-wide text-center"
          >
            Back to Catalog →
          </Link>
          
          <button
            onClick={openDrawer}
            className="px-6 py-3 border border-gray-200 dark:border-[#27272A] text-black dark:text-white bg-white dark:bg-[#0E0E13] hover:bg-gray-50 dark:hover:bg-[#18181B] transition-colors duration-200 text-sm font-medium tracking-wide"
          >
            Edit Profile
          </button>
        </div>

        {/* Modal de confirmation activation */}
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={handleConfirmActivation}
          title="Confirm Creator Activation"
          description="Are you sure you want to activate creator mode? You'll be able to create and publish courses."
          confirmText="Activate"
          cancelText="Cancel"
          isLoading={isActivatingCreator}
          type="success"
          icon={<Icons.rocket className="w-6 h-6" />}
        />

        {/* Modal de confirmation désactivation */}
        <ConfirmationModal
          isOpen={showDeactivationModal}
          onClose={() => setShowDeactivationModal(false)}
          onConfirm={handleConfirmDeactivation}
          title="Confirm Creator Deactivation"
          description="Are you sure you want to deactivate creator mode? Your courses will remain published but you won't be able to create new ones."
          confirmText="Deactivate"
          cancelText="Cancel"
          isLoading={isDeactivatingCreator}
          type="default"
          icon={<Icons.user className="w-6 h-6" />}
        />
      </div>
    </div>
  );
}