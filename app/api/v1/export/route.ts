import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { ExportService } from "@/lib/services/export.service";

// ========================================
// GET - Exporter les données utilisateur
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
    const format = searchParams.get("format") || "json";
    const type = searchParams.get("type") || "complete";

    let data: string;
    let contentType: string;
    let filename: string;

    switch (type) {
      case "complete":
        switch (format) {
          case "json":
            data = await ExportService.exportUserDataAsJSON(authResult.userId);
            contentType = "application/json";
            filename = `openkola-data-export-${Date.now()}.json`;
            break;
          case "xml":
            data = await ExportService.exportUserDataAsXML(authResult.userId);
            contentType = "application/xml";
            filename = `openkola-data-export-${Date.now()}.xml`;
            break;
          default:
            return NextResponse.json(
              { error: "Format non supporté" },
              { status: 400 }
            );
        }
        break;

      case "courses":
        if (format === "csv") {
          data = await ExportService.exportCoursesCSV(authResult.userId);
          contentType = "text/csv";
          filename = `openkola-courses-export-${Date.now()}.csv`;
        } else {
          return NextResponse.json(
            { error: "Format CSV uniquement pour l'export des cours" },
            { status: 400 }
          );
        }
        break;

      case "stats":
        const stats = await ExportService.getExportStats(authResult.userId);
        return NextResponse.json({
          success: true,
          stats
        });

      default:
        return NextResponse.json(
          { error: "Type d'export non supporté" },
          { status: 400 }
        );
    }

    // Create la réponse with the bon content-type et les headers de téléchargement
    const response = new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-cache"
      }
    });

    return response;

  } catch (error: any) {
    console.error("Erreur API export:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de l'export des données" },
      { status: 500 }
    );
  }
}