'use client';
import { useChatStore } from '@/lib/openkola-ai/store';
import { Chip } from '@heroui/chip';
import { Button } from '@heroui/button';

export default function CourseContextPanel() {
  const conv = useChatStore(s => s.getActive());
  const detachCourse = useChatStore(s => s.detachCourse);
  const updateConversation = useChatStore(s => s.updateConversation);
  
  if (!conv?.courseContext) {
    return null;
  }

  const { courseContext } = conv;

  const handleDetachCourse = () => {
    if (!conv?.id) return;
    
    // Détacher le cours de la conversation
    detachCourse(conv.id);
    
    // Remettre le titre par défaut
    updateConversation(conv.id, {
      title: 'New Conversation'
    });
  };

  const levelColors = {
    BEGINNER: 'success',
    INTERMEDIATE: 'warning', 
    ADVANCED: 'danger'
  } as const;

  const levelLabels = {
    BEGINNER: 'Débutant',
    INTERMEDIATE: 'Intermédiaire',
    ADVANCED: 'Avancé'
  } as const;

  return (
    <div className="p-4 space-y-4">
      {/* Course header */}
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-black dark:text-white text-sm mb-1 truncate">
            {courseContext.title}
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Cours configuré pour l'IA
          </p>
        </div>
        <Button
          size="sm"
          variant="light"
          onPress={handleDetachCourse}
          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          ✕
        </Button>
      </div>

      {/* Course details card */}
      <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-3">
        <div className="flex items-start gap-3">
          {/* Language icon */}
          <div className="w-10 h-10 bg-black dark:bg-white rounded-lg flex items-center justify-center flex-shrink-0">
            <div className="text-white dark:text-black text-sm font-bold">
              {courseContext.targetLanguage?.charAt(0).toUpperCase()}
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Chip
                size="sm"
                color={levelColors[courseContext.level as keyof typeof levelColors]}
                variant="flat"
              >
                {levelLabels[courseContext.level as keyof typeof levelLabels]}
              </Chip>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {courseContext.targetLanguage}
              </span>
            </div>
            
            {courseContext.description && (
              <p className="text-xs text-gray-700 dark:text-gray-300 mb-2 line-clamp-2">
                {courseContext.description}
              </p>
            )}
            
            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
              <span>{courseContext.enrollmentCount} inscrits</span>
              {courseContext.instructor && (
                <span>par {courseContext.instructor}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Course tags */}
      {courseContext.tags && courseContext.tags.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">
            Sujets du cours :
          </h4>
          <div className="flex flex-wrap gap-1">
            {courseContext.tags.slice(0, 6).map((tag: string, index: number) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-200 dark:bg-gray-800 text-xs rounded-full text-gray-600 dark:text-gray-400 border"
              >
                {tag}
              </span>
            ))}
            {courseContext.tags.length > 6 && (
              <span className="px-2 py-1 text-xs text-gray-500">
                +{courseContext.tags.length - 6} autres
              </span>
            )}
          </div>
        </div>
      )}

      {/* AI context info */}
      <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-4 h-4 bg-green-500 rounded-full" />
          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
            IA contextuelle active
          </span>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          L'assistant comprend maintenant le contexte de ce cours et peut fournir des réponses 
          spécifiques au {courseContext.targetLanguage} niveau {levelLabels[courseContext.level as keyof typeof levelLabels]?.toLowerCase()}.
        </p>
      </div>

      {/* Quick actions */}
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">
          Actions rapides :
        </h4>
        <div className="grid grid-cols-1 gap-1">
          {[
            `Commencer le ${courseContext.targetLanguage}`,
            `Exercice niveau ${levelLabels[courseContext.level as keyof typeof levelLabels]?.toLowerCase()}`,
            `Culture ${courseContext.targetLanguage}`,
            'Vocabulaire de base'
          ].map((action, i) => (
            <button
              key={i}
              className="w-full text-left px-3 py-2 text-xs bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 border border-gray-200 dark:border-gray-800"
              onClick={() => {
                console.log('Quick action clicked:', action);
                // Ici, on pourrait envoyer le message automatiquement
              }}
            >
              {action}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}