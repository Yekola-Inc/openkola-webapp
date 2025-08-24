import { prisma } from "@/lib/prisma/client";

// ========================================
// SERVICE DE BOOKMARKS/FAVORIS
// ========================================

export interface BookmarkedCourse {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  coverImage?: string;
  level: string;
  type: string;
  languageTaught: string;
  rating: number;
  enrollmentsCount: number;
  creator: {
    firstName?: string;
    lastName?: string;
  };
  bookmarkedAt: string;
}

export class BookmarkService {
  // ========================================
  // AJOUTER UN BOOKMARK
  // ========================================

  static async addBookmark(userId: string, courseId: string) {
    try {
      // Vérifier que le cours existe
      const course = await prisma.course.findUnique({
        where: { 
          id: courseId,
          status: "PUBLISHED",
          isPublic: true
        }
      });

      if (!course) {
        throw new Error("Cours non trouvé ou non disponible");
      }

      // Vérifier si le bookmark existe déjà
      const existingBookmark = await prisma.courseBookmark.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId
          }
        }
      });

      if (existingBookmark) {
        throw new Error("Cours déjà ajouté aux favoris");
      }

      // Créer le bookmark
      const bookmark = await prisma.courseBookmark.create({
        data: {
          userId,
          courseId
        }
      });

      return {
        success: true,
        bookmark
      };
    } catch (error: any) {
      console.error("Erreur ajout bookmark:", error);
      throw new Error(error.message || "Erreur lors de l'ajout aux favoris");
    }
  }

  // ========================================
  // SUPPRIMER UN BOOKMARK
  // ========================================

  static async removeBookmark(userId: string, courseId: string) {
    try {
      const bookmark = await prisma.courseBookmark.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId
          }
        }
      });

      if (!bookmark) {
        throw new Error("Bookmark non trouvé");
      }

      await prisma.courseBookmark.delete({
        where: {
          userId_courseId: {
            userId,
            courseId
          }
        }
      });

      return {
        success: true,
        message: "Retiré des favoris"
      };
    } catch (error: any) {
      console.error("Erreur suppression bookmark:", error);
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }

  // ========================================
  // VÉRIFIER SI UN COURS EST BOOKMARQUÉ
  // ========================================

  static async isBookmarked(userId: string, courseId: string): Promise<boolean> {
    try {
      const bookmark = await prisma.courseBookmark.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId
          }
        }
      });

      return !!bookmark;
    } catch (error) {
      console.error("Erreur vérification bookmark:", error);
      return false;
    }
  }

  // ========================================
  // OBTENIR TOUS LES BOOKMARKS D'UN UTILISATEUR
  // ========================================

  static async getUserBookmarks(
    userId: string, 
    options: {
      limit?: number;
      offset?: number;
      sortBy?: "recent" | "title" | "rating";
    } = {}
  ): Promise<{
    bookmarks: BookmarkedCourse[];
    total: number;
  }> {
    try {
      const { limit = 20, offset = 0, sortBy = "recent" } = options;

      // Définir l'ordre
      let orderBy: any = { createdAt: "desc" }; // Par défaut : récent

      switch (sortBy) {
        case "title":
          orderBy = { course: { title: "asc" } };
          break;
        case "rating":
          orderBy = { course: { rating: "desc" } };
          break;
      }

      const bookmarks = await prisma.courseBookmark.findMany({
        where: { userId },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              slug: true,
              description: true,
              shortDescription: true,
              coverImage: true,
              level: true,
              type: true,
              languageTaught: true,
              rating: true,
              enrollmentsCount: true,
              status: true,
              isPublic: true,
              creator: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        },
        orderBy,
        take: limit,
        skip: offset
      });

      const total = await prisma.courseBookmark.count({
        where: { userId }
      });

      const formattedBookmarks: BookmarkedCourse[] = bookmarks
        .filter(bookmark => bookmark.course.status === "PUBLISHED" && bookmark.course.isPublic)
        .map(bookmark => ({
          id: bookmark.course.id,
          title: bookmark.course.title,
          slug: bookmark.course.slug,
          description: bookmark.course.description,
          shortDescription: bookmark.course.shortDescription || undefined,
          coverImage: bookmark.course.coverImage || undefined,
          level: bookmark.course.level,
          type: bookmark.course.type,
          languageTaught: bookmark.course.languageTaught,
          rating: bookmark.course.rating,
          enrollmentsCount: bookmark.course.enrollmentsCount,
          creator: {
            firstName: bookmark.course.creator.firstName || undefined,
            lastName: bookmark.course.creator.lastName || undefined
          },
          bookmarkedAt: bookmark.createdAt.toISOString()
        }));

      return {
        bookmarks: formattedBookmarks,
        total
      };
    } catch (error) {
      console.error("Erreur récupération bookmarks:", error);
      return {
        bookmarks: [],
        total: 0
      };
    }
  }

  // ========================================
  // OBTENIR LES STATISTIQUES DES BOOKMARKS
  // ========================================

  static async getBookmarkStats(userId: string) {
    try {
      const stats = await prisma.courseBookmark.groupBy({
        by: ['courseId'],
        where: { userId },
        _count: true
      });

      const bookmarksByType = await prisma.courseBookmark.findMany({
        where: { userId },
        include: {
          course: {
            select: {
              type: true,
              level: true
            }
          }
        }
      });

      const typeCount = bookmarksByType.reduce((acc, bookmark) => {
        const type = bookmark.course.type;
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const levelCount = bookmarksByType.reduce((acc, bookmark) => {
        const level = bookmark.course.level;
        acc[level] = (acc[level] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        total: stats.length,
        byType: typeCount,
        byLevel: levelCount
      };
    } catch (error) {
      console.error("Erreur stats bookmarks:", error);
      return {
        total: 0,
        byType: {},
        byLevel: {}
      };
    }
  }

  // ========================================
  // RECOMMANDATIONS BASÉES SUR LES BOOKMARKS
  // ========================================

  static async getBookmarkBasedRecommendations(
    userId: string, 
    limit: number = 6
  ): Promise<BookmarkedCourse[]> {
    try {
      // Récupérer les types et niveaux des cours bookmarqués
      const userBookmarks = await prisma.courseBookmark.findMany({
        where: { userId },
        include: {
          course: {
            select: {
              type: true,
              level: true,
              languageTaught: true,
              tags: true
            }
          }
        }
      });

      if (userBookmarks.length === 0) {
        return [];
      }

      // Analyser les préférences
      const preferredTypes = Array.from(new Set(userBookmarks.map(b => b.course.type)));
      const preferredLevels = Array.from(new Set(userBookmarks.map(b => b.course.level)));
      const preferredLanguages = Array.from(new Set(userBookmarks.map(b => b.course.languageTaught)));

      // Récupérer les IDs des cours déjà bookmarqués
      const bookmarkedCourseIds = userBookmarks.map(b => b.courseId);

      // Trouver des cours similaires
      const similarCourses = await prisma.course.findMany({
        where: {
          AND: [
            { status: "PUBLISHED" },
            { isPublic: true },
            { id: { notIn: bookmarkedCourseIds } },
            {
              OR: [
                { type: { in: preferredTypes } },
                { level: { in: preferredLevels } },
                { languageTaught: { in: preferredLanguages } }
              ]
            }
          ]
        },
        include: {
          creator: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        },
        orderBy: [
          { rating: "desc" },
          { enrollmentsCount: "desc" }
        ],
        take: limit
      });

      return similarCourses.map(course => ({
        id: course.id,
        title: course.title,
        slug: course.slug,
        description: course.description,
        shortDescription: course.shortDescription || undefined,
        coverImage: course.coverImage || undefined,
        level: course.level,
        type: course.type,
        languageTaught: course.languageTaught,
        rating: course.rating,
        enrollmentsCount: course.enrollmentsCount,
        creator: {
          firstName: course.creator.firstName || undefined,
          lastName: course.creator.lastName || undefined
        },
        bookmarkedAt: new Date().toISOString() // Placeholder pour le type
      }));
    } catch (error) {
      console.error("Erreur recommandations bookmarks:", error);
      return [];
    }
  }
}