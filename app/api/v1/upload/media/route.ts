import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { secureUploadService } from "@/lib/services/secure-upload.service";

// ========================================
// POST - Upload sécurisé de médias
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Vérification de l'authentification
    const authResult = await verifyAuth(request);

    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Seuls les créateurs et admins peuvent uploader des médias
    if (!["CREATOR", "ADMIN"].includes(authResult.role || "")) {
      return NextResponse.json(
        { error: "Permissions insuffisantes - rôle créateur requis" },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const category = formData.get("category") as string;
    const courseId = formData.get("courseId") as string;
    const lessonId = formData.get("lessonId") as string;

    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier fourni" },
        { status: 400 }
      );
    }

    if (!category || !["image", "video", "audio", "document"].includes(category)) {
      return NextResponse.json(
        { error: "Catégorie de fichier invalide (image, video, audio, document)" },
        { status: 400 }
      );
    }

    // Métadonnées additionnelles
    const additionalMetadata: Record<string, any> = {};
    if (courseId) additionalMetadata.courseId = courseId;
    if (lessonId) additionalMetadata.lessonId = lessonId;

    // Upload sécurisé
    const mediaFile = await secureUploadService.uploadFile(
      file,
      authResult.userId,
      category as any,
      additionalMetadata
    );

    return NextResponse.json({
      success: true,
      file: {
        id: mediaFile.id,
        originalName: mediaFile.originalName,
        url: mediaFile.url,
        mimeType: mediaFile.mimeType,
        size: mediaFile.size,
        category: category,
        uploadDate: mediaFile.uploadDate,
      }
    });

  } catch (error: any) {
    console.error("Erreur upload média:", error);
    
    // Messages d'erreur spécifiques
    if (error.message.includes("taille")) {
      return NextResponse.json(
        { error: error.message },
        { status: 413 } // Payload Too Large
      );
    }
    
    if (error.message.includes("type") || error.message.includes("autorisé")) {
      return NextResponse.json(
        { error: error.message },
        { status: 415 } // Unsupported Media Type
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de l'upload du fichier" },
      { status: 500 }
    );
  }
}

// ========================================
// GET - Liste des médias d'un utilisateur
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
    const category = searchParams.get("category");
    const courseId = searchParams.get("courseId");
    const lessonId = searchParams.get("lessonId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);

    // Récupération des médias depuis la base de données
    const result = await secureUploadService.getMediaFiles(authResult.userId, {
      category: category || undefined,
      courseId: courseId || undefined,
      lessonId: lessonId || undefined,
      page,
      limit,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });

  } catch (error: any) {
    console.error("Erreur récupération médias:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des médias" },
      { status: 500 }
    );
  }
}