"use client";

import { useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { Icons } from "@/shared/components/icons";

export default function CatalogPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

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
          <p className="font-ai-body text-gray-600 dark:text-gray-400">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Redirection en cours
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-ai-title font-bold text-black dark:text-white mb-4">
            Catalogue des cours
          </h1>
          <p className="text-lg font-ai-body text-gray-600 dark:text-gray-300">
            Bienvenue {user.firstName || user.email} ! Découvrez nos cours de langues africaines.
          </p>
        </div>

        {/* Welcome Card */}
        <div className="bg-gradient-to-r from-ai/10 to-ai/20 rounded-2xl p-8 mb-8 border border-ai/20">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-ai rounded-xl flex items-center justify-center">
              <Icons.graduation className="h-6 w-6 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                Prêt à apprendre ?
              </h2>
              <p className="font-ai-body text-gray-700 dark:text-gray-300">
                Commencez votre voyage dans l'apprentissage des langues africaines
              </p>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Course Card 1 - Yoruba */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-ai transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-ai/20 rounded-lg flex items-center justify-center">
                <Icons.languages className="h-5 w-5 text-ai" />
              </div>
              <h3 className="text-xl font-ai-title font-bold text-black dark:text-white">
                Yoruba
              </h3>
            </div>
            <p className="font-ai-body text-gray-600 dark:text-gray-400 mb-4">
              Apprenez les bases du yoruba, parlé par plus de 40 millions de personnes.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-ai-body text-gray-500">12 leçons</span>
              <button className="px-4 py-2 bg-ai text-black font-ai-title font-medium rounded-lg hover:bg-ai/90 transition-colors">
                Commencer
              </button>
            </div>
          </div>

          {/* Course Card 2 - Swahili */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-ai transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-ai/20 rounded-lg flex items-center justify-center">
                <Icons.languages className="h-5 w-5 text-ai" />
              </div>
              <h3 className="text-xl font-ai-title font-bold text-black dark:text-white">
                Swahili
              </h3>
            </div>
            <p className="font-ai-body text-gray-600 dark:text-gray-400 mb-4">
              Découvrez le swahili, langue officielle de plusieurs pays d'Afrique de l'Est.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-ai-body text-gray-500">15 leçons</span>
              <button className="px-4 py-2 bg-ai text-black font-ai-title font-medium rounded-lg hover:bg-ai/90 transition-colors">
                Commencer
              </button>
            </div>
          </div>

          {/* Course Card 3 - Amharique */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-ai transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-ai/20 rounded-lg flex items-center justify-center">
                <Icons.languages className="h-5 w-5 text-ai" />
              </div>
              <h3 className="text-xl font-ai-title font-bold text-black dark:text-white">
                Amharique
              </h3>
            </div>
            <p className="font-ai-body text-gray-600 dark:text-gray-400 mb-4">
              Explorez l'amharique, langue officielle de l'Éthiopie avec son écriture unique.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-ai-body text-gray-500">10 leçons</span>
              <button className="px-4 py-2 bg-ai text-black font-ai-title font-medium rounded-lg hover:bg-ai/90 transition-colors">
                Commencer
              </button>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-ai/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Icons.users className="h-8 w-8 text-ai" />
            </div>
            <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white mb-2">
              10K+
            </h3>
            <p className="font-ai-body text-gray-600 dark:text-gray-400">
              Apprenants actifs
            </p>
          </div>
          
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-ai/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Icons.book className="h-8 w-8 text-ai" />
            </div>
            <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white mb-2">
              50+
            </h3>
            <p className="font-ai-body text-gray-600 dark:text-gray-400">
              Cours disponibles
            </p>
          </div>
          
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-ai/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Icons.trophy className="h-8 w-8 text-ai" />
            </div>
            <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white mb-2">
              95%
            </h3>
            <p className="font-ai-body text-gray-600 dark:text-gray-400">
              Taux de réussite
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}