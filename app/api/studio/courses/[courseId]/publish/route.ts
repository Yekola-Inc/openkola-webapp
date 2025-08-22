import { NextRequest, NextResponse } from "next/server";
import { studioService } from "@/modules/studio/studio.service";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// POST - Publier un cours
// ========================================

export async function POST(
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

    const course = await studioService.publishCourse(
      authResult.userId,
      params.courseId
    );

    return NextResponse.json(course);
  } catch (error: any) {
    console.error("Erreur lors de la publication du cours:", error);
    
    if (error.message.includes("non trouvé") || error.message.includes("non autorisé")) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    if (error.message.includes("doit avoir")) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Erreur lors de la publication du cours" },
      { status: 500 }
    );
  }
}

// ========================================
// DELETE - Dépublier un cours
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

    const course = await studioService.unpublishCourse(
      authResult.userId,
      params.courseId
    );

    return NextResponse.json(course);
  } catch (error: any) {
    console.error("Erreur lors de la dépublication du cours:", error);
    
    if (error.message.includes("non trouvé") || error.message.includes("non autorisé")) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Erreur lors de la dépublication du cours" },
      { status: 500 }
    );
  }
}