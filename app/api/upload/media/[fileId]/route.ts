import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { secureUploadService } from "@/lib/services/secure-upload.service";

// ========================================
// DELETE - Supprimer un média
// ========================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await params;
  try {
    const authResult = await verifyAuth(request);

    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Seuls les créateurs et admins peuvent supprimer des médias
    if (!["CREATOR", "ADMIN"].includes(authResult.role || "")) {
      return NextResponse.json(
        { error: "Permissions insuffisantes - rôle créateur requis" },
        { status: 403 }
      );
    }

    if (!fileId) {
      return NextResponse.json(
        { error: "ID de fichier manquant" },
        { status: 400 }
      );
    }

    // Suppression du média
    const success = await secureUploadService.deleteMediaFile(fileId, authResult.userId);

    if (!success) {
      return NextResponse.json(
        { error: "Fichier non trouvé ou déjà supprimé" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Média supprimé avec succès",
    });

  } catch (error: any) {
    console.error("Erreur suppression média:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du fichier" },
      { status: 500 }
    );
  }
}

// ========================================
// GET - Récupérer les détails d'un média
// ========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await params;
  try {
    const authResult = await verifyAuth(request);

    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    if (!fileId) {
      return NextResponse.json(
        { error: "ID de fichier manquant" },
        { status: 400 }
      );
    }

    // Récupération des détails du média
    const mediaFile = await secureUploadService.getMediaFileById(fileId, authResult.userId);

    if (!mediaFile) {
      return NextResponse.json(
        { error: "Fichier non trouvé" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      file: mediaFile,
    });

  } catch (error: any) {
    console.error("Erreur récupération média:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du fichier" },
      { status: 500 }
    );
  }
}