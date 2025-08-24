import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { verifyAuth } from "@/lib/auth/auth-utils";
import { z } from "zod";

// ========================================
// SCHÉMAS DE VALIDATION
// ========================================

const markAsReadSchema = z.object({
  notificationIds: z.array(z.string()).optional(),
  markAll: z.boolean().optional()
});

// ========================================
// GET - Récupérer les notifications de l'utilisateur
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
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const unreadOnly = searchParams.get("unreadOnly") === "true";
    const skip = (page - 1) * limit;

    const whereClause = {
      userId: authResult.userId,
      ...(unreadOnly && { isRead: false })
    };

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: whereClause,
        include: {
          course: {
            select: {
              title: true,
              coverImage: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit
      }),
      prisma.notification.count({
        where: whereClause
      }),
      prisma.notification.count({
        where: {
          userId: authResult.userId,
          isRead: false
        }
      })
    ]);

    return NextResponse.json({
      success: true,
      notifications: notifications.map(notification => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        actionUrl: notification.actionUrl,
        isRead: notification.isRead,
        createdAt: notification.createdAt,
        readAt: notification.readAt,
        metadata: notification.metadata,
        course: notification.course ? {
          title: notification.course.title,
          coverImage: notification.course.coverImage
        } : null
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      unreadCount
    });
  } catch (error: any) {
    console.error("Erreur récupération notifications:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des notifications" },
      { status: 500 }
    );
  }
}

// ========================================
// PATCH - Marquer des notifications comme lues
// ========================================

export async function PATCH(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const data = await request.json();
    const validatedData = markAsReadSchema.parse(data);

    let updateResult;

    if (validatedData.markAll) {
      // Marquer toutes les notifications comme lues
      updateResult = await prisma.notification.updateMany({
        where: {
          userId: authResult.userId,
          isRead: false
        },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });
    } else if (validatedData.notificationIds && validatedData.notificationIds.length > 0) {
      // Marquer des notifications spécifiques comme lues
      updateResult = await prisma.notification.updateMany({
        where: {
          id: { in: validatedData.notificationIds },
          userId: authResult.userId,
          isRead: false
        },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });
    } else {
      return NextResponse.json(
        { error: "Aucune notification spécifiée" },
        { status: 400 }
      );
    }

    // Récupérer le nouveau nombre de notifications non lues
    const unreadCount = await prisma.notification.count({
      where: {
        userId: authResult.userId,
        isRead: false
      }
    });

    return NextResponse.json({
      success: true,
      updatedCount: updateResult.count,
      unreadCount
    });
  } catch (error: any) {
    console.error("Erreur mise à jour notifications:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Données invalides", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de la mise à jour des notifications" },
      { status: 500 }
    );
  }
}

// ========================================
// DELETE - Supprimer des notifications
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
    const notificationIds = searchParams.get("ids")?.split(",") || [];

    if (notificationIds.length === 0) {
      return NextResponse.json(
        { error: "Aucune notification spécifiée" },
        { status: 400 }
      );
    }

    const deleteResult = await prisma.notification.deleteMany({
      where: {
        id: { in: notificationIds },
        userId: authResult.userId
      }
    });

    return NextResponse.json({
      success: true,
      deletedCount: deleteResult.count
    });
  } catch (error: any) {
    console.error("Erreur suppression notifications:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression des notifications" },
      { status: 500 }
    );
  }
}