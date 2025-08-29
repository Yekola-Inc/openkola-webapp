import { NextRequest, NextResponse } from "next/server";
import { studioService } from "@/modules/studio/studio.service";
import { verifyAuth } from "@/lib/auth/auth-utils";

// ========================================
// POST - Create une nouvelle lesson
// ========================================

export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const data = await request.json();

    const lesson = await studioService.createLesson(authResult.userId, data);

    return NextResponse.json(lesson, { status: 201 });
  } catch (error: any) {

    if (
      error.message.includes("non trouvé") ||
      error.message.includes("non autorisé")
    ) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    if (error.name === "ZodError") {
      return NextResponse.json(
        {
          error: "Données invalides",
          details: error.errors,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: error.message || "Erreur lors de la création de la lesson" },
      { status: 500 },
    );
  }
}
