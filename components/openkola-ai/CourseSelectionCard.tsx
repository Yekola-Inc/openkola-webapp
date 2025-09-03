'use client';
import { useState, useEffect } from 'react';
import { Card, CardBody } from '@heroui/card';
import { Button } from '@heroui/button';
import { Input } from '@heroui/input';
import { Chip } from '@heroui/chip';
import { useChatStore } from '@/lib/openkola-ai/store';
import { useWs } from '@/lib/openkola-ai/wsClient';

type Course = {
  id: string;
  title: string;
  shortDescription?: string;
  languageTaught: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  tags: string[];
  coverImage?: string;
  creator: {
    firstName: string;
    lastName: string;
  };
  _count: {
    enrollments: number;
  };
  isEnrolled?: boolean;
};

export default function CourseSelectionCard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [selecting, setSelecting] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  const activeId = useChatStore(s => s.activeId);
  const setActiveConversation = useChatStore(s => s.setActiveConversation);
  const findConversationByCourse = useChatStore(s => s.findConversationByCourse);
  const createConversationWithCourse = useChatStore(s => s.createConversationWithCourse);
  const attachCourse = useChatStore(s => s.attachCourse);
  const { setCourseContext } = useWs(activeId);

  const filteredCourses: Course[] = courses.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.languageTaught.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  useEffect(() => {
    console.log('[DEBUG] CourseSelectionCard mounted, activeId:', activeId);
    console.log('[DEBUG] Starting to fetch courses...');
    fetchCourses();
  }, []);

  useEffect(() => {
    console.log('[DEBUG] Component state update:');
    console.log('[DEBUG] - Courses loaded:', courses.length);
    console.log('[DEBUG] - Loading:', loading);
    console.log('[DEBUG] - Selected course:', selectedCourse?.title || 'None');
    console.log('[DEBUG] - Selecting:', selecting || 'None');
  }, [courses, loading, selectedCourse, selecting]);


  const fetchCourses = async () => {
    console.log('[DEBUG] fetchCourses() called');
    setLoading(true);
    try {
      console.log('[DEBUG] Fetching from /api/v1/catalog/courses/public');
      const response = await fetch('/api/v1/catalog/courses/public');
      console.log('[DEBUG] Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('[DEBUG] Response data:', data);
        console.log('[DEBUG] Number of courses received:', data.courses?.length || 0);
        setCourses(data.courses || []);
      } else {
        console.error('[ERROR] Failed to fetch courses:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('[ERROR] Error fetching courses:', error);
    } finally {
      setLoading(false);
      console.log('[DEBUG] fetchCourses() finished, loading set to false');
    }
  };

  const fetchCourseDetails = async (courseId: string) => {
    try {
      const response = await fetch(`/api/v1/catalog/courses/${courseId}/details`);
      if (response.ok) {
        const data = await response.json();
        return data.course;
      } else {
        console.error('[ERROR] Failed to fetch course details:', response.statusText);
        return null;
      }
    } catch (error) {
      console.error('[ERROR] Error fetching course details:', error);
      return null;
    }
  };

  const handleCourseSelect = async (course: Course) => {
    console.log('🟢 [HANDLE] handleCourseSelect STARTED for:', course.title);
    console.log('🟢 [HANDLE] activeId:', activeId, 'courseId:', course.id);
    
    console.log('🟢 [HANDLE] Setting selecting state...');
    setSelecting(course.id);
    
    try {
      console.log('🟢 [HANDLE] Fetching course details...');
      const detailedCourse = await fetchCourseDetails(course.id);
      
      if (!detailedCourse) {
        console.error('❌ [ERROR] Could not fetch course details');
        return;
      }
      console.log('✅ [HANDLE] Course details fetched successfully');

      // Create enriched course context for AI
      const courseContext = {
        courseId: course.id,
        title: course.title,
        targetLanguage: course.languageTaught,
        level: course.level,
        description: course.shortDescription || course.title,
        tags: course.tags,
        instructor: `${course.creator.firstName} ${course.creator.lastName}`,
        enrollmentCount: course._count.enrollments,
        
        // Informations détaillées récupérées
        fullDescription: detailedCourse.description,
        modules: detailedCourse.modules?.map((module: any) => ({
          id: module.id,
          title: module.title,
          description: module.description,
          order: module.order,
          duration: module.duration,
          lessons: module.lessons?.map((lesson: any) => ({
            id: lesson.id,
            title: lesson.title,
            description: lesson.description,
            type: lesson.type,
            order: lesson.order,
            duration: lesson.duration,
            hasQuiz: lesson.hasQuiz,
            hasResources: lesson.hasResources,
            hasMediaFiles: lesson.hasMediaFiles,
            resourcesCount: lesson.resources?.length || 0,
            mediaFilesCount: lesson.mediaFiles?.length || 0
          })) || []
        })) || [],
        totalModules: detailedCourse._count?.modules || 0,
        totalLessons: detailedCourse.modules?.reduce((total: number, module: any) => 
          total + (module.lessons?.length || 0), 0) || 0
      };
      
      console.log('[DEBUG] Enhanced course context created with', courseContext.modules.length, 'modules');
      
      // Vérifier s'il existe déjà une conversation avec ce cours
      const existingConversation = findConversationByCourse(course.id);
      
      if (existingConversation) {
        // Ouvrir la conversation existante
        console.log('[DEBUG] Found existing conversation for course:', existingConversation.id);
        setActiveConversation(existingConversation.id);
        
        // Attacher immédiatement le cours enrichi au store
        attachCourse(existingConversation.id, courseContext);
        
        // Envoyer le contexte du cours via WebSocket
        setCourseContext(courseContext);
        
        // Marquer comme sélectionné
        setSelectedCourse(course);
        console.log('[DEBUG] Opened existing conversation and attached enhanced course context');
        
      } else {
        // Créer une nouvelle conversation avec le contexte enrichi du cours
        console.log('[DEBUG] Creating new conversation with enhanced course context...');
        const newConversationId = createConversationWithCourse(courseContext);
        
        // Envoyer le contexte du cours via WebSocket
        setCourseContext(courseContext);
        
        // Marquer comme sélectionné
        setSelectedCourse(course);
        console.log('[DEBUG] Created new conversation:', newConversationId, 'with enhanced course context attached');
      }
      
    } catch (error) {
      console.error('[ERROR] Failed to select course:', error);
    } finally {
      setSelecting(null);
    }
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
  };

  if (selectedCourse) {
    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-black dark:text-white">
              Course Context Activated
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {selectedCourse.title}
            </p>
          </div>
          <Button
            size="sm"
            variant="bordered"
            onPress={() => setSelectedCourse(null)}
          >
            Changer
          </Button>
        </div>
        
        <Card className="border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
          <CardBody className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                {selectedCourse.coverImage ? (
                  <img 
                    src={selectedCourse.coverImage} 
                    alt={selectedCourse.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback si l'image ne charge pas
                      (e.target as HTMLImageElement).style.display = 'none';
                      ((e.target as HTMLImageElement).nextElementSibling as HTMLElement)!.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div className={`w-full h-full flex items-center justify-center ${selectedCourse.coverImage ? 'hidden' : 'flex'} bg-black dark:bg-white`}>
                  <div className="text-white dark:text-black text-lg font-bold">
                    {selectedCourse.languageTaught.charAt(0).toUpperCase()}
                  </div>
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-black dark:text-white mb-1 truncate">
                  {selectedCourse.title}
                </h4>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Chip
                    size="sm"
                    color={levelColors[selectedCourse.level]}
                    variant="flat"
                  >
                    {levelLabels[selectedCourse.level]}
                  </Chip>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {selectedCourse.languageTaught}
                  </span>
                </div>
                
                {selectedCourse.shortDescription && (
                  <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                    {selectedCourse.shortDescription}
                  </p>
                )}
              </div>
            </div>
          </CardBody>
        </Card>
        
        <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-black dark:text-white font-medium mb-1">
            🤖 Assistant IA configuré
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Ask questions about this course, request specific exercises or cultural explanations.
          </p>
        </div>
        
        {/* Quick course-specific suggestions */}
        <div className="mt-4 space-y-2">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Suggestions for this course:</p>
          {[
            `How to start with ${selectedCourse.languageTaught}?`,
            `What are the basic words in ${selectedCourse.languageTaught}?`,
            `Explain ${selectedCourse.languageTaught} culture to me`,
            `Give me a ${selectedCourse.level.toLowerCase()} level exercise`
          ].map((suggestion, i) => (
            <button
              key={i}
              onClick={() => {
                // Cette fonction sera appelée quand l'utilisateur clique sur une suggestion
                console.log('Suggestion clicked:', suggestion);
              }}
              className="w-full text-left px-3 py-2 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 border border-gray-200 dark:border-gray-700"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
          Select a Course
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          The AI will be configured with the selected course context
        </p>
      </div>
      
      <Input
        size="sm"
        placeholder="Search for a course..."
        value={searchTerm}
        onValueChange={setSearchTerm}
        startContent={
          <div className="w-4 h-4 text-gray-400">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
            </svg>
          </div>
        }
      />
      
      <div className="flex-1 overflow-y-auto space-y-2 max-h-[400px] scrollbar-thin scrollbar-track-transparent scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full mx-auto mb-2" />
            <p className="text-sm text-gray-500">Loading courses...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500">
              {searchTerm ? `No courses found for "${searchTerm}"` : 'No courses available'}
            </p>
          </div>
        ) : (
          filteredCourses.map(courseItem => {
            const course = courseItem as Course;
            return (
            <Card 
              key={course.id} 
              className={(() => {
                const courseId = course.id;
                const isSelecting = selecting === courseId;
                const isSelected = (selectedCourse as Course | null)?.id === courseId;
                
                if (isSelecting) {
                  return 'transition-all duration-200 border border-green-500 bg-green-50 dark:bg-green-950 shadow-lg scale-[1.02]';
                } else if (isSelected) {
                  return 'transition-all duration-200 border border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-md ring-2 ring-blue-200 dark:ring-blue-800';
                } else {
                  return 'transition-all duration-200 border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md';
                }
              })()}
            >
              <CardBody className="p-3">
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                    {course.coverImage ? (
                      <img 
                        src={course.coverImage} 
                        alt={course.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback si l'image ne charge pas
                          (e.target as HTMLImageElement).style.display = 'none';
                          ((e.target as HTMLImageElement).nextElementSibling as HTMLElement)!.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className={`w-full h-full flex items-center justify-center ${course.coverImage ? 'hidden' : 'flex'} bg-black dark:bg-white`}>
                      <div className="text-white dark:text-black text-lg font-bold">
                        {course.languageTaught.charAt(0).toUpperCase()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-black dark:text-white truncate flex-1">
                        {course.title}
                      </h4>
                      {selecting === course.id && (
                        <div className="animate-spin w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full" />
                      )}
                      {(selectedCourse as Course | null)?.id === course.id && selecting !== course.id && (
                        <Chip size="sm" color="primary" variant="flat">
                          Actif
                        </Chip>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Chip
                        size="sm"
                        color={levelColors[course.level]}
                        variant="flat"
                      >
                        {levelLabels[course.level]}
                      </Chip>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {course.languageTaught}
                      </span>
                      <span className="text-xs text-gray-400">
                        {course._count.enrollments} enrolled
                      </span>
                    </div>
                    
                    {course.shortDescription && (
                      <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-1">
                        {course.shortDescription}
                      </p>
                    )}
                    
                    {course.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {course.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-xs rounded-full text-gray-600 dark:text-gray-400"
                          >
                            {tag}
                          </span>
                        ))}
                        {course.tags.length > 3 && (
                          <span className="px-2 py-0.5 text-xs text-gray-500">
                            +{course.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Bouton de sélection explicite */}
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-800">
                  <Button
                    size="sm"
                    color={(selectedCourse as Course | null)?.id === course.id ? "success" : "primary"}
                    variant={(selectedCourse as Course | null)?.id === course.id ? "flat" : "solid"}
                    className="w-full"
                    disabled={selecting === course.id}
                    onPress={() => {
                      console.log('🎯 [SELECT] Selection button clicked for:', course.title);
                      handleCourseSelect(course);
                    }}
                  >
                    {selecting === course.id ? (
                      <span className="flex items-center gap-2">
                        <div className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full" />
                        Sélection...
                      </span>
                    ) : (selectedCourse as Course | null)?.id === course.id ? (
                      <span className="flex items-center gap-2">
                        ✓ Active Course
                      </span>
                    ) : (
                      'Select this course'
                    )}
                  </Button>
                </div>
              </CardBody>
            </Card>
            );
          })
        )}
      </div>
    </div>
  );
}