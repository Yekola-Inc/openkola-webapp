import { NextRequest, NextResponse } from "next/server";
import { studioService } from "@/modules/studio/studio.service";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Récupérer un cours pour édition
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const course = await studioService.getCourseForEdit(
      authResult.userId,
      params.courseId
    );

    return NextResponse.json(course);
  } catch (error: any) {
    console.error("Erreur lors de la récupération du cours:", error);
    
    if (error.message.includes("non trouvé") || error.message.includes("non autorisé")) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Erreur serveur" },
      { status: 500 }
    );
  }
}

// ========================================
// PUT - Mettre à jour un cours
// ========================================

export async function PUT(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const data = await request.json();
    data.id = params.courseId;

    const course = await studioService.updateCourse(authResult.userId, data);

    return NextResponse.json(course);
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour du cours:", error);
    
    if (error.message.includes("non trouvé") || error.message.includes("non autorisé")) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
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
      { error: error.message || "Erreur lors de la mise à jour du cours" },
      { status: 500 }
    );
  }
}

// ========================================
// DELETE - Supprimer un cours
// ========================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    await studioService.deleteCourse(authResult.userId, params.courseId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Erreur lors de la suppression du cours:", error);
    
    if (error.message.includes("non trouvé") || error.message.includes("non autorisé")) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    if (error.message.includes("Impossible de supprimer")) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Erreur lors de la suppression du cours" },
      { status: 500 }
    );
  }
}