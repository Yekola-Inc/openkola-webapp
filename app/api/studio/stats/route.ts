import { NextRequest, NextResponse } from "next/server";
import { studioService } from "@/modules/studio/studio.service";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// GET - Statistiques du studio créateur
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

    const stats = await studioService.getStudioStats(authResult.userId);

    return NextResponse.json(stats);
  } catch (error: any) {
    console.error("Erreur lors de la récupération des statistiques:", error);
    return NextResponse.json(
      { error: error.message || "Erreur serveur" },
      { status: 500 }
    );
  }
}