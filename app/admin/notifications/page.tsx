"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function AdminNotificationsPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);

  // ========================================
  // TRAITEMENT DE LA QUEUE
  // ========================================

  const processQueue = async () => {
    try {
      setIsProcessing(true);
      
      const response = await fetch('/api/v1/admin/notifications/queue', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_CRON_SECRET || 'dev-secret'}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      setLastResult(result);

      if (response.ok) {
        console.log("Queue traitée avec succès:", result);
      } else {
        console.error("Erreur traitement queue:", result);
      }
    } catch (error) {
      console.error("Erreur traitement queue:", error);
      setLastResult({
        success: false,
        error: "Erreur de connexion"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // ========================================
  // ENVOI D'EMAIL DE TEST
  // ========================================

  const sendTestEmail = async () => {
    try {
      // Simulation d'envoi d'email de test
      console.log("📧 Email de test envoyé (simulation)");
      setLastResult({
        success: true,
        message: "Email de test envoyé (simulation)",
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Erreur envoi email test:", error);
    }
  };

  // ========================================
  // RENDU
  // ========================================

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-ai-title font-bold text-black dark:text-white mb-2">
            Gestion des Notifications
          </h1>
          <p className="text-gray-600 dark:text-gray-400 font-ai-body">
            Administration des notifications email et in-app
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Actions principales */}
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Icons.notification className="w-5 h-5 text-ai" />
                <h2 className="text-xl font-ai-title font-semibold text-black dark:text-white">
                  Actions de Notification
                </h2>
              </div>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div>
                  <h3 className="font-ai-title font-medium text-black dark:text-white mb-2">
                    Traitement de la Queue
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Traite tous les emails en attente, envoie les rappels d'activité et nettoie les anciennes notifications.
                  </p>
                  <Button
                    onClick={processQueue}
                    isLoading={isProcessing}
                    startContent={!isProcessing && <Icons.rotateRight className="w-4 h-4" />}
                    className="w-full"
                  >
                    {isProcessing ? "Traitement..." : "Traiter la Queue"}
                  </Button>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
                  <h3 className="font-ai-title font-medium text-black dark:text-white mb-2">
                    Email de Test
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Envoie un email de test pour vérifier la configuration.
                  </p>
                  <Button
                    onClick={sendTestEmail}
                    variant="outline"
                    startContent={<Icons.email className="w-4 h-4" />}
                    className="w-full"
                  >
                    Envoyer Email de Test
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Résultats */}
          {lastResult && (
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Icons.chartBar className="w-5 h-5 text-green-600" />
                  <h2 className="text-xl font-ai-title font-semibold text-black dark:text-white">
                    Dernier Résultat
                  </h2>
                </div>
              </CardHeader>
              <CardBody>
                <div className={`p-4 rounded-lg ${
                  lastResult.success 
                    ? "bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800"
                    : "bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800"
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {lastResult.success ? (
                      <Icons.checkCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <Icons.error className="w-5 h-5 text-red-600" />
                    )}
                    <span className={`font-medium ${
                      lastResult.success ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"
                    }`}>
                      {lastResult.success ? "Succès" : "Erreur"}
                    </span>
                  </div>
                  
                  <div className="text-sm space-y-1">
                    {lastResult.message && (
                      <p className="text-gray-700 dark:text-gray-300">{lastResult.message}</p>
                    )}
                    
                    {lastResult.stats && (
                      <div className="mt-3 space-y-1">
                        <p className="text-gray-600 dark:text-gray-400">
                          📧 Rappels envoyés: {lastResult.stats.remindersSent}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400">
                          🗑️ Notifications supprimées: {lastResult.stats.notificationsDeleted}
                        </p>
                      </div>
                    )}
                    
                    {lastResult.timestamp && (
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        {new Date(lastResult.timestamp).toLocaleString('fr-FR')}
                      </p>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Informations sur les notifications */}
        <Card className="border border-gray-200 dark:border-gray-800 mt-8">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Icons.info className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-ai-title font-semibold text-black dark:text-white">
                Types de Notifications Email
              </h2>
            </div>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-ai-title font-medium text-black dark:text-white mb-2">
                  Notifications Automatiques
                </h3>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Email de bienvenue à l'inscription</li>
                  <li>• Confirmation d'inscription à un cours</li>
                  <li>• Notification de completion de cours</li>
                  <li>• Email de certificat obtenu</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-ai-title font-medium text-black dark:text-white mb-2">
                  Rappels et Maintenance
                </h3>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Rappels d'activité (utilisateurs inactifs 7+ jours)</li>
                  <li>• Nettoyage des notifications lues (30+ jours)</li>
                  <li>• Traitement de la queue d'emails</li>
                  <li>• Notifications de milestones d'apprentissage</li>
                </ul>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Configuration Cron */}
        <Card className="border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950/20 mt-8">
          <CardBody className="p-6">
            <div className="flex items-start gap-3">
              <Icons.clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-ai-title font-semibold text-black dark:text-white mb-2">
                  Configuration Cron Job
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Pour automatiser le traitement des notifications, configurez un cron job qui appelle l'endpoint suivant:
                </p>
                <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-700 rounded p-3 font-mono text-sm">
                  <div className="mb-2">
                    <strong>URL:</strong> POST /api/v1/admin/notifications/queue
                  </div>
                  <div className="mb-2">
                    <strong>Header:</strong> Authorization: Bearer CRON_SECRET
                  </div>
                  <div>
                    <strong>Fréquence suggérée:</strong> Tous les jours à 9h00
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}