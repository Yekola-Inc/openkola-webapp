import { NextRequest, NextResponse } from "next/server";
import { studioService } from "@/modules/studio/studio.service";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Liste des cours du créateur
// ========================================

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const result = await studioService.getCoursesByCreator(
      authResult.userId,
      page,
      limit
    );

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Erreur lors de la récupération des cours:", error);
    return NextResponse.json(
      { error: error.message || "Erreur serveur" },
      { status: 500 }
    );
  }
}

// ========================================
// POST - Créer un nouveau cours
// ========================================

export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const data = await request.json();

    const course = await studioService.createCourse(authResult.userId, data);

    return NextResponse.json(course, { status: 201 });
  } catch (error: any) {
    console.error("Erreur lors de la création du cours:", error);
    
    if (error.message.includes("Accès non autorisé")) {
      return NextResponse.json(
        { error: error.message },
        { status: 403 }
      );
    }

    if (error.name === "ZodError") {
      return NextResponse.json(
        { 
          error: "Données invalides",
          details: error.errors
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Erreur lors de la création du cours" },
      { status: 500 }
    );
  }
}