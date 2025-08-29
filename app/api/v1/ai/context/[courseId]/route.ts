import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { prisma } from "@/lib/prisma/client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { courseId } = await params;

    // Special case for catalog
    if (courseId === 'catalog') {
      const catalogContext = {
        course: {
          title: 'Course Catalog',
          languageTaught: 'Multiple Languages',
          level: 'All Levels',
          type: 'CATALOG',
          region: 'Global'
        },
        learner: {
          name: 'Course Explorer'
        },
        progress: {
          overallProgress: 0,
          completedLessons: 0,
          totalLessons: 1
        },
        teachingContext: `AI Assistant for OpenKola course discovery.

ROLE: Help discover and choose African language courses. Recommend courses adapted to interests and learning objectives. Provide information about available languages, cultures and levels.`
      };
      return NextResponse.json(catalogContext);
    }

    // Retrieve all course data with complete relations
    const courseData = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
            bio: true
          }
        },
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              include: {
                quiz: {
                  include: {
                    questions: {
                      select: {
                        question: true,
                        type: true,
                        explanation: true
                      }
                    }
                  }
                },
                resources: {
                  select: {
                    name: true,
                    type: true,
                    url: true
                  }
                },
                progress: {
                  where: { userId: authResult.userId },
                  select: {
                    isCompleted: true,
                    completedAt: true,
                    lastQuizScore: true,
                    quizAttempts: true
                  }
                }
              }
            }
          }
        },
        enrollments: {
          where: { userId: authResult.userId },
          select: {
            startedAt: true,
            completedAt: true,
            progress: true
          }
        },
        reviews: {
          where: { userId: authResult.userId },
          select: {
            rating: true,
            comment: true
          }
        },
        certificates: {
          where: { userId: authResult.userId },
          select: {
            issuedAt: true,
            finalScore: true
          }
        }
      }
    });

    if (!courseData) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Check enrollment (optional - allows context even without enrollment)
    const enrollment = courseData.enrollments[0] || {
      startedAt: new Date(),
      completedAt: null,
      progress: 0
    };

    // Retrieve complete user profile
    const userProfile = await prisma.user.findUnique({
      where: { id: authResult.userId },
      select: {
        firstName: true,
        lastName: true,
        languagesKnown: true,
        languagesLearning: true,
        country: true,
        city: true
      }
    });

    // Calculate progress statistics
    const allLessons = courseData.modules.flatMap(m => m.lessons);
    const completedLessons = allLessons.filter(l => l.progress[0]?.isCompleted);
    const currentLesson = allLessons.find(l => !l.progress[0]?.isCompleted) || allLessons[0];
    
    // Identify struggling areas (failed quizzes or multiple attempts)
    const strugglingAreas = allLessons
      .filter(l => l.progress[0]?.quizAttempts > 2 || (l.progress[0]?.lastQuizScore && l.progress[0].lastQuizScore < 70))
      .map(l => ({ lessonTitle: l.title, attempts: l.progress[0]?.quizAttempts, score: l.progress[0]?.lastQuizScore }));

    // Retrieve recent user comments/questions
    const recentComments = await prisma.comment.findMany({
      where: {
        userId: authResult.userId,
        courseId: courseId
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        content: true,
        createdAt: true
      }
    });

    // Build enriched context
    const aiContext = {
      // Basic course information
      course: {
        id: courseData.id,
        title: courseData.title,
        description: courseData.description,
        shortDescription: courseData.shortDescription,
        languageTaught: courseData.languageTaught,
        level: courseData.level,
        type: courseData.type,
        region: courseData.region,
        tags: courseData.tags,
        rating: courseData.rating,
        creator: {
          name: `${courseData.creator.firstName} ${courseData.creator.lastName}`,
          bio: courseData.creator.bio
        }
      },
      
      // Learner profile
      learner: {
        name: `${userProfile?.firstName} ${userProfile?.lastName}`,
        languagesKnown: userProfile?.languagesKnown,
        languagesLearning: userProfile?.languagesLearning,
        location: userProfile?.country ? `${userProfile.city || ''}, ${userProfile.country}` : null
      },

      // Current progress
      progress: {
        enrolledSince: enrollment.startedAt,
        completedAt: enrollment.completedAt,
        overallProgress: enrollment.progress,
        totalLessons: allLessons.length,
        completedLessons: completedLessons.length,
        remainingLessons: allLessons.length - completedLessons.length,
        currentLesson: currentLesson ? {
          id: currentLesson.id,
          title: currentLesson.title,
          type: currentLesson.type,
          moduleTitle: courseData.modules.find(m => m.lessons.some(l => l.id === currentLesson.id))?.title
        } : null
      },

      // Course structure
      structure: courseData.modules.map(module => ({
        id: module.id,
        title: module.title,
        description: module.description,
        lessonsCount: module.lessons.length,
        completedLessonsCount: module.lessons.filter(l => l.progress[0]?.isCompleted).length,
        lessons: module.lessons.map(lesson => ({
          id: lesson.id,
          title: lesson.title,
          type: lesson.type,
          duration: lesson.duration,
          isCompleted: lesson.progress[0]?.isCompleted || false,
          hasQuiz: !!lesson.quiz,
          quizScore: lesson.progress[0]?.lastQuizScore,
          quizAttempts: lesson.progress[0]?.quizAttempts || 0,
          resourcesCount: lesson.resources.length
        }))
      })),

      // Struggling areas
      strugglingAreas,

      // Interaction history
      recentActivity: {
        comments: recentComments.map(c => ({
          content: c.content,
          date: c.createdAt
        })),
        lastActive: new Date(),
        userReview: courseData.reviews[0] ? {
          rating: courseData.reviews[0].rating,
          comment: courseData.reviews[0].comment
        } : null
      },

      // Certificate (if obtained)
      certificate: courseData.certificates[0] ? {
        issuedAt: courseData.certificates[0].issuedAt,
        finalScore: courseData.certificates[0].finalScore
      } : null,

      // Generated teaching context
      teachingContext: generateTeachingContext(courseData, enrollment, strugglingAreas, currentLesson)
    };

    return NextResponse.json(aiContext);

  } catch (error) {
    console.error("Error retrieving AI context:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

// Function to generate teaching context
function generateTeachingContext(courseData: any, enrollment: any, strugglingAreas: any[], currentLesson: any) {
  const progressPercentage = enrollment.progress;
  const isStruggling = strugglingAreas.length > 0;

  // Very short context (< 500 words)
  let context = `Assistant IA pour cours "${courseData.title}" (${courseData.languageTaught}, niveau ${courseData.level}).

APPRENANT: ${progressPercentage}% completed`;

  if (currentLesson) {
    context += `, current lesson: "${currentLesson.title}"`;
  }

  if (isStruggling) {
    context += `. Struggling with: ${strugglingAreas.slice(0, 2).map(area => area.lessonTitle).join(', ')}`;
  }

  context += `.

ROLE: Help with the course, adapted to ${courseData.level} level. Be encouraging and precise.`;

  // Ensure context doesn't exceed 500 words
  const words = context.split(' ');
  if (words.length > 500) {
    context = words.slice(0, 500).join(' ') + '...';
  }

  return context;
}