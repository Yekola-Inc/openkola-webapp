import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Non authentifié" },
        { status: 401 },
      );
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
        userId: string;
      };
    } catch (error) {
      return NextResponse.json(
        { success: false, error: "Token invalide" },
        { status: 401 },
      );
    }

    // Vérifier que l'utilisateur existe et est bien créateur
    const { prisma } = await import("@/lib/prisma/client");
    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true, email: true, status: true },
    });

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: "Utilisateur non trouvé" },
        { status: 404 },
      );
    }

    // Vérifier que l'utilisateur est bien créateur (pas admin)
    if (currentUser.role !== "CREATOR") {
      return NextResponse.json(
        {
          success: false,
          error:
            "Vous n'êtes pas créateur de contenu ou vous êtes administrateur",
        },
        { status: 400 },
      );
    }

    // Vérifier qu'il n'a pas de cours publiés (optionnel - pour éviter les problèmes)
    const publishedCourses = await prisma.course.count({
      where: {
        creatorId: decoded.userId,
        status: "PUBLISHED",
      },
    });

    if (publishedCourses > 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Vous ne pouvez pas désactiver le mode créateur car vous avez des cours publiés",
        },
        { status: 400 },
      );
    }

    // Désactiver le mode créateur
    const updatedUser = await prisma.user.update({
      where: { id: decoded.userId },
      data: { role: "USER" },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        emailVerified: true,
        status: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Mode créateur désactivé avec succès !",
      user: updatedUser,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Erreur serveur" },
      { status: 500 },
    );
  }
}
