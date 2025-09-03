import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from '@/lib/jwt';

export async function POST(request: NextRequest) {
  try {
    // Vérification du token d'authentification
    const authHeader = request.headers.get("authorization");
    const token =
      authHeader?.replace("Bearer ", "") ||
      request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token d'accès manquant" },
        { status: 401 }
      );
    }

    const decoded = verifyAccessToken(token);

    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { success: false, error: "Token invalide" },
        { status: 401 }
      );
    }

    const userId = decoded.userId;

    const body = await request.json();
    const { courseId } = body;

    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }

    // Import Prisma ici pour éviter les problèmes d'import
    const { prisma } = await import('@/lib/prisma/client');

    // Vérifier si le cours existe
    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      return NextResponse.json(
        { success: false, error: 'Cours non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier si l'utilisateur n'est pas déjà inscrit
    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: userId,
          courseId: courseId
        }
      }
    });

    if (existingEnrollment) {
      return NextResponse.json(
        { success: false, error: 'Déjà inscrit à ce cours' },
        { status: 409 }
      );
    }

    // Créer l'inscription
    const enrollment = await prisma.enrollment.create({
      data: {
        userId: userId,
        courseId: courseId,
        startedAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      enrollment: {
        id: enrollment.id,
        courseId: enrollment.courseId,
        startedAt: enrollment.startedAt
      }
    });

  } catch (error) {
    console.error('Enrollment error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Vérification du token d'authentification
    const authHeader = request.headers.get("authorization");
    const token =
      authHeader?.replace("Bearer ", "") ||
      request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token d'accès manquant" },
        { status: 401 }
      );
    }

    const decoded = verifyAccessToken(token);

    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { success: false, error: "Token invalide" },
        { status: 401 }
      );
    }

    const userId = decoded.userId;

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    // Import Prisma ici pour éviter les problèmes d'import
    const { prisma } = await import('@/lib/prisma/client');

    if (courseId) {
      // Vérifier une inscription spécifique
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: userId,
            courseId: courseId
          }
        }
      });

      return NextResponse.json({
        success: true,
        enrolled: !!enrollment,
        enrollment: enrollment
      });
    } else {
      // Récupérer toutes les inscriptions de l'utilisateur
      const enrollments = await prisma.enrollment.findMany({
        where: {
          userId: userId
        },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              slug: true,
              coverImage: true,
              description: true
            }
          }
        }
      });

      return NextResponse.json({
        success: true,
        enrollments: enrollments
      });
    }

  } catch (error) {
    console.error('Get enrollments error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}