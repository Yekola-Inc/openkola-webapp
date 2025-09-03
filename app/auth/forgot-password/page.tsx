"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { AuthLayout } from "@/shared/components/auth/auth-layout";
import { Icons } from "@/shared/components/icons";
import { useAuth } from "@/contexts/auth-context";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  // Rediriger si déjà connecté
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/openkola-ai");
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (result.success) {
        // Rediriger vers la page de vérification OTP au lieu de montrer le succès
        router.push(`/auth/forgot-password/verify?email=${encodeURIComponent(email)}`);
      } else {
        setError(result.error || "Erreur lors de l'envoi de l'email");
      }
    } catch (error) {
      setError("Erreur de connexion. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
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

  if (isSuccess) {
    return (
      <AuthLayout
        title="Email envoyé !"
        subtitle={`Instructions envoyées à ${email}`}
        rightSideTitle="Check your inbox"
        rightSideDescription="We've sent password reset instructions to your email address."
        rightSideIcon="email"
      >
        <div className="space-y-6 text-center">
          <div className="p-4 border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Si un compte existe avec cette adresse, vous recevrez un email with thes instructions.
            </p>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Vérifiez également votre dossier de courrier indésirable
          </p>

          <Button as={Link} href="/auth/login" className="w-full bg-black text-white border-0 py-3 font-normal hover:bg-gray-800">
            Retour à la connexion
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Mot de passe oublié"
      subtitle="Entrez votre email pour recevoir un lien de réinitialisation"
      rightSideTitle="Reset your password"
      rightSideDescription="Don't worry, it happens to everyone. We'll help you get back into your account."
      rightSideIcon="lock"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
            Adresse email
          </label>
          <input
            type="email"
            name="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors font-ai-body"
            placeholder="votre@email.com"
            required
          />
          {error && (
            <p className="text-sm text-red-500 font-medium">{error}</p>
          )}
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Nous vous enverrons un lien pour créer un nouveau mot de passe
          </p>
        </div>

        <Button
          type="submit"
          loading={isLoading}
          disabled={!email}
          className="w-full bg-black text-white border-0 py-3 font-ai-title font-normal hover:bg-ai disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
        >
          {isLoading ? "Envoi in progress..." : "Envoyer le lien"}
        </Button>

        <div className="text-center space-y-2">
          <Link
            href="/auth/login"
            className="text-sm text-gray-500 hover:text-black dark:hover:text-white transition-colors"
          >
            Se connecter
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}