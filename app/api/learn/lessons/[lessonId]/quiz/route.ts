import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { z } from "zod";

// ========================================
// SCHÉMA DE VALIDATION
// ========================================

const quizSubmissionSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string(),
    answer: z.string()
  }))
});

// ========================================
// GET - Récupérer le quiz d'une leçon
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const authResult = await verifyAuth(request);
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { lessonId } = await params;

    // Vérifier que la leçon existe
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { createdAt: "asc" }
            }
          }
        },
        module: {
          select: {
            courseId: true
          }
        }
      }
    });

    if (!lesson) {
      return NextResponse.json(
        { error: "Leçon non trouvée" },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est inscrit au cours
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: authResult.userId,
        courseId: lesson.module.courseId
      }
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Vous devez être inscrit au cours pour accéder au quiz" },
        { status: 403 }
      );
    }

    if (!lesson.quiz) {
      return NextResponse.json(
        { error: "Cette leçon n'a pas de quiz" },
        { status: 404 }
      );
    }

    // Récupérer la dernière tentative de l'utilisateur
    const lessonProgress = await prisma.lessonProgress.findUnique({
      where: {
        userId_lessonId: {
          userId: authResult.userId,
          lessonId: lessonId
        }
      }
    });

    // Retourner le quiz sans les réponses correctes
    return NextResponse.json({
      success: true,
      quiz: {
        id: lesson.quiz.id,
        title: lesson.quiz.title,
        description: lesson.quiz.description,
        passScore: lesson.quiz.passScore,
        questions: lesson.quiz.questions.map(q => ({
          id: q.id,
          question: q.question,
          type: q.type,
          options: q.options
        })),
        attempts: lessonProgress?.quizAttempts || 0,
        lastScore: lessonProgress?.lastQuizScore || null
      }
    });
  } catch (error: any) {
    console.error("Erreur récupération quiz:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du quiz" },
      { status: 500 }
    );
  }
}

// ========================================
// POST - Soumettre les réponses au quiz
// ========================================

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const authResult = await verifyAuth(request);
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { lessonId } = await params;
    const data = await request.json();
    const validatedData = quizSubmissionSchema.parse(data);

    // Vérifier que la leçon et le quiz existent
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        quiz: {
          include: {
            questions: true
          }
        },
        module: {
          select: {
            courseId: true
          }
        }
      }
    });

    if (!lesson || !lesson.quiz) {
      return NextResponse.json(
        { error: "Quiz non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est inscrit
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: authResult.userId,
        courseId: lesson.module.courseId
      }
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Vous devez être inscrit au cours" },
        { status: 403 }
      );
    }

    // Calculer le score
    let correctAnswers = 0;
    const results = [];

    for (const answer of validatedData.answers) {
      const question = lesson.quiz.questions.find(q => q.id === answer.questionId);
      
      if (!question) continue;

      const isCorrect = answer.answer === question.correctAnswer;
      if (isCorrect) correctAnswers++;

      results.push({
        questionId: question.id,
        userAnswer: answer.answer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation
      });
    }

    const score = (correctAnswers / lesson.quiz.questions.length) * 100;
    const passed = lesson.quiz.passScore ? score >= lesson.quiz.passScore : score >= 70;

    // Mettre à jour la progression
    const lessonProgress = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: authResult.userId,
          lessonId: lessonId
        }
      },
      update: {
        lastQuizScore: score,
        quizAttempts: { increment: 1 },
        isCompleted: passed || undefined,
        completedAt: passed ? new Date() : undefined
      },
      create: {
        userId: authResult.userId,
        lessonId: lessonId,
        lastQuizScore: score,
        quizAttempts: 1,
        isCompleted: passed,
        completedAt: passed ? new Date() : undefined
      }
    });

    return NextResponse.json({
      success: true,
      score: Math.round(score),
      passed,
      results,
      attempts: lessonProgress.quizAttempts,
      message: passed 
        ? "Félicitations ! Vous avez réussi le quiz." 
        : "Vous n'avez pas atteint le score minimum. Réessayez !"
    });
  } catch (error: any) {
    console.error("Erreur soumission quiz:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Données invalides", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de la soumission du quiz" },
      { status: 500 }
    );
  }
}