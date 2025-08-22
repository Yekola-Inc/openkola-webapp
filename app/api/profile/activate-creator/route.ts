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

    // Vérifier que l'utilisateur existe et n'est pas déjà créateur
    const { prisma } = await import("@/lib/prisma/client");
    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        role: true,
        email: true,
        emailVerified: true,
        status: true,
      },
    });

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: "Utilisateur non trouvé" },
        { status: 404 },
      );
    }

    // Vérifier que l'email est vérifié
    if (!currentUser.emailVerified) {
      return NextResponse.json(
        { success: false, error: "Veuillez d'abord vérifier votre email" },
        { status: 400 },
      );
    }

    // Vérifier que le compte est actif
    if (currentUser.status !== "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          error: "Votre compte doit être actif pour devenir créateur",
        },
        { status: 400 },
      );
    }

    // Vérifier que l'utilisateur n'est pas déjà créateur
    if (currentUser.role === "CREATOR" || currentUser.role === "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Vous êtes déjà créateur de contenu" },
        { status: 400 },
      );
    }

    // Activer le mode créateur
    const updatedUser = await prisma.user.update({
      where: { id: decoded.userId },
      data: { role: "CREATOR" },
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
      message: "Mode créateur activé avec succès !",
      user: updatedUser,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Erreur serveur" },
      { status: 500 },
    );
  }
}
