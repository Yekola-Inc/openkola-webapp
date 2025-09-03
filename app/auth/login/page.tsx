"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/ui/button";
import { AuthLayout } from "@/shared/components/auth/auth-layout";
import { useAuth } from "@/contexts/auth-context";

export default function LoginPage() {
  const t = useTranslations();
  const router = useRouter();
  const { user, isLoading: authLoading, refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Rediriger si déjà connecté
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/openkola-ai");
    }
  }, [user, authLoading, router]);
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        // Refresh l'état utilisateur
        await refreshUser();
        router.push("/openkola-ai");
      } else {
        // Check si une vérification d'email est requise
        if (result.requiresVerification) {
          // Stocker l'email dans localStorage pour l'utiliser dans la page de vérification
          localStorage.setItem("verificationEmail", result.email);
          // Rediriger vers la page de vérification avec un message
          router.push("/auth/verify?otpSent=true&message=" + encodeURIComponent(result.message));
        } else {
          setError(result.error || t("errors.unauthorized"));
        }
      }
    } catch (error) {
      setError(t("errors.networkError"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error on input change
    if (error) setError("");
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
      title={t("auth.login")}
      subtitle={`${t("common.welcome")} OpenKola`}
      rightSideTitle="AI-powered learning"
      rightSideDescription="Experience personalized language learning with our advanced AI tutoring system."
      rightSideIcon="graduation"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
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
                  className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
                  placeholder={t("auth.email")}
                  required
                />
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
                  className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
                  placeholder={t("auth.password")}
                  required
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="text-sm text-red-500 font-medium">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                loading={isLoading}
                disabled={!formData.email || !formData.password}
                className="w-full bg-black text-white border-0 py-3 font-ai-title font-normal hover:bg-ai disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
              >
                {isLoading ? `${t("auth.login")}...` : t("auth.login")}
              </Button>

              {/* Links */}
              <div className="flex justify-between text-sm">
                <Link
                  href="/auth/register"
                  className="text-gray-500 hover:text-black dark:hover:text-white transition-colors"
                >
                  {t("auth.register")}
                </Link>
                <Link
                  href="/auth/forgot-password"
                  className="text-gray-500 hover:text-black dark:hover:text-white transition-colors"
                >
                  {t("auth.forgotPassword")}
                </Link>
              </div>
      </form>
    </AuthLayout>
  );
}