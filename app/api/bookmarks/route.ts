import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { BookmarkService } from "@/lib/services/bookmark.service";

// ========================================
// GET - Récupérer les bookmarks de l'utilisateur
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
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");
    const sortBy = (searchParams.get("sortBy") || "recent") as "recent" | "title" | "rating";

    const result = await BookmarkService.getUserBookmarks(authResult.userId, {
      limit,
      offset,
      sortBy
    });

    return NextResponse.json({
      success: true,
      ...result
    });

  } catch (error: any) {
    console.error("Erreur API bookmarks:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des favoris" },
      { status: 500 }
    );
  }
}

// ========================================
// POST - Ajouter un cours aux favoris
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

    const body = await request.json();
    const { courseId } = body;

    if (!courseId) {
      return NextResponse.json(
        { error: "ID du cours requis" },
        { status: 400 }
      );
    }

    const result = await BookmarkService.addBookmark(authResult.userId, courseId);

    return NextResponse.json({
      message: "Ajouté aux favoris",
      ...result
    });

  } catch (error: any) {
    console.error("Erreur ajout bookmark:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de l'ajout aux favoris" },
      { status: 400 }
    );
  }
}

// ========================================
// DELETE - Retirer un cours des favoris
// ========================================

export async function DELETE(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json(
        { error: "ID du cours requis" },
        { status: 400 }
      );
    }

    const result = await BookmarkService.removeBookmark(authResult.userId, courseId);

    return NextResponse.json(result);

  } catch (error: any) {
    console.error("Erreur suppression bookmark:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de la suppression" },
      { status: 400 }
    );
  }
}