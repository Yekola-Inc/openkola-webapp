"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { AuthLayout } from "@/shared/components/auth/auth-layout";
import { Icons } from "@/shared/components/icons";
import { useAuth } from "@/contexts/auth-context";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email");
  const otpSent = searchParams.get("otpSent");
  const message = searchParams.get("message");
  const { refreshUser } = useAuth();
  
  // Fetch l'email depuis localStorage si on vient de la page de login
  const [email, setEmail] = useState(() => {
    if (emailParam) return emailParam;
    if (typeof window !== 'undefined') {
      const storedEmail = localStorage.getItem("verificationEmail");
      if (storedEmail) {
        // Nettoyer localStorage après récupération
        localStorage.removeItem("verificationEmail");
        return storedEmail;
      }
    }
    return "";
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes en secondes
  
  // Afficher le message de succès si un OTP a été envoyé
  useEffect(() => {
    if (otpSent && message) {
      setSuccess(decodeURIComponent(message));
      setTimeout(() => setSuccess(""), 5000);
    }
  }, [otpSent, message]);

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
      const response = await fetch("/api/v1/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otpCode,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess("Email vérifié avec succès ! Redirection...");
        // Refresh l'état utilisateur
        await refreshUser();
        setTimeout(() => {
          router.push("/openkola-ai");
        }, 2000);
      } else {
        setError(result.error || "Code de vérification invalide");
      }
    } catch (error) {
      setError("Erreur de connexion. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsResending(true);
    setError("");

    try {
      const response = await fetch("/api/v1/auth/resend-otp", {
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
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center px-6">
        <div className="text-center">
          <Icons.error className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
            Lien invalide
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Cette page nécessite une adresse email valide.
          </p>
          <Button as={Link} href="/auth/register">
            Retour à l'inscription
          </Button>
        </div>
      </div>
    );
  }

  return (
    <AuthLayout
      title="Vérifiez votre email"
      subtitle={`Code envoyé à ${email}`}
      rightSideTitle="Almost there!"
      rightSideDescription="Check your email and enter the verification code to complete your registration."
      rightSideIcon="email"
    >

        <div className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-ai-title font-medium text-gray-900 dark:text-gray-100">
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
                  className="w-full px-4 py-3 border-0 border-b border-gray-200 dark:border-gray-800 bg-transparent text-black dark:text-white placeholder-gray-400 focus:border-ai dark:focus:border-ai focus:outline-none transition-colors text-center text-2xl font-ai-title tracking-widest"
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
                className="w-full bg-black text-white border-0 py-3 font-ai-title font-normal hover:bg-ai disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
              >
                {isLoading ? "Vérification..." : "Check le code"}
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
                href="/auth/register"
                className="text-sm text-gray-500 hover:text-black dark:hover:text-white transition-colors"
              >
                Modifier l'adresse email
              </Link>
            </div>
        </div>
    </AuthLayout>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <Icons.clock className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    }>
      <VerifyContent />
    </Suspense>
  );
}