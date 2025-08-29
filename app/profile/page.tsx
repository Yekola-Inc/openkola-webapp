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
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin h-8 w-8 border-2 border-ai border-t-transparent rounded-full"></div>
          <p className="font-ai-body text-gray-600 dark:text-gray-400">{t("common.loading")}</p>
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
      const response = await fetch("/api/v1/profile/activate-creator", {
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
      const response = await fetch("/api/v1/profile/deactivate-creator", {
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
      <div className="container mx-auto px-6 py-12 max-w-6xl">
        {/* Header - Vercel flat style */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center">
              <Icons.user className="w-6 h-6 text-white dark:text-black" />
            </div>
            <div>
              <h1 className="text-4xl font-medium text-black dark:text-white mb-2">
                {t("profile.title")}
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                {t("profile.subtitle")}
              </p>
            </div>
          </div>
        </div>

        {/* Profile Card - Modern flat design */}
        <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 p-8 mb-8 backdrop-blur-xl">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-8">
            <div className="flex items-center gap-8">
              {/* Avatar with status indicator */}
              <div className="relative">
                <div className="w-24 h-24 bg-black dark:bg-white rounded-2xl flex items-center justify-center shadow-lg">
                  {user.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={getDisplayName()}
                      className="w-full h-full rounded-2xl object-cover"
                    />
                  ) : (
                    <span className="text-white dark:text-black text-2xl font-medium">
                      {getInitials()}
                    </span>
                  )}
                </div>
                <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white dark:border-black ${user.status === 'ACTIVE' ? 'bg-green-500' : 'bg-yellow-500'}`} />
              </div>
              
              {/* User Info */}
              <div className="space-y-3">
                <div>
                  <h2 className="text-3xl font-medium text-black dark:text-white mb-1">
                    {getDisplayName()}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 text-lg">
                    {user.email}
                  </p>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${user.emailVerified ? 'bg-green-500' : 'bg-yellow-500'}`} />
                    <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                      {user.emailVerified ? t("profile.emailVerified") : t("profile.emailNotVerified")}
                    </span>
                  </div>
                  
                  {(user.role === 'CREATOR' || user.role === 'ADMIN') && (
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                        {t("profile.isCreator")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Edit Button */}
            <Button
              variant="outline"
              size="lg"
              icon={<Icons.edit className="w-4 h-4" />}
              onClick={openDrawer}
              className="px-8 py-3 rounded-xl border-2 hover:shadow-lg transition-all duration-200"
            >
              {t("profile.modify")}
            </Button>
          </div>
        </div>

        {/* Information Grid - Modern flat cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
          {/* Personal Information */}
          <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-6 backdrop-blur-xl hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center">
                <Icons.user className="h-5 w-5 text-white dark:text-black" />
              </div>
              <h3 className="text-xl font-medium text-black dark:text-white">
                {t("profile.personalInfo")}
              </h3>
            </div>
            
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                  {t("profile.firstName")}
                </label>
                <p className="text-base text-black dark:text-white font-medium">
                  {user.firstName || t("profile.notSpecified")}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                  {t("profile.lastName")}
                </label>
                <p className="text-base text-black dark:text-white font-medium">
                  {user.lastName || t("profile.notSpecified")}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                  {t("profile.email")}
                </label>
                <p className="text-base text-black dark:text-white font-medium break-all">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-6 backdrop-blur-xl hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center">
                <Icons.shield className="h-5 w-5 text-white dark:text-black" />
              </div>
              <h3 className="text-xl font-medium text-black dark:text-white">
                {t("profile.accountStatus")}
              </h3>
            </div>
            
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 block">
                  {t("profile.status")}
                </label>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${user.status === 'ACTIVE' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                  <p className="text-base text-black dark:text-white font-medium">
                    {user.status === 'ACTIVE' ? t("profile.active") : t("profile.inactive")}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 block">
                  {t("profile.emailVerified")}
                </label>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${user.emailVerified ? 'bg-green-500' : 'bg-red-500'}`} />
                  <p className="text-base text-black dark:text-white font-medium">
                    {user.emailVerified ? t("profile.verified") : t("profile.notVerified")}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 block">
                  {t("profile.creatorStatus")}
                </label>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${user.role === 'CREATOR' || user.role === 'ADMIN' ? 'bg-blue-500' : 'bg-gray-400'}`} />
                  <p className="text-base text-black dark:text-white font-medium">
                    {user.role === 'CREATOR' || user.role === 'ADMIN' ? t("profile.isCreator") : t("profile.notCreator")}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Account Details */}
          <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-6 backdrop-blur-xl hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center">
                <Icons.calendar className="h-5 w-5 text-white dark:text-black" />
              </div>
              <h3 className="text-xl font-medium text-black dark:text-white">
                {t("profile.accountDetails")}
              </h3>
            </div>
            
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                  {t("profile.memberSince")}
                </label>
                <p className="text-base text-black dark:text-white font-medium">
                  {user.createdAt ? formatDate(user.createdAt) : t("profile.infoNotAvailable")}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                  {t("profile.accountType")}
                </label>
                <p className="text-base text-black dark:text-white font-medium">
                  {user.role === 'ADMIN' ? 'Administrateur' : user.role === 'CREATOR' ? 'Créateur' : 'Utilisateur'}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                  ID Utilisateur
                </label>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-mono break-all">
                  {user.id}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Statistics */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center">
              <Icons.chartBar className="h-5 w-5 text-white dark:text-black" />
            </div>
            <h3 className="text-2xl font-medium text-black dark:text-white">
              {t("profile.learningStats")}
            </h3>
          </div>
          
          <LearningStats userId={user.id} />
        </div>

        {/* Creator Mode Section */}
        {user.role === 'USER' && (
          <div className="mb-8 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-3xl p-8 border border-blue-200/30 dark:border-blue-800/30 backdrop-blur-xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Icons.sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-medium text-black dark:text-white mb-1">
                  {t("profile.becomeCreator")}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Créez et partagez vos propres cours
                </p>
              </div>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-8 text-lg leading-relaxed">
              {t("profile.creatorModeDescription")}
            </p>

            {/* Messages */}
            {creatorSuccess && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <Icons.checkCircle className="w-5 h-5 text-green-500" />
                  <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                    {creatorSuccess}
                  </p>
                </div>
              </div>
            )}

            {creatorError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <Icons.error className="w-5 h-5 text-red-500" />
                  <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                    {creatorError}
                  </p>
                </div>
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Button
                onClick={handleShowConfirmation}
                disabled={!user.emailVerified || user.status !== 'ACTIVE' || isActivatingCreator}
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0 px-8 py-4 rounded-xl hover:shadow-lg transition-all duration-200"
                icon={<Icons.rocket className="w-4 h-4" />}
              >
                {t("profile.activateCreatorMode")}
              </Button>
              
              {(!user.emailVerified || user.status !== 'ACTIVE') && (
                <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                  <Icons.warning className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    {!user.emailVerified 
                      ? t("profile.verifyEmailFirst") 
                      : t("profile.accountMustBeActive")}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Deactivate Creator Mode Section */}
        {user.role === 'CREATOR' && (
          <div className="mb-8 bg-gray-50/50 dark:bg-gray-900/50 rounded-3xl p-8 border border-gray-200/50 dark:border-gray-800/50 backdrop-blur-xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-gray-600 dark:bg-gray-400 rounded-2xl flex items-center justify-center">
                <Icons.user className="h-6 w-6 text-white dark:text-black" />
              </div>
              <div>
                <h3 className="text-2xl font-medium text-black dark:text-white mb-1">
                  {t("profile.deactivateCreatorMode")}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Revenir au mode utilisateur standard
                </p>
              </div>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-8 text-lg leading-relaxed">
              {t("profile.creatorDeactivationWarning")}
            </p>

            {/* Messages */}
            {creatorSuccess && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <Icons.checkCircle className="w-5 h-5 text-green-500" />
                  <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                    {creatorSuccess}
                  </p>
                </div>
              </div>
            )}

            {creatorError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <Icons.error className="w-5 h-5 text-red-500" />
                  <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                    {creatorError}
                  </p>
                </div>
              </div>
            )}
            
            <Button
              onClick={handleShowDeactivationModal}
              disabled={isDeactivatingCreator}
              variant="outline"
              size="lg"
              className="px-8 py-4 rounded-xl border-2 hover:shadow-lg transition-all duration-200"
              icon={<Icons.user className="w-4 h-4" />}
            >
              {t("profile.deactivateCreatorMode")}
            </Button>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            as={Link}
            href="/catalog"
            size="lg"
            className="bg-black dark:bg-white text-white dark:text-black border-0 px-8 py-4 rounded-xl hover:shadow-lg transition-all duration-200"
            icon={<Icons.book className="w-4 h-4" />}
          >
            {t("profile.backToCatalog")}
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            className="px-8 py-4 rounded-xl border-2 hover:shadow-lg transition-all duration-200"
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