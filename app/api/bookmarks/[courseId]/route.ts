import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { BookmarkService } from "@/lib/services/bookmark.service";

// ========================================
// GET - Vérifier si un cours est bookmarqué
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const authResult = await verifyAuth(request);
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { courseId } = await params;

    const isBookmarked = await BookmarkService.isBookmarked(authResult.userId, courseId);

    return NextResponse.json({
      success: true,
      isBookmarked
    });

  } catch (error: any) {
    console.error("Erreur vérification bookmark:", error);
    return NextResponse.json(
      { error: "Erreur lors de la vérification" },
      { status: 500 }
    );
  }
}