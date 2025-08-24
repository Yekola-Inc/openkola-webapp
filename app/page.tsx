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
      {/* Hero Section - Vercel flat design */}
      <section className="min-h-screen flex items-center justify-center px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            {/* Logo avec indicateur de statut */}
            <div className="relative inline-block mb-12">
              <div className="w-20 h-20 bg-black dark:bg-white rounded-2xl flex items-center justify-center group hover:scale-105 transition-transform duration-300">
                <Icons.triangle className="h-10 w-10 text-white dark:text-black" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-black" />
            </div>
            
            {/* Titre principal avec gradient */}
            <div className="relative">
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-medium tracking-tight mb-6">
                <span className="bg-gradient-to-r from-black to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                  OpenKola
                </span>
              </h1>
              <div className="absolute inset-0 bg-gradient-to-r from-ai/20 to-accent/20 blur-3xl opacity-30 -z-10" />
            </div>
            
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-12 font-light leading-relaxed">
              {t("common.description")}
            </p>
            
            {/* Actions principales */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
              <Button 
                as={Link} 
                href="/auth/register" 
                size="lg"
                className="bg-black dark:bg-white text-white dark:text-black border-0 px-12 py-4 text-base font-medium hover:bg-gray-800 dark:hover:bg-gray-200 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <Icons.sparkles className="w-4 h-4 mr-2" />
                {t("common.create")}
              </Button>
              <Button 
                as={Link}
                href="/auth/login"
                variant="ghost"
                size="lg"
                className="px-12 py-4 text-base font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white rounded-xl"
              >
                {t("auth.signIn")}
                <Icons.chevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
          
          {/* Features grid - Vercel style */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {/* Feature 1 */}
            <div className="group relative p-8 rounded-2xl bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-800/50 hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Icons.graduation className="w-6 h-6 text-white dark:text-black" />
              </div>
              <h3 className="text-xl font-medium text-black dark:text-white mb-4">
                {t("homepage.features.learning.title")}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {t("homepage.features.learning.description")}
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="group relative p-8 rounded-2xl bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-800/50 hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Icons.sparkles className="w-6 h-6 text-white dark:text-black" />
              </div>
              <h3 className="text-xl font-medium text-black dark:text-white mb-4">
                {t("homepage.features.ai.title")}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {t("homepage.features.ai.description")}
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="group relative p-8 rounded-2xl bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-800/50 hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Icons.users className="w-6 h-6 text-white dark:text-black" />
              </div>
              <h3 className="text-xl font-medium text-black dark:text-white mb-4">
                {t("homepage.features.community.title")}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {t("homepage.features.community.description")}
              </p>
            </div>
          </div>
          
          {/* Stats section */}
          <div className="mt-32 text-center">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto">
              <div className="group">
                <div className="text-3xl md:text-4xl font-medium text-black dark:text-white mb-2 group-hover:scale-105 transition-transform duration-200">
                  10K+
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {t("homepage.stats.students")}
                </div>
              </div>
              <div className="group">
                <div className="text-3xl md:text-4xl font-medium text-black dark:text-white mb-2 group-hover:scale-105 transition-transform duration-200">
                  500+
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {t("homepage.stats.courses")}
                </div>
              </div>
              <div className="group">
                <div className="text-3xl md:text-4xl font-medium text-black dark:text-white mb-2 group-hover:scale-105 transition-transform duration-200">
                  50+
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {t("homepage.stats.instructors")}
                </div>
              </div>
              <div className="group">
                <div className="text-3xl md:text-4xl font-medium text-black dark:text-white mb-2 group-hover:scale-105 transition-transform duration-200">
                  98%
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {t("homepage.stats.satisfaction")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer minimal */}
      <footer className="border-t border-gray-200/50 dark:border-gray-800/50 bg-gray-50/30 dark:bg-gray-900/30 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center">
                <Icons.triangle className="h-4 w-4 text-white dark:text-black" />
              </div>
              <span className="text-lg font-medium text-black dark:text-white">OpenKola</span>
            </div>
            
            <div className="flex items-center gap-8 text-sm text-gray-600 dark:text-gray-400">
              <Link href="/about" className="hover:text-black dark:hover:text-white transition-colors">
                {t("footer.about")}
              </Link>
              <Link href="/privacy" className="hover:text-black dark:hover:text-white transition-colors">
                {t("footer.privacy")}
              </Link>
              <Link href="/contact" className="hover:text-black dark:hover:text-white transition-colors">
                {t("footer.contact")}
              </Link>
            </div>
            
            <div className="text-sm text-gray-500 dark:text-gray-500">
              © 2024 OpenKola. {t("footer.rights")}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
