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
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin h-8 w-8 border-2 border-ai border-t-transparent rounded-full"></div>
          <p className="font-ai-body text-gray-600 dark:text-gray-400">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Redirection en cours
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
    return new Date(dateString).toLocaleDateString("fr-FR", {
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
      const response = await fetch("/api/profile/activate-creator", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (result.success) {
        setCreatorSuccess(t("profile.creatorModeActivated"));
        await refreshUser();
        setTimeout(() => {
          setCreatorSuccess("");
        }, 5000);
      } else {
        setCreatorError(result.error || t("profile.creatorModeError"));
      }
    } catch (error) {
      setCreatorError(t("profile.connectionError"));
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
      const response = await fetch("/api/profile/deactivate-creator", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (result.success) {
        setCreatorSuccess(t("profile.creatorModeDeactivated"));
        await refreshUser();
        setTimeout(() => {
          setCreatorSuccess("");
        }, 5000);
      } else {
        setCreatorError(result.error || t("profile.creatorDeactivationError"));
      }
    } catch (error) {
      setCreatorError(t("profile.connectionError"));
    } finally {
      setIsDeactivatingCreator(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-ai-title font-bold text-black dark:text-white mb-2">
            {t("profile.title")}
          </h1>
          <p className="text-lg font-ai-body text-gray-600 dark:text-gray-300">
            {t("profile.subtitle")}
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 mb-8">
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-6">
              {/* Avatar */}
              <div className="w-20 h-20 bg-ai rounded-2xl flex items-center justify-center">
                <span className="font-ai-title font-bold text-black text-2xl">
                  {getInitials()}
                </span>
              </div>
              
              {/* User Info */}
              <div>
                <h2 className="text-2xl font-ai-title font-bold text-black dark:text-white mb-2">
                  {getDisplayName()}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 font-ai-body mb-1">
                  {user.email}
                </p>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${user.emailVerified ? 'bg-ai' : 'bg-yellow-500'}`}></div>
                  <span className="text-sm font-ai-body text-gray-500">
                    {user.emailVerified ? t("profile.emailVerified") : t("profile.emailNotVerified")}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit Button */}
            <Button
              variant="outline"
              icon={<Icons.edit className="w-4 h-4" />}
              onClick={openDrawer}
            >
              {t("profile.modify")}
            </Button>
          </div>
        </div>

        {/* Information Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-ai/20 rounded-lg flex items-center justify-center">
                <Icons.user className="h-5 w-5 text-ai" />
              </div>
              <h3 className="text-xl font-ai-title font-bold text-black dark:text-white">
                {t("profile.personalInfo")}
              </h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-ai-title font-medium text-gray-500 dark:text-gray-400">
                  {t("profile.firstName")}
                </label>
                <p className="font-ai-body text-black dark:text-white">
                  {user.firstName || t("profile.notSpecified")}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-ai-title font-medium text-gray-500 dark:text-gray-400">
                  {t("profile.lastName")}
                </label>
                <p className="font-ai-body text-black dark:text-white">
                  {user.lastName || t("profile.notSpecified")}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-ai-title font-medium text-gray-500 dark:text-gray-400">
                  {t("profile.email")}
                </label>
                <p className="font-ai-body text-black dark:text-white">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-ai/20 rounded-lg flex items-center justify-center">
                <Icons.shield className="h-5 w-5 text-ai" />
              </div>
              <h3 className="text-xl font-ai-title font-bold text-black dark:text-white">
                {t("profile.accountStatus")}
              </h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-ai-title font-medium text-gray-500 dark:text-gray-400">
                  {t("profile.status")}
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${user.status === 'ACTIVE' ? 'bg-ai' : 'bg-yellow-500'}`}></div>
                  <p className="font-ai-body text-black dark:text-white">
                    {user.status === 'ACTIVE' ? t("profile.active") : t("profile.inactive")}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-ai-title font-medium text-gray-500 dark:text-gray-400">
                  {t("profile.emailVerified")}
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${user.emailVerified ? 'bg-ai' : 'bg-red-500'}`}></div>
                  <p className="font-ai-body text-black dark:text-white">
                    {user.emailVerified ? t("profile.verified") : t("profile.notVerified")}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-ai-title font-medium text-gray-500 dark:text-gray-400">
                  {t("profile.creatorStatus")}
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${user.role === 'CREATOR' || user.role === 'ADMIN' ? 'bg-ai' : 'bg-gray-400'}`}></div>
                  <p className="font-ai-body text-black dark:text-white">
                    {user.role === 'CREATOR' || user.role === 'ADMIN' ? t("profile.isCreator") : t("profile.notCreator")}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-ai-title font-medium text-gray-500 dark:text-gray-400">
                  {t("profile.memberSince")}
                </label>
                <p className="font-ai-body text-black dark:text-white">
                  {user.createdAt ? formatDate(user.createdAt) : t("profile.infoNotAvailable")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Statistics */}
        <div className="mt-8 bg-gradient-to-r from-ai/10 to-ai/20 rounded-2xl p-6 border border-ai/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-ai rounded-lg flex items-center justify-center">
              <Icons.chartBar className="h-5 w-5 text-black" />
            </div>
            <h3 className="text-xl font-ai-title font-bold text-black dark:text-white">
              {t("profile.learningStats")}
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-ai-title font-bold text-black dark:text-white mb-2">
                0
              </div>
              <p className="font-ai-body text-gray-600 dark:text-gray-300">
                {t("profile.coursesFollowed")}
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-ai-title font-bold text-black dark:text-white mb-2">
                0h
              </div>
              <p className="font-ai-body text-gray-600 dark:text-gray-300">
                {t("profile.studyTime")}
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-ai-title font-bold text-black dark:text-white mb-2">
                0%
              </div>
              <p className="font-ai-body text-gray-600 dark:text-gray-300">
                {t("profile.averageProgress")}
              </p>
            </div>
          </div>
        </div>

        {/* Creator Mode Section */}
        {user.role === 'USER' && (
          <div className="mt-8 bg-gradient-to-r from-ai/10 to-ai/20 rounded-2xl p-6 border border-ai/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-ai rounded-lg flex items-center justify-center">
                <Icons.sparkles className="h-5 w-5 text-black" />
              </div>
              <h3 className="text-xl font-ai-title font-bold text-black dark:text-white">
                {t("profile.becomeCreator")}
              </h3>
            </div>
            
            <p className="font-ai-body text-gray-600 dark:text-gray-300 mb-6">
              {t("profile.creatorModeDescription")}
            </p>

            {/* Messages */}
            {creatorSuccess && (
              <div className="bg-ai/10 border border-ai/20 rounded-2xl p-4 mb-4">
                <p className="text-sm text-black dark:text-white font-medium">
                  {creatorSuccess}
                </p>
              </div>
            )}

            {creatorError && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 mb-4">
                <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                  {creatorError}
                </p>
              </div>
            )}
            
            <Button
              onClick={handleShowConfirmation}
              disabled={!user.emailVerified || user.status !== 'ACTIVE' || isActivatingCreator}
              variant="primary"
              icon={<Icons.rocket className="w-4 h-4" />}
            >
              {t("profile.activateCreatorMode")}
            </Button>

            {(!user.emailVerified || user.status !== 'ACTIVE') && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {!user.emailVerified 
                  ? t("profile.verifyEmailFirst") 
                  : t("profile.accountMustBeActive")}
              </p>
            )}
          </div>
        )}

        {/* Deactivate Creator Mode Section */}
        {user.role === 'CREATOR' && (
          <div className="mt-8 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gray-600 rounded-lg flex items-center justify-center">
                <Icons.user className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-xl font-ai-title font-bold text-black dark:text-white">
                {t("profile.deactivateCreatorMode")}
              </h3>
            </div>
            
            <p className="font-ai-body text-gray-600 dark:text-gray-300 mb-6">
              {t("profile.creatorDeactivationWarning")}
            </p>

            {/* Messages */}
            {creatorSuccess && (
              <div className="bg-ai/10 border border-ai/20 rounded-2xl p-4 mb-4">
                <p className="text-sm text-black dark:text-white font-medium">
                  {creatorSuccess}
                </p>
              </div>
            )}

            {creatorError && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 mb-4">
                <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                  {creatorError}
                </p>
              </div>
            )}
            
            <Button
              onClick={handleShowDeactivationModal}
              disabled={isDeactivatingCreator}
              variant="outline"
              icon={<Icons.user className="w-4 h-4" />}
            >
              {t("profile.deactivateCreatorMode")}
            </Button>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Button
            as={Link}
            href="/catalog"
            variant="primary"
            icon={<Icons.book className="w-4 h-4" />}
          >
            {t("profile.backToCatalog")}
          </Button>
          
          <Button
            variant="outline"
            icon={<Icons.edit className="w-4 h-4" />}
            onClick={openDrawer}
          >
            {t("profile.editProfile")}
          </Button>
        </div>

        {/* Modal de confirmation activation */}
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={handleConfirmActivation}
          title={t("profile.confirmCreatorActivation")}
          description={t("profile.creatorActivationWarning")}
          confirmText={t("profile.confirmActivation")}
          cancelText={t("common.cancel")}
          isLoading={isActivatingCreator}
          type="success"
          icon={<Icons.rocket className="w-6 h-6" />}
        />

        {/* Modal de confirmation désactivation */}
        <ConfirmationModal
          isOpen={showDeactivationModal}
          onClose={() => setShowDeactivationModal(false)}
          onConfirm={handleConfirmDeactivation}
          title={t("profile.confirmCreatorDeactivation")}
          description={t("profile.creatorDeactivationWarning")}
          confirmText={t("profile.confirmActivation")}
          cancelText={t("common.cancel")}
          isLoading={isDeactivatingCreator}
          type="default"
          icon={<Icons.user className="w-6 h-6" />}
        />
      </div>
    </div>
  );
}