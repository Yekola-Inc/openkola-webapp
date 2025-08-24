import { NextRequest, NextResponse } from "next/server";
import { NotificationService } from "@/lib/services/notification.service";

// ========================================
// POST - Traiter la queue de notifications (Cron job)
// ========================================

export async function POST(request: NextRequest) {
  try {
    // Vérification basique de sécurité pour les cron jobs
    const authHeader = request.headers.get('Authorization');
    const cronSecret = process.env.CRON_SECRET || 'dev-secret';
    
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 401 }
      );
    }

    console.log("🔄 Démarrage du traitement de la queue de notifications");

    // Traiter la queue de notifications
    const result = await NotificationService.processNotificationQueue();

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Queue de notifications traitée avec succès",
        stats: {
          remindersSent: result.remindersSent,
          notificationsDeleted: result.notificationsDeleted
        },
        timestamp: new Date().toISOString()
      });
    } else {
      return NextResponse.json(
        { error: "Erreur lors du traitement de la queue" },
        { status: 500 }
      );
    }

  } catch (error: any) {
    console.error("Erreur API queue notifications:", error);
    return NextResponse.json(
      { error: "Erreur serveur lors du traitement de la queue" },
      { status: 500 }
    );
  }
}

// ========================================
// GET - Statut de la queue de notifications
// ========================================

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    const cronSecret = process.env.CRON_SECRET || 'dev-secret';
    
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 401 }
      );
    }

    // Obtenir des statistiques sur les notifications
    const stats = {
      message: "Queue de notifications disponible",
      status: "healthy",
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(stats);

  } catch (error: any) {
    console.error("Erreur API statut queue notifications:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}