"use client";

import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { useTranslations } from "next-intl";

// ========================================
// TYPES
// ========================================

interface ProgressData {
  courseName: string;
  progress: number;
  completedLessons: number;
  totalLessons: number;
  currentStreak: number;
  certificateEarned?: boolean;
}

interface ProgressShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  progressData: ProgressData;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function ProgressShareModal({
  isOpen,
  onClose,
  progressData
}: ProgressShareModalProps) {
  const [customMessage, setCustomMessage] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const t = useTranslations();

  const generateShareText = () => {
    const action = progressData.certificateEarned 
      ? t('modal.progressShare.progressActions.completed')
      : t('modal.progressShare.progressActions.progressed');
    
    const baseMessage = customMessage || 
      `🎉 ${t('modal.progressShare.progressText', { action, courseName: progressData.courseName })}`;

    const stats = [
      `📚 ${t('modal.progressShare.stats.progress', { percent: progressData.progress })}`,
      `✅ ${t('modal.progressShare.stats.lessons', { completed: progressData.completedLessons, total: progressData.totalLessons })}`,
      progressData.currentStreak > 0 ? `🔥 ${t('modal.progressShare.stats.streak', { days: progressData.currentStreak })}` : null,
      progressData.certificateEarned ? `🏆 ${t('modal.progressShare.stats.certificate')}` : null
    ].filter(Boolean);

    return `${baseMessage}\n\n${stats.join('\n')}\n\n#OpenKola #Apprentissage #Langues`;
  };

  const handleShare = async (platform: string) => {
    setIsSharing(true);
    const shareText = generateShareText();

    try {
      switch (platform) {
        case "copy":
          await navigator.clipboard.writeText(shareText);
          alert(t('modal.progressShare.messages.copied'));
          break;
        case "twitter":
          const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
          window.open(twitterUrl, "_blank");
          break;
      }
    } catch (error) {
      console.error("Erreur lors du partage:", error);
      alert(t('modal.progressShare.messages.shareError'));
    } finally {
      setIsSharing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-black rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-ai-title font-bold text-black dark:text-white">
                {t('modal.progressShare.title')}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('modal.progressShare.subtitle')}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              <Icons.close className="w-5 h-5" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Aperçu de la progression */}
            <Card className="border border-ai/20 bg-gradient-to-r from-ai/5 to-ai/10">
              <CardBody className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-ai/10 rounded-full flex items-center justify-center">
                    {progressData.certificateEarned ? (
                      <Icons.award className="w-8 h-8 text-ai" />
                    ) : (
                      <Icons.target className="w-8 h-8 text-ai" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-ai-title font-bold text-lg text-black dark:text-white mb-2">
                      {progressData.courseName}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Chip size="sm" variant="flat" color="primary">
                        {t('modal.progressShare.stats.completed', { percent: progressData.progress })}
                      </Chip>
                      <Chip size="sm" variant="flat">
                        {t('modal.progressShare.stats.lessonsCount', { completed: progressData.completedLessons, total: progressData.totalLessons })}
                      </Chip>
                      {progressData.currentStreak > 0 && (
                        <Chip size="sm" variant="flat" className="bg-orange-100 text-orange-700">
                          🔥 {t('modal.progressShare.stats.streakDays', { days: progressData.currentStreak })}
                        </Chip>
                      )}
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Message personnalisé */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('modal.progressShare.customMessage')}
              </label>
              <textarea
                className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-black text-black dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-ai/20 focus:border-ai"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder={t('modal.progressShare.messagePlaceholder')}
                rows={3}
              />
            </div>

            {/* Aperçu du message */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('modal.progressShare.previewTitle')}
              </h4>
              <div className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                {generateShareText()}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
            <Button
              variant="ghost"
              onClick={onClose}
            >
              {t('modal.progressShare.actions.cancel')}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleShare("copy")}
              isLoading={isSharing}
              startContent={<Icons.downloadIcon className="w-4 h-4" />}
            >
              {t('modal.progressShare.actions.copy')}
            </Button>
            <Button
              variant="primary"
              onClick={() => handleShare("twitter")}
              isLoading={isSharing}
            >
              {t('modal.progressShare.actions.share')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}