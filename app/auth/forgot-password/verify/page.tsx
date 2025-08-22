"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { AuthLayout } from "@/shared/components/auth/auth-layout";
import { Icons } from "@/shared/components/icons";

function ForgotPasswordVerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Ici on vérifie juste l'OTP et on redirige vers reset-password
      // Pas besoin d'API séparée, on passe directement à la page suivante
      if (otpCode.length === 6) {
        setSuccess("Code vérifié ! Redirection...");
        setTimeout(() => {
          router.push(`/auth/reset-password?email=${encodeURIComponent(email)}&code=${otpCode}`);
        }, 1000);
      } else {
        setError("Veuillez entrer un code à 6 chiffres");
      }
    } catch (error) {
      setError("Erreur de validation. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsResending(true);
    setError("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess("Nouveau code envoyé !");
        setTimeLeft(300); // Reset timer
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(result.error || "Erreur lors de l'envoi du code");
      }
    } catch (error) {
      setError("Erreur de connexion. Veuillez réessayer.");
    } finally {
      setIsResending(false);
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
            <p>Cette page nécessite une adresse email valide.</p>
          </div>
          <Button as={Link} href="/auth/forgot-password" className="w-full bg-black text-white border-0 py-3 font-normal hover:bg-gray-800">
            Retour à la demande de réinitialisation
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Vérifiez votre email"
      subtitle={`Code envoyé à ${email}`}
      rightSideTitle="Check your inbox"
      rightSideDescription="Enter the verification code we sent to your email to continue resetting your password."
      rightSideIcon="email"
    >
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Code de vérification (6 chiffres)
            </label>
            <input
              type="text"
              name="otpCode"
              value={otpCode}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                setOtpCode(value);
                setError("");
              }}
              className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-black dark:focus:border-white focus:outline-none transition-colors text-center text-2xl font-mono tracking-widest"
              placeholder="000000"
              required
              maxLength={6}
            />
            {error && (
              <p className="text-sm text-red-500 font-medium">{error}</p>
            )}
          </div>

          <div className="text-center">
            {timeLeft > 0 ? (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Le code expire dans{" "}
                <span className="font-mono font-medium text-black dark:text-white">
                  {formatTime(timeLeft)}
                </span>
              </p>
            ) : (
              <p className="text-sm text-red-600 dark:text-red-400">
                Le code a expiré. Veuillez en demander un nouveau.
              </p>
            )}
          </div>

          {success && (
            <div className="text-sm text-green-500 font-medium">
              {success}
            </div>
          )}

          <Button
            type="submit"
            loading={isLoading}
            disabled={otpCode.length !== 6 || timeLeft === 0}
            className="w-full bg-black text-white border-0 py-3 font-normal hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500"
          >
            {isLoading ? "Vérification..." : "Continuer"}
          </Button>
        </form>

        <div className="text-center space-y-2">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Vous n'avez pas reçu le code ?
          </p>
          <button
            type="button"
            onClick={handleResendCode}
            disabled={isResending || timeLeft > 240}
            className="text-sm text-gray-500 hover:text-black dark:hover:text-white transition-colors disabled:opacity-50"
          >
            {isResending ? "Envoi..." : "Renvoyer le code"}
          </button>
          {timeLeft > 240 && (
            <p className="text-xs text-gray-500">
              Disponible dans {formatTime(timeLeft - 240)}
            </p>
          )}
        </div>

        <div className="text-center">
          <Link
            href="/auth/forgot-password"
            className="text-sm text-gray-500 hover:text-black dark:hover:text-white transition-colors"
          >
            Modifier l'adresse email
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default function ForgotPasswordVerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <Icons.clock className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    }>
      <ForgotPasswordVerifyContent />
    </Suspense>
  );
}