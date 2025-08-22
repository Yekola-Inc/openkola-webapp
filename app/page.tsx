"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { useTranslations } from "next-intl";
import { useAuth } from "@/contexts/auth-context";
import Link from "next/link";

export default function HomePage() {
  const t = useTranslations();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  // Rediriger si déjà connecté
  useEffect(() => {
    if (!isLoading && user) {
      router.push("/catalog");
    }
  }, [user, isLoading, router]);

  // Afficher un loader pendant la vérification d'auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-ai border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Ne pas afficher si déjà connecté (redirection en cours)
  if (user) {
    return null;
  }
  
  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Minimal Hero - Vercel/Apple inspired */}
      <section className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-4xl mx-auto text-center">
          {/* Minimal Logo */}
          <div className="mb-16">
            <div className="w-16 h-16 bg-black dark:bg-white mx-auto mb-8 flex items-center justify-center">
              <Icons.globeIcon className="h-8 w-8 text-white dark:text-black" />
            </div>
          </div>
          
          {/* Ultra Clean Typography */}
          <h1 className="text-7xl md:text-8xl lg:text-9xl font-light tracking-tight text-black dark:text-white mb-8">
            OpenKola
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-400 dark:text-gray-500 max-w-2xl mx-auto mb-16 font-light">
            {t("common.description")}
          </p>
          
          {/* Minimal CTA */}
          <div className="space-y-4">
            <Button 
              as={Link} 
              href="/auth/register" 
              size="lg" 
              className="bg-black text-white border-0 px-16 py-4 text-lg font-normal hover:bg-gray-800"
            >
              {t("common.create")}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
