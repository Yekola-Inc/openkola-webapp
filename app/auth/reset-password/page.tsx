"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { AuthLayout } from "@/shared/components/auth/auth-layout";
import { Icons } from "@/shared/components/icons";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const otpCode = searchParams.get("code") || "";
  
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: email,
    otpCode: otpCode,
    newPassword: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      email: email,
      otpCode: otpCode
    }));
  }, [email, otpCode]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email requis";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email invalide";
    }
    
    if (!formData.otpCode.trim() || formData.otpCode.length !== 6) {
      newErrors.general = "Code de vérification invalide";
    }
    
    if (!formData.newPassword) {
      newErrors.newPassword = "Nouveau mot de passe requis";
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = "Au moins 8 caractères requis";
    }
    
    if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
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
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          otpCode: formData.otpCode,
          newPassword: formData.newPassword,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess("Mot de passe mis à jour avec succès ! Redirection...");
        setTimeout(() => {
          router.push("/auth/login");
        }, 2000);
      } else {
        setErrors({ general: result.error || "Erreur lors de la réinitialisation" });
      }
    } catch (error) {
      setErrors({ general: "Erreur de connexion. Veuillez réessayer." });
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

  if (!email) {
    return (
      <AuthLayout
        title="Lien invalide"
        subtitle="Cette page nécessite une adresse email valide"
        rightSideTitle="Need help?"
        rightSideDescription="Contact support if you're having trouble resetting your password."
        rightSideIcon="error"
      >
        <div className="text-center space-y-6">
          <div className="text-red-500">
            <Icons.error className="h-12 w-12 mx-auto mb-4" />
            <p>Ce lien de réinitialisation est invalide ou a expiré.</p>
          </div>
          <Button as={Link} href="/auth/forgot-password" className="w-full bg-black text-white border-0 py-3 font-normal hover:bg-gray-800">
            Demander un nouveau lien
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Nouveau mot de passe"
      subtitle={`Réinitialisation pour ${email}`}
      rightSideTitle="Almost done!"
      rightSideDescription="Choose a strong password to secure your account."
      rightSideIcon="lock"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email (read-only) */}
        <div className="space-y-2">
          <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
            Adresse email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            readOnly
            className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400 cursor-not-allowed"
          />
        </div>

        {/* Code OTP (hidden) */}
        <input type="hidden" name="otpCode" value={formData.otpCode} />

        {/* Nouveau mot de passe */}
        <div className="space-y-2">
          <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
            Nouveau mot de passe
          </label>
          <input
            type="password"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
            placeholder="Au moins 8 caractères"
            required
          />
          {errors.newPassword && (
            <p className="text-sm text-red-500 font-medium">{errors.newPassword}</p>
          )}
        </div>

        {/* Confirmer mot de passe */}
        <div className="space-y-2">
          <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
            Confirmer le mot de passe
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
            placeholder="Confirmer le mot de passe"
            required
          />
          {errors.confirmPassword && (
            <p className="text-sm text-red-500 font-medium">{errors.confirmPassword}</p>
          )}
        </div>

        {/* Messages */}
        {errors.general && (
          <div className="text-sm text-red-500 font-medium">
            {errors.general}
          </div>
        )}

        {success && (
          <div className="text-sm text-green-500 font-medium">
            {success}
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          loading={isLoading}
          disabled={!formData.email || !formData.newPassword || !formData.confirmPassword}
          className="w-full bg-black text-white border-0 py-3 font-ai-title font-normal hover:bg-ai disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
        >
          {isLoading ? "Mise à jour..." : "Mettre à jour le mot de passe"}
        </Button>

        {/* Retour à la connexion */}
        <div className="text-center">
          <Link
            href="/auth/login"
            className="text-sm text-gray-500 hover:text-black dark:hover:text-white transition-colors"
          >
            Retour à la connexion
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <Icons.clock className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}