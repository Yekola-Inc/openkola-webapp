import { prisma } from "@/lib/prisma/client";

// ========================================
// DATA EXPORT SERVICE
// ========================================

export interface ExportData {
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    createdAt: string;
    role: string;
    status: string;
  };
  enrollments: Array<{
    courseId: string;
    courseTitle: string;
    enrolledAt: string;
    completedAt?: string;
    progress: number;
  }>;
  progress: Array<{
    courseTitle: string;
    lessonTitle: string;
    completedAt?: string;
    quizScore?: number;
    quizAttempts: number;
  }>;
  certificates: Array<{
    id: string;
    courseTitle: string;
    certificateNumber: string;
    issuedAt: string;
    completedAt: string;
    finalScore?: number;
  }>;
  bookmarks: Array<{
    courseTitle: string;
    courseId: string;
    bookmarkedAt: string;
  }>;
  reviews: Array<{
    courseTitle: string;
    rating: number;
    comment?: string;
    createdAt: string;
  }>;
  stats: {
    totalCourses: number;
    completedCourses: number;
    totalHoursLearned: number;
    averageProgress: number;
    certificatesEarned: number;
    totalBookmarks: number;
  };
  exportedAt: string;
}

export class ExportService {
  // ========================================
  // COMPLETE DATA EXPORT
  // ========================================

  static async exportUserData(userId: string): Promise<ExportData> {
    try {
      // Fetch user data
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          createdAt: true,
          role: true,
          status: true
        }
      });

      if (!user) {
        throw new Error("Utilisateur non trouvé");
      }

      // Fetch enrollments
      const enrollments = await prisma.enrollment.findMany({
        where: { userId },
        include: {
          course: {
            select: {
              id: true,
              title: true
            }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      // Fetch lesson progress
      const lessonProgress = await prisma.lessonProgress.findMany({
        where: { userId },
        include: {
          lesson: {
            select: {
              title: true,
              module: {
                select: {
                  course: {
                    select: {
                      title: true
                    }
                  }
                }
              }
            }
          }
        },
        orderBy: { updatedAt: "desc" }
      });

      // Fetch certificates
      const certificates = await prisma.certificate.findMany({
        where: { userId },
        include: {
          course: {
            select: {
              title: true
            }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      // Fetch bookmarks
      const bookmarks = await prisma.courseBookmark.findMany({
        where: { userId },
        include: {
          course: {
            select: {
              id: true,
              title: true
            }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      // Fetch reviews
      const reviews = await prisma.review.findMany({
        where: { userId },
        include: {
          course: {
            select: {
              title: true
            }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      // Calculer les statistiques
      const totalCourses = enrollments.length;
      const completedCourses = enrollments.filter(e => e.completedAt).length;
      const totalHoursLearned = this.calculateTotalHoursLearned(lessonProgress);
      const averageProgress = totalCourses > 0 
        ? enrollments.reduce((sum, e) => sum + e.progress, 0) / totalCourses 
        : 0;

      // Format data
      const exportData: ExportData = {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName || undefined,
          lastName: user.lastName || undefined,
          createdAt: user.createdAt.toISOString(),
          role: user.role,
          status: user.status
        },
        enrollments: enrollments.map(e => ({
          courseId: e.courseId,
          courseTitle: e.course.title,
          enrolledAt: e.createdAt.toISOString(),
          completedAt: e.completedAt?.toISOString(),
          progress: e.progress
        })),
        progress: lessonProgress.map(p => ({
          courseTitle: p.lesson.module.course.title,
          lessonTitle: p.lesson.title,
          completedAt: p.completedAt?.toISOString(),
          quizScore: p.lastQuizScore || undefined,
          quizAttempts: p.quizAttempts
        })),
        certificates: certificates.map(c => ({
          id: c.id,
          courseTitle: c.course.title,
          certificateNumber: c.certificateNumber,
          issuedAt: c.createdAt.toISOString(),
          completedAt: c.completedAt.toISOString(),
          finalScore: c.finalScore || undefined
        })),
        bookmarks: bookmarks.map(b => ({
          courseTitle: b.course.title,
          courseId: b.courseId,
          bookmarkedAt: b.createdAt.toISOString()
        })),
        reviews: reviews.map(r => ({
          courseTitle: r.course.title,
          rating: r.rating,
          comment: r.comment || undefined,
          createdAt: r.createdAt.toISOString()
        })),
        stats: {
          totalCourses,
          completedCourses,
          totalHoursLearned,
          averageProgress: Math.round(averageProgress * 100) / 100,
          certificatesEarned: certificates.length,
          totalBookmarks: bookmarks.length
        },
        exportedAt: new Date().toISOString()
      };

      return exportData;
    } catch (error) {
      console.error("Erreur export données:", error);
      throw new Error("Erreur lors de l'export des données");
    }
  }

  // ========================================
  // EXPORT CSV DES COURS
  // ========================================

  static async exportCoursesCSV(userId: string): Promise<string> {
    try {
      const enrollments = await prisma.enrollment.findMany({
        where: { userId },
        include: {
          course: {
            select: {
              title: true,
              type: true,
              level: true,
              languageTaught: true,
              creator: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      // Create CSV header
      const headers = [
        "Titre du cours",
        "Type",
        "Niveau",
        "Langue",
        "Instructeur",
        "Date d'inscription",
        "Date de completion",
        "Progression (%)"
      ];

      // Create CSV rows
      const rows = enrollments.map(e => [
        `"${e.course.title}"`,
        e.course.type,
        e.course.level,
        e.course.languageTaught,
        `"${e.course.creator.firstName || ''} ${e.course.creator.lastName || ''}".trim()`,
        e.createdAt.toISOString().split('T')[0],
        e.completedAt?.toISOString().split('T')[0] || '',
        e.progress.toString()
      ]);

      // Assembler le CSV
      const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      
      return csvContent;
    } catch (error) {
      console.error("Erreur export CSV:", error);
      throw new Error("Erreur lors de l'export CSV");
    }
  }

  // ========================================
  // EXPORT PDF DU CERTIFICAT
  // ========================================

  static async exportCertificatePDF(userId: string, certificateId: string): Promise<{
    certificate: any;
    pdfData: string; // Base64 encoded PDF
  }> {
    try {
      // Fetch certificate
      const certificate = await prisma.certificate.findUnique({
        where: {
          id: certificateId,
          userId // Verify that certificate belongs to user
        },
        include: {
          course: {
            select: {
              title: true,
              creator: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          },
          user: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      });

      if (!certificate) {
        throw new Error("Certificat non trouvé");
      }

      // Here, you could integrate a PDF library like jsPDF or PDFKit
      // Pour l'exemple, on simule un PDF en base64
      const pdfData = this.generateCertificatePDF(certificate);

      return {
        certificate,
        pdfData
      };
    } catch (error) {
      console.error("Erreur export PDF:", error);
      throw new Error("Erreur lors de l'export PDF");
    }
  }

  // ========================================
  // UTILITY METHODS
  // ========================================

  private static calculateTotalHoursLearned(lessonProgress: any[]): number {
    // Estimation based on number of completed lessons
    // In reality, you could have actual durations stored
    const completedLessons = lessonProgress.filter(p => p.isCompleted).length;
    return Math.round(completedLessons * 0.5 * 100) / 100; // 30 min per lesson average
  }

  private static generateCertificatePDF(certificate: any): string {
    // Here you would generate a real PDF
    // For example, we return a simulated base64 string
    const pdfHeader = "JVBERi0xLjQKJQ=="; // "%PDF-1.4" en base64
    
    // In a real implementation, you would use a library like:
    // - jsPDF
    // - PDFKit
    // - react-pdf
    // - puppeteer to generate from HTML
    
    return pdfHeader + "..."; // Simulated PDF
  }

  // ========================================
  // EXPORT IN DIFFERENT FORMATS
  // ========================================

  static async exportUserDataAsJSON(userId: string): Promise<string> {
    const data = await this.exportUserData(userId);
    return JSON.stringify(data, null, 2);
  }

  static async exportUserDataAsXML(userId: string): Promise<string> {
    const data = await this.exportUserData(userId);
    
    // Conversion simple en XML
    const xmlData = `<?xml version="1.0" encoding="UTF-8"?>
<export>
  <user>
    <id>${data.user.id}</id>
    <email>${data.user.email}</email>
    <firstName>${data.user.firstName || ''}</firstName>
    <lastName>${data.user.lastName || ''}</lastName>
    <role>${data.user.role}</role>
    <createdAt>${data.user.createdAt}</createdAt>
  </user>
  <stats>
    <totalCourses>${data.stats.totalCourses}</totalCourses>
    <completedCourses>${data.stats.completedCourses}</completedCourses>
    <totalHoursLearned>${data.stats.totalHoursLearned}</totalHoursLearned>
    <certificatesEarned>${data.stats.certificatesEarned}</certificatesEarned>
  </stats>
  <exportedAt>${data.exportedAt}</exportedAt>
</export>`;
    
    return xmlData;
  }

  // ========================================
  // STATISTIQUES D'EXPORT
  // ========================================

  static async getExportStats(userId: string) {
    try {
      const [
        enrollmentCount,
        progressCount,
        certificateCount,
        bookmarkCount,
        reviewCount
      ] = await Promise.all([
        prisma.enrollment.count({ where: { userId } }),
        prisma.lessonProgress.count({ where: { userId } }),
        prisma.certificate.count({ where: { userId } }),
        prisma.courseBookmark.count({ where: { userId } }),
        prisma.review.count({ where: { userId } })
      ]);

      return {
        enrollments: enrollmentCount,
        lessonProgress: progressCount,
        certificates: certificateCount,
        bookmarks: bookmarkCount,
        reviews: reviewCount,
        totalDataPoints: enrollmentCount + progressCount + certificateCount + bookmarkCount + reviewCount
      };
    } catch (error) {
      console.error("Erreur stats export:", error);
      return {
        enrollments: 0,
        lessonProgress: 0,
        certificates: 0,
        bookmarks: 0,
        reviews: 0,
        totalDataPoints: 0
      };
    }
  }
}