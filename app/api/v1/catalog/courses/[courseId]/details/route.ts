import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;

    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }

    // Fetch complete course details with all nested relationships
    const course = await prisma.course.findUnique({
      where: {
        id: courseId,
        status: "PUBLISHED",
        isPublic: true
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          }
        },
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              include: {
                quiz: {
                  select: {
                    id: true,
                    title: true,
                    description: true,
                    passScore: true,
                    questions: {
                      select: {
                        id: true,
                        type: true,
                        question: true,
                        options: true,
                        correctAnswer: true,
                        explanation: true,
                      }
                    }
                  }
                },
                resources: {
                  select: {
                    id: true,
                    name: true,
                    type: true,
                    url: true,
                    size: true,
                    mimeType: true,
                  }
                },
                mediaFiles: {
                  select: {
                    id: true,
                    originalName: true,
                    fileName: true,
                    mimeType: true,
                    url: true,
                    thumbnailUrl: true,
                    category: true,
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
            modules: true
          }
        }
      }
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Transform the course data for better structure
    const transformedCourse = {
      ...course,
      tags: course.tags || [],
      previewLessons: course.previewLessons || [],
      modules: course.modules.map(module => ({
        ...module,
        lessons: module.lessons.map(lesson => ({
          ...lesson,
          hasQuiz: !!lesson.quiz,
          hasResources: lesson.resources.length > 0,
          hasMediaFiles: lesson.mediaFiles.length > 0,
          quiz: lesson.quiz ? {
            ...lesson.quiz,
            questions: lesson.quiz.questions.map(question => ({
              ...question,
              options: question.options || []
            }))
          } : null,
          resources: lesson.resources || [],
          mediaFiles: lesson.mediaFiles || []
        }))
      }))
    };

    return NextResponse.json({
      success: true,
      course: transformedCourse
    });

  } catch (error) {
    console.error('Error fetching course details:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}