"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/ui/button";
import { AuthLayout } from "@/shared/components/auth/auth-layout";
import { useAuth } from "@/contexts/auth-context";

export default function RegisterPage() {
  const t = useTranslations();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Rediriger si déjà connecté
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/openkola-ai");
    }
  }, [user, authLoading, router]);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = t("common.required");
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = t("common.required");
    }
    if (!formData.email.trim()) {
      newErrors.email = t("common.required");
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t("errors.validationError");
    }
    if (!formData.password) {
      newErrors.password = t("common.required");
    } else if (formData.password.length < 8) {
      newErrors.password = "8+ characters required";
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords don't match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
        }),
      });

      const result = await response.json();

      if (result.success) {
        router.push(`/auth/verify?email=${encodeURIComponent(formData.email)}`);
      } else {
        setErrors({ general: result.error || t("errors.somethingWentWrong") });
      }
    } catch (error) {
      setErrors({ general: t("errors.networkError") });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    
    // Clear specific field error
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: "",
      });
    }
  };

  // Afficher un loader pendant la vérification d'auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-ai border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Ne pas afficher si déjà connecté (redirection in progress)
  if (user) {
    return null;
  }

  return (
    <AuthLayout
      title={t("auth.register")}
      subtitle={t("common.description")}
      rightSideTitle="Learn African languages"
      rightSideDescription="Join thousands of learners discovering the beauty and richness of African cultures through language."
      rightSideIcon="languages"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
                    First name
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
                    placeholder="John"
                    required
                  />
                  {errors.firstName && (
                    <p className="text-sm text-red-500 font-medium">{errors.firstName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
                    Last name
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
                    placeholder="Doe"
                    required
                  />
                  {errors.lastName && (
                    <p className="text-sm text-red-500 font-medium">{errors.lastName}</p>
                  )}
                </div>
              </div>

              {/* Email Input */}
              <div className="space-y-2">
                <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
                  {t("auth.email")}
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                  placeholder={t("auth.email")}
                  required
                />
                {errors.email && (
                  <p className="text-sm text-red-500 font-medium">{errors.email}</p>
                )}
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
                  {t("auth.password")}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                  placeholder="At least 8 characters"
                  required
                />
                {errors.password && (
                  <p className="text-sm text-red-500 font-medium">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password Input */}
              <div className="space-y-2">
                <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
                  {t("auth.confirmPassword")}
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                  placeholder={t("auth.confirmPassword")}
                  required
                />
                {errors.confirmPassword && (
                  <p className="text-sm text-red-500 font-medium">{errors.confirmPassword}</p>
                )}
              </div>

              {/* General Error */}
              {errors.general && (
                <div className="text-sm text-red-500 font-medium">
                  {errors.general}
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                loading={isLoading}
                disabled={!formData.email || !formData.password || !formData.firstName || !formData.lastName}
                className="w-full bg-black text-white border-0 py-3 font-ai-title font-normal hover:bg-ai disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
              >
                {isLoading ? `${t("common.create")}...` : t("common.create")}
              </Button>

              {/* Sign in link */}
              <div className="text-center">
                <Link
                  href="/auth/login"
                  className="text-sm text-gray-500 hover:text-black dark:hover:text-white transition-colors"
                >
                  {t("auth.login")}?
                </Link>
              </div>
      </form>
    </AuthLayout>
  );
}