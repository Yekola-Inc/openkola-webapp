'use client';
import { Chip } from '@heroui/chip';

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

type Props = {
  course: Course;
  isSelecting: boolean;
  onSelect: (course: Course) => void;
};

export default function SimpleCourseCard({ course, isSelecting, onSelect }: Props) {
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

  return (
    <div 
      className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
        isSelecting 
          ? 'border-green-500 bg-green-50 dark:bg-green-950 shadow-lg scale-[1.02]'
          : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md bg-white dark:bg-gray-900'
      }`}
      onClick={() => {
        console.log('[SIMPLE CARD] Clicked:', course.title);
        onSelect(course);
      }}
    >
      <div className="flex items-start gap-3">
        {/* Language icon */}
        <div className="w-10 h-10 bg-black dark:bg-white rounded-lg flex items-center justify-center flex-shrink-0">
          <div className="text-white dark:text-black text-sm font-bold">
            {course.languageTaught.charAt(0).toUpperCase()}
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-black dark:text-white truncate flex-1">
              {course.title}
            </h4>
            {isSelecting && (
              <div className="animate-spin w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full" />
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
              {course._count.enrollments} inscrits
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
    </div>
  );
}