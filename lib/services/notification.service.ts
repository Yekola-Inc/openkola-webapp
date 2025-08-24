import { prisma } from "@/lib/prisma/client";
import { EmailService } from "./email.service";

// ========================================
// TYPES
// ========================================

export interface CreateNotificationData {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  actionUrl?: string;
  courseId?: string;
  metadata?: any;
}

export enum NotificationType {
  COURSE_UPDATE = "COURSE_UPDATE",
  NEW_LESSON = "NEW_LESSON",
  ACHIEVEMENT = "ACHIEVEMENT",
  CERTIFICATE = "CERTIFICATE",
  REMINDER = "REMINDER",
  COURSE_COMPLETED = "COURSE_COMPLETED",
  QUIZ_FAILED = "QUIZ_FAILED",
  ENROLLMENT_CONFIRMED = "ENROLLMENT_CONFIRMED"
}

// ========================================
// SERVICE DE NOTIFICATIONS
// ========================================

export class NotificationService {
  /**
   * Créer une notification pour un utilisateur
   */
  static async createNotification(data: CreateNotificationData) {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId: data.userId,
          title: data.title,
          message: data.message,
          type: data.type,
          actionUrl: data.actionUrl,
          courseId: data.courseId,
          metadata: data.metadata || {}
        }
      });

      return { success: true, notification };
    } catch (error) {
      console.error("Erreur création notification:", error);
      return { success: false, error };
    }
  }

  /**
   * Créer des notifications pour plusieurs utilisateurs
   */
  static async createBulkNotifications(
    userIds: string[],
    notificationData: Omit<CreateNotificationData, 'userId'>
  ) {
    try {
      const notifications = userIds.map(userId => ({
        userId,
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type,
        actionUrl: notificationData.actionUrl,
        courseId: notificationData.courseId,
        metadata: notificationData.metadata || {}
      }));

      const result = await prisma.notification.createMany({
        data: notifications
      });

      return { success: true, count: result.count };
    } catch (error) {
      console.error("Erreur création notifications bulk:", error);
      return { success: false, error };
    }
  }

  /**
   * Notifier l'inscription à un cours
   */
  static async notifyEnrollment(userId: string, courseTitle: string, courseId: string) {
    try {
      // Créer notification in-app
      const notificationResult = await this.createNotification({
        userId,
        title: "Inscription confirmée !",
        message: `Vous êtes maintenant inscrit au cours "${courseTitle}". Commencez votre apprentissage dès maintenant.`,
        type: NotificationType.ENROLLMENT_CONFIRMED,
        courseId,
        actionUrl: `/learn/courses/${courseId}`
      });

      // Envoyer email de notification
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { firstName: true, email: true }
      });

      const course = await prisma.course.findUnique({
        where: { id: courseId },
        select: { slug: true }
      });

      if (user && course) {
        await EmailService.sendEnrollmentEmail({
          firstName: user.firstName || "Apprenant",
          email: user.email,
          courseTitle,
          courseSlug: course.slug
        });
      }

      return notificationResult;
    } catch (error) {
      console.error("Erreur notification inscription:", error);
      return { success: false, error };
    }
  }

  /**
   * Notifier la completion d'un cours
   */
  static async notifyCourseCompletion(userId: string, courseTitle: string, courseId: string) {
    try {
      // Créer notification in-app
      const notificationResult = await this.createNotification({
        userId,
        title: "🎉 Cours terminé !",
        message: `Félicitations ! Vous avez terminé le cours "${courseTitle}". Votre certificat est maintenant disponible.`,
        type: NotificationType.COURSE_COMPLETED,
        courseId,
        actionUrl: `/certificate/${courseId}`,
        metadata: { celebratory: true }
      });

      // Envoyer email de completion
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { firstName: true, email: true }
      });

      // Vérifier s'il y a un certificat associé
      const certificate = await prisma.certificate.findFirst({
        where: {
          userId,
          courseId
        }
      });

      if (user) {
        await EmailService.sendCompletionEmail({
          firstName: user.firstName || "Apprenant",
          email: user.email,
          courseTitle,
          certificateId: certificate?.id
        });
      }

      return notificationResult;
    } catch (error) {
      console.error("Erreur notification completion:", error);
      return { success: false, error };
    }
  }

  /**
   * Notifier l'obtention d'un certificat
   */
  static async notifyCertificateEarned(userId: string, courseTitle: string, certificateId: string) {
    try {
      // Créer notification in-app
      const notificationResult = await this.createNotification({
        userId,
        title: "🏆 Certificat obtenu !",
        message: `Votre certificat pour le cours "${courseTitle}" est prêt ! Partagez votre réussite avec vos proches.`,
        type: NotificationType.CERTIFICATE,
        actionUrl: `/certificate/${certificateId}`,
        metadata: { certificateId }
      });

      // Envoyer email de certificat
      const certificate = await prisma.certificate.findUnique({
        where: { id: certificateId },
        include: {
          user: {
            select: { firstName: true, email: true }
          }
        }
      });

      if (certificate && certificate.user) {
        await EmailService.sendCertificateEmail({
          firstName: certificate.user.firstName || "Apprenant",
          email: certificate.user.email,
          courseTitle,
          certificateNumber: certificate.certificateNumber,
          certificateId: certificate.id
        });
      }

      return notificationResult;
    } catch (error) {
      console.error("Erreur notification certificat:", error);
      return { success: false, error };
    }
  }

  /**
   * Notifier l'ajout d'une nouvelle leçon
   */
  static async notifyNewLesson(
    courseId: string,
    courseTitle: string,
    lessonTitle: string
  ) {
    // Récupérer tous les utilisateurs inscrits au cours
    const enrolledUsers = await prisma.enrollment.findMany({
      where: { courseId },
      select: { userId: true }
    });

    if (enrolledUsers.length === 0) return { success: true, count: 0 };

    const userIds = enrolledUsers.map(e => e.userId);

    return this.createBulkNotifications(userIds, {
      title: "Nouvelle leçon disponible",
      message: `Une nouvelle leçon "${lessonTitle}" a été ajoutée au cours "${courseTitle}".`,
      type: NotificationType.NEW_LESSON,
      courseId,
      actionUrl: `/learn/courses/${courseId}`,
      metadata: { lessonTitle }
    });
  }

  /**
   * Notifier la mise à jour d'un cours
   */
  static async notifyCourseUpdate(
    courseId: string,
    courseTitle: string,
    updateDescription: string
  ) {
    const enrolledUsers = await prisma.enrollment.findMany({
      where: { courseId },
      select: { userId: true }
    });

    if (enrolledUsers.length === 0) return { success: true, count: 0 };

    const userIds = enrolledUsers.map(e => e.userId);

    return this.createBulkNotifications(userIds, {
      title: "Cours mis à jour",
      message: `Le cours "${courseTitle}" a été mis à jour : ${updateDescription}`,
      type: NotificationType.COURSE_UPDATE,
      courseId,
      actionUrl: `/courses/${courseId}`,
      metadata: { updateDescription }
    });
  }

  /**
   * Notifier un échec de quiz
   */
  static async notifyQuizFailure(
    userId: string,
    courseTitle: string,
    courseId: string,
    score: number,
    requiredScore: number
  ) {
    return this.createNotification({
      userId,
      title: "Quiz à reprendre",
      message: `Vous avez obtenu ${score}% au quiz du cours "${courseTitle}". Minimum requis : ${requiredScore}%. Réessayez !`,
      type: NotificationType.QUIZ_FAILED,
      courseId,
      actionUrl: `/learn/courses/${courseId}`,
      metadata: { score, requiredScore }
    });
  }

  /**
   * Notifier un succès/achievement
   */
  static async notifyAchievement(
    userId: string,
    achievementTitle: string,
    achievementDescription: string
  ) {
    return this.createNotification({
      userId,
      title: `🏅 Succès débloqué : ${achievementTitle}`,
      message: achievementDescription,
      type: NotificationType.ACHIEVEMENT,
      actionUrl: `/profile`,
      metadata: { achievement: achievementTitle }
    });
  }

  /**
   * Envoyer un rappel d'apprentissage
   */
  static async sendLearningReminder(userId: string, daysSinceLastActivity: number) {
    const messages = [
      "Il est temps de reprendre votre apprentissage !",
      "Vos cours vous attendent. Continuez votre progression !",
      "Maintenez votre série d'apprentissage. Revenez apprendre !",
      "Quelques minutes d'apprentissage peuvent faire la différence !"
    ];

    const randomMessage = messages[Math.floor(Math.random() * messages.length)];

    return this.createNotification({
      userId,
      title: "💡 Rappel d'apprentissage",
      message: `Cela fait ${daysSinceLastActivity} jour${daysSinceLastActivity > 1 ? 's' : ''} que vous n'avez pas appris. ${randomMessage}`,
      type: NotificationType.REMINDER,
      actionUrl: `/dashboard`,
      metadata: { daysSinceLastActivity }
    });
  }

  /**
   * Envoyer email de bienvenue à un nouvel utilisateur
   */
  static async sendWelcomeEmail(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { firstName: true, email: true }
      });

      if (!user) {
        console.error("Utilisateur non trouvé pour email de bienvenue");
        return { success: false };
      }

      await EmailService.sendWelcomeEmail({
        firstName: user.firstName || "Nouvel apprenant",
        email: user.email
      });

      return { success: true };
    } catch (error) {
      console.error("Erreur envoi email bienvenue:", error);
      return { success: false, error };
    }
  }

  /**
   * Envoyer des rappels d'activité aux utilisateurs inactifs
   */
  static async sendActivityReminders() {
    try {
      // Trouver les utilisateurs inactifs depuis plus de 7 jours
      const inactiveThreshold = new Date();
      inactiveThreshold.setDate(inactiveThreshold.getDate() - 7);

      // Trouver les utilisateurs qui n'ont pas d'activité récente
      const usersWithRecentActivity = await prisma.user.findMany({
        where: {
          status: "ACTIVE",
          OR: [
            {
              enrollments: {
                some: {
                  createdAt: {
                    gte: inactiveThreshold
                  }
                }
              }
            },
            {
              progress: {
                some: {
                  updatedAt: {
                    gte: inactiveThreshold
                  }
                }
              }
            }
          ]
        },
        select: {
          id: true
        }
      });

      const activeUserIds = usersWithRecentActivity.map(u => u.id);

      // Récupérer les utilisateurs actifs mais sans activité récente
      const inactiveUsers = await prisma.user.findMany({
        where: {
          status: "ACTIVE",
          id: {
            notIn: activeUserIds
          },
          // Éviter de spammer les nouveaux utilisateurs
          createdAt: {
            lt: inactiveThreshold
          }
        },
        select: {
          id: true,
          firstName: true,
          email: true,
          createdAt: true
        },
        take: 50 // Limiter à 50 utilisateurs par batch
      });

      console.log(`Envoi de rappels à ${inactiveUsers.length} utilisateurs inactifs`);

      if (inactiveUsers.length === 0) {
        return { success: true, sent: 0, total: 0 };
      }

      // Envoyer les rappels par email ET créer des notifications in-app
      const results = await Promise.allSettled(
        inactiveUsers.map(async (user) => {
          const inactiveDays = Math.floor((Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24));
          const adjustedDays = Math.max(7, inactiveDays); // Au minimum 7 jours

          // Email de rappel
          await EmailService.sendActivityReminderEmail({
            firstName: user.firstName || "Apprenant",
            email: user.email,
            inactiveDays: adjustedDays
          });

          // Notification in-app
          await this.sendLearningReminder(user.id, adjustedDays);
        })
      );

      const successful = results.filter(result => result.status === 'fulfilled').length;
      console.log(`${successful}/${inactiveUsers.length} rappels envoyés avec succès`);

      return { success: true, sent: successful, total: inactiveUsers.length };
    } catch (error) {
      console.error("Erreur rappels d'activité:", error);
      return { success: false, sent: 0, total: 0 };
    }
  }

  /**
   * Traiter la queue des emails de notification
   */
  static async processNotificationQueue() {
    try {
      console.log("🔄 Traitement de la queue de notifications...");
      
      // Traiter les rappels d'activité
      const reminderResult = await this.sendActivityReminders();
      
      // Nettoyer les anciennes notifications
      const cleanupResult = await this.cleanupOldNotifications();
      
      console.log(`✅ Queue traitée: ${reminderResult.sent} rappels envoyés, ${cleanupResult.deletedCount} notifications nettoyées`);
      
      return {
        success: true,
        remindersSent: reminderResult.sent,
        notificationsDeleted: cleanupResult.deletedCount || 0
      };
    } catch (error) {
      console.error("Erreur traitement queue notifications:", error);
      return { success: false, error };
    }
  }

  /**
   * Nettoyer les anciennes notifications (plus de 30 jours)
   */
  static async cleanupOldNotifications() {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const result = await prisma.notification.deleteMany({
        where: {
          createdAt: {
            lt: thirtyDaysAgo
          },
          isRead: true
        }
      });

      return { success: true, deletedCount: result.count };
    } catch (error) {
      console.error("Erreur nettoyage notifications:", error);
      return { success: false, error };
    }
  }
}