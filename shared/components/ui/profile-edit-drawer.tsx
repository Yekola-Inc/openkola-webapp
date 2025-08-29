"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/contexts/auth-context";
import { Icons } from "@/shared/components/icons";
import { Button } from "@/shared/components/ui/button";

interface ProfileEditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileEditDrawer({ isOpen, onClose }: ProfileEditDrawerProps) {
  const { user, refreshUser } = useAuth();
  const t = useTranslations();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || ""
      });
    }
  }, [user]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = t("profile.firstNameRequired");
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = t("profile.lastNameRequired");
    }

    if (!formData.email.trim()) {
      newErrors.email = t("profile.emailRequired");
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t("profile.emailInvalid");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setSuccess("");

    try {
      const response = await fetch("/api/v1/profile/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess(t("profile.profileUpdated"));
        await refreshUser();
        setTimeout(() => {
          onClose();
          setSuccess("");
        }, 2000);
      } else {
        setErrors({ general: result.error || t("profile.updateError") });
      }
    } catch (error) {
      setErrors({ general: t("profile.connectionError") });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: "",
      });
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setErrors({});
      setSuccess("");
      onClose();
    }
  };

  const getInitials = () => {
    if (formData.firstName && formData.lastName) {
      return `${formData.firstName[0]}${formData.lastName[0]}`.toUpperCase();
    }
    if (formData.email) {
      return formData.email[0].toUpperCase();
    }
    return "U";
  };

  if (!user) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
      />

      {/* Drawer */}
      <div 
        className={`fixed right-0 top-0 h-full w-full max-w-lg bg-white dark:bg-black border-l border-gray-200 dark:border-gray-800 z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
            <div>
              <h2 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                {t("profile.editTitle")}
              </h2>
              <p className="text-sm font-ai-body text-gray-600 dark:text-gray-300">
                {t("profile.editSubtitle")}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={<Icons.close className="w-5 h-5" />}
              onClick={handleClose}
              disabled={isSubmitting}
            />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Profile Preview */}
              <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-ai rounded-2xl flex items-center justify-center">
                    <span className="font-ai-title font-bold text-black text-xl">
                      {getInitials()}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-ai-title font-bold text-black dark:text-white">
                      {formData.firstName && formData.lastName 
                        ? `${formData.firstName} ${formData.lastName}` 
                        : t("profile.name")}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-ai-body">
                      {formData.email || "email@example.com"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-ai/20 rounded-lg flex items-center justify-center">
                    <Icons.user className="h-4 w-4 text-ai" />
                  </div>
                  <h3 className="text-lg font-ai-title font-bold text-black dark:text-white">
                    {t("profile.personalInfo")}
                  </h3>
                </div>

                {/* Prénom */}
                <div className="space-y-2">
                  <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
                    {t("profile.firstName")} *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
                    placeholder={t("profile.firstName")}
                    required
                  />
                  {errors.firstName && (
                    <p className="text-sm text-red-500 font-medium">{errors.firstName}</p>
                  )}
                </div>

                {/* Nom */}
                <div className="space-y-2">
                  <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
                    {t("profile.lastName")} *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
                    placeholder={t("profile.lastName")}
                    required
                  />
                  {errors.lastName && (
                    <p className="text-sm text-red-500 font-medium">{errors.lastName}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
                    {t("profile.email")} *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
                    placeholder={t("profile.email")}
                    required
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500 font-medium">{errors.email}</p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t("profile.emailChangeNote")}
                  </p>
                </div>
              </div>

              {/* Messages */}
              {errors.general && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-2xl p-4">
                  <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                    {errors.general}
                  </p>
                </div>
              )}

              {success && (
                <div className="bg-ai/10 border border-ai/20 rounded-2xl p-4">
                  <p className="text-sm text-black dark:text-white font-medium">
                    {success}
                  </p>
                </div>
              )}
            </form>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 dark:border-gray-800">
            <div className="flex flex-col gap-3">
              <Button
                type="submit"
                loading={isSubmitting}
                disabled={!formData.firstName || !formData.lastName || !formData.email}
                variant="primary"
                icon={<Icons.check className="w-4 h-4" />}
                onClick={handleSubmit}
                className="w-full"
              >
                {isSubmitting ? t("profile.saving") : t("profile.saveChanges")}
              </Button>
              
              <Button
                variant="outline"
                icon={<Icons.close className="w-4 h-4" />}
                onClick={handleClose}
                disabled={isSubmitting}
                className="w-full"
              >
                {t("common.cancel")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}