"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Chip } from "@heroui/chip";
import { Progress } from "@heroui/progress";
import { Spinner } from "@heroui/spinner";

// ========================================
// TYPES
// ========================================

interface ExportStats {
  enrollments: number;
  lessonProgress: number;
  certificates: number;
  bookmarks: number;
  reviews: number;
  totalDataPoints: number;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function ExportPage() {
  const [stats, setStats] = useState<ExportStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exportingType, setExportingType] = useState<string | null>(null);

  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    loadStats();
  }, [user]);

  // ========================================
  // CHARGEMENT DES STATISTIQUES
  // ========================================

  const loadStats = async () => {
    try {
      setIsLoading(true);
      
      const response = await fetch("/api/export?type=stats", {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Erreur chargement stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // ========================================
  // GESTION DES EXPORTS
  // ========================================

  const handleExport = async (type: string, format: string) => {
    try {
      setExportingType(`${type}-${format}`);

      const response = await fetch(`/api/export?type=${type}&format=${format}`, {
        credentials: "include"
      });

      if (response.ok) {
        // Déclencher le téléchargement
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        // Extraire le nom de fichier depuis les headers
        const contentDisposition = response.headers.get('Content-Disposition');
        const filename = contentDisposition 
          ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
          : `export-${type}-${format}-${Date.now()}`;
        
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        const data = await response.json();
        alert(data.error || "Erreur lors de l'export");
      }
    } catch (error: any) {
      console.error("Erreur export:", error);
      alert("Erreur lors de l'export");
    } finally {
      setExportingType(null);
    }
  };

  // ========================================
  // FORMATAGE
  // ========================================

  const formatFileSize = (dataPoints: number) => {
    // Estimation approximative de la taille des données
    const estimatedSize = dataPoints * 0.5; // ~500 bytes par point de donnée
    if (estimatedSize < 1024) return `${Math.round(estimatedSize)} B`;
    if (estimatedSize < 1024 * 1024) return `${Math.round(estimatedSize / 1024)} KB`;
    return `${Math.round(estimatedSize / (1024 * 1024) * 100) / 100} MB`;
  };

  // ========================================
  // RENDU
  // ========================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Spinner size="lg" color="primary" />
          <p className="text-gray-600 dark:text-gray-400">
            Chargement des informations d'export...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-ai-title font-bold text-black dark:text-white mb-2">
            Exporter mes données
          </h1>
          <p className="text-gray-600 dark:text-gray-400 font-ai-body">
            Téléchargez toutes vos données d'apprentissage dans différents formats
          </p>
        </div>

        {/* Aperçu des données */}
        {stats && (
          <Card className="border border-gray-200 dark:border-gray-800 mb-8">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Icons.chartBar className="w-5 h-5 text-ai" />
                <h2 className="text-xl font-ai-title font-semibold text-black dark:text-white">
                  Aperçu de vos données
                </h2>
              </div>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-ai-title font-bold text-blue-600 mb-1">
                    {stats.enrollments}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Inscriptions aux cours
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-ai-title font-bold text-green-600 mb-1">
                    {stats.lessonProgress}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Progressions de leçons
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-ai-title font-bold text-yellow-600 mb-1">
                    {stats.certificates}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Certificats obtenus
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-ai-title font-bold text-red-600 mb-1">
                    {stats.bookmarks}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Cours favoris
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-ai-title font-bold text-purple-600 mb-1">
                    {stats.reviews}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Avis donnés
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-ai-title font-bold text-ai mb-1">
                    {stats.totalDataPoints}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Points de données totaux
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Taille estimée des données
                  </span>
                  <span className="font-medium text-black dark:text-white">
                    {formatFileSize(stats.totalDataPoints)}
                  </span>
                </div>
                <Progress
                  value={Math.min((stats.totalDataPoints / 100) * 100, 100)}
                  className="w-full"
                />
              </div>
            </CardBody>
          </Card>
        )}

        {/* Options d'export */}
        <div className="space-y-6">
          {/* Export complet */}
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Icons.downloadIcon className="w-5 h-5 text-ai" />
                <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                  Export complet des données
                </h3>
              </div>
            </CardHeader>
            <CardBody>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Téléchargez toutes vos données d'apprentissage incluant les cours, progression, certificats, favoris et statistiques.
              </p>
              
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  onClick={() => handleExport("complete", "json")}
                  isLoading={exportingType === "complete-json"}
                  startContent={!exportingType && <Icons.fileText className="w-4 h-4" />}
                >
                  {exportingType === "complete-json" ? "Export..." : "Télécharger JSON"}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => handleExport("complete", "xml")}
                  isLoading={exportingType === "complete-xml"}
                  startContent={!exportingType && <Icons.fileText className="w-4 h-4" />}
                >
                  {exportingType === "complete-xml" ? "Export..." : "Télécharger XML"}
                </Button>
              </div>
            </CardBody>
          </Card>

          {/* Export des cours */}
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Icons.bookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                  Export des cours
                </h3>
              </div>
            </CardHeader>
            <CardBody>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Exportez uniquement vos données de cours et progression au format CSV pour une analyse facile.
              </p>
              
              <Button
                variant="outline"
                onClick={() => handleExport("courses", "csv")}
                isLoading={exportingType === "courses-csv"}
                startContent={!exportingType && <Icons.downloadIcon className="w-4 h-4" />}
              >
                {exportingType === "courses-csv" ? "Export..." : "Télécharger CSV"}
              </Button>
            </CardBody>
          </Card>

          {/* Informations importantes */}
          <Card className="border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950/20">
            <CardBody className="p-6">
              <div className="flex items-start gap-3">
                <Icons.info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-ai-title font-semibold text-black dark:text-white mb-2">
                    À propos de l'export des données
                  </h4>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <p>• Les données exportées incluent toutes vos informations d'apprentissage</p>
                    <p>• Les formats JSON et XML contiennent des données structurées complètes</p>
                    <p>• Le format CSV est optimisé pour l'analyse dans Excel ou Google Sheets</p>
                    <p>• Vos données personnelles sont protégées et exportées de manière sécurisée</p>
                    <p>• Les fichiers sont générés à la demande et ne sont pas stockés sur nos serveurs</p>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Protection des données */}
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardBody className="p-6">
              <div className="flex items-start gap-3">
                <Icons.shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-ai-title font-semibold text-black dark:text-white mb-2">
                    Protection et confidentialité
                  </h4>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <p>Conformément au RGPD, vous avez le droit d'accéder et de télécharger toutes vos données personnelles.</p>
                    <p>Si vous souhaitez supprimer votre compte et toutes vos données, contactez notre support.</p>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      startContent={<Icons.help className="w-4 h-4" />}
                    >
                      Centre d'aide
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      startContent={<Icons.email className="w-4 h-4" />}
                    >
                      Contacter le support
                    </Button>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}