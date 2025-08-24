import { prisma } from "@/lib/prisma/client";

// ========================================
// SERVICE DE RECOMMANDATIONS
// ========================================

export interface RecommendationResult {
  courseId: string;
  score: number;
  reasons: string[];
}

export interface CourseRecommendation {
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
  score: number;
  reasons: string[];
}

export class RecommendationService {
  // ========================================
  // RECOMMANDATIONS PRINCIPALES
  // ========================================

  static async getRecommendationsForUser(
    userId: string, 
    limit: number = 6
  ): Promise<CourseRecommendation[]> {
    try {
      // 1. Obtenir le profil utilisateur avec ses données d'apprentissage
      const userProfile = await this.getUserLearningProfile(userId);
      
      if (!userProfile) {
        return this.getPopularCourses(limit);
      }

      // 2. Calculer les scores pour tous les cours disponibles
      const courseScores = await this.calculateCourseScores(userId, userProfile);

      // 3. Filtrer les cours déjà suivis et trier par score
      const enrolledCourseIds = userProfile.enrollments.map(e => e.courseId);
      const filteredScores = courseScores
        .filter(score => !enrolledCourseIds.includes(score.courseId))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      // 4. Récupérer les détails des cours recommandés
      const recommendations = await this.getCoursesDetails(filteredScores);

      return recommendations;
    } catch (error) {
      console.error("Erreur recommandations:", error);
      return this.getPopularCourses(limit);
    }
  }

  // ========================================
  // PROFIL D'APPRENTISSAGE
  // ========================================

  private static async getUserLearningProfile(userId: string) {
    return await prisma.user.findUnique({
      where: { id: userId },
      include: {
        enrollments: {
          include: {
            course: {
              select: {
                id: true,
                type: true,
                level: true,
                languageTaught: true,
                tags: true,
                rating: true,
              }
            }
          }
        },
        progress: {
          where: { isCompleted: true },
          include: {
            lesson: {
              include: {
                module: {
                  include: {
                    course: {
                      select: {
                        id: true,
                        type: true,
                        level: true,
                      }
                    }
                  }
                }
              }
            }
          }
        },
        reviews: {
          where: { rating: { gte: 4 } },
          include: {
            course: {
              select: {
                id: true,
                type: true,
                level: true,
                languageTaught: true,
              }
            }
          }
        }
      }
    });
  }

  // ========================================
  // CALCUL DES SCORES
  // ========================================

  private static async calculateCourseScores(
    userId: string, 
    userProfile: any
  ): Promise<RecommendationResult[]> {
    // Obtenir tous les cours publiés
    const availableCourses = await prisma.course.findMany({
      where: {
        status: "PUBLISHED",
        isPublic: true,
      },
      select: {
        id: true,
        type: true,
        level: true,
        languageTaught: true,
        tags: true,
        rating: true,
        enrollmentsCount: true,
      }
    });

    const recommendations: RecommendationResult[] = [];

    for (const course of availableCourses) {
      const score = this.calculateCourseScore(course, userProfile);
      const reasons = this.generateRecommendationReasons(course, userProfile);
      
      recommendations.push({
        courseId: course.id,
        score,
        reasons
      });
    }

    return recommendations;
  }

  private static calculateCourseScore(course: any, userProfile: any): number {
    let score = 0;
    const weights = {
      sameType: 30,
      sameLanguage: 25,
      progressionLevel: 20,
      highRated: 15,
      tagMatch: 10,
    };

    // 1. Même type de cours (LANGUAGE, CULTURE, OTHER)
    const userTypes = userProfile.enrollments.map((e: any) => e.course.type);
    if (userTypes.includes(course.type)) {
      score += weights.sameType;
    }

    // 2. Même langue enseignée
    const userLanguages = userProfile.enrollments.map((e: any) => e.course.languageTaught);
    if (userLanguages.includes(course.languageTaught)) {
      score += weights.sameLanguage;
    }

    // 3. Niveau de progression approprié
    const userLevels = userProfile.enrollments.map((e: any) => e.course.level);
    const levelProgression = this.getLevelProgression(userLevels, course.level);
    score += levelProgression * weights.progressionLevel;

    // 4. Cours bien notés
    if (course.rating >= 4.0) {
      score += weights.highRated * (course.rating / 5);
    }

    // 5. Correspondance de tags
    const userTags = this.extractUserTags(userProfile);
    const courseTags = Array.isArray(course.tags) ? course.tags : [];
    const tagMatches = courseTags.filter((tag: string) => userTags.includes(tag));
    score += (tagMatches.length / Math.max(courseTags.length, 1)) * weights.tagMatch;

    // Bonus pour la popularité (modéré)
    score += Math.log(course.enrollmentsCount + 1) * 2;

    return Math.round(score * 100) / 100;
  }

  private static getLevelProgression(userLevels: string[], courseLevel: string): number {
    const levelOrder = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
    const userMaxLevel = userLevels.reduce((max, level) => {
      const currentIndex = levelOrder.indexOf(level);
      const maxIndex = levelOrder.indexOf(max);
      return currentIndex > maxIndex ? level : max;
    }, "BEGINNER");

    const userMaxIndex = levelOrder.indexOf(userMaxLevel);
    const courseIndex = levelOrder.indexOf(courseLevel);

    // Favoriser le niveau suivant ou le même niveau
    if (courseIndex === userMaxIndex || courseIndex === userMaxIndex + 1) {
      return 1.0;
    } else if (courseIndex === userMaxIndex - 1) {
      return 0.5; // Niveau inférieur acceptable
    } else {
      return 0.2; // Niveau très différent
    }
  }

  private static extractUserTags(userProfile: any): string[] {
    const allTags: string[] = [];
    
    userProfile.enrollments.forEach((enrollment: any) => {
      if (Array.isArray(enrollment.course.tags)) {
        allTags.push(...enrollment.course.tags);
      }
    });

    // Compter la fréquence et retourner les tags les plus utilisés
    const tagFrequency: { [key: string]: number } = {};
    allTags.forEach(tag => {
      tagFrequency[tag] = (tagFrequency[tag] || 0) + 1;
    });

    return Object.entries(tagFrequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([tag]) => tag);
  }

  private static generateRecommendationReasons(course: any, userProfile: any): string[] {
    const reasons: string[] = [];

    // Même type
    const userTypes = userProfile.enrollments.map((e: any) => e.course.type);
    if (userTypes.includes(course.type)) {
      const typeLabel = course.type === "LANGUAGE" ? "langues" : 
                       course.type === "CULTURE" ? "culture" : "sujets similaires";
      reasons.push(`Basé sur votre intérêt pour les cours de ${typeLabel}`);
    }

    // Même langue
    const userLanguages = userProfile.enrollments.map((e: any) => e.course.languageTaught);
    if (userLanguages.includes(course.languageTaught)) {
      reasons.push(`Vous apprenez déjà le ${course.languageTaught}`);
    }

    // Cours bien noté
    if (course.rating >= 4.5) {
      reasons.push("Cours très bien noté par la communauté");
    }

    // Populaire
    if (course.enrollmentsCount > 100) {
      reasons.push("Cours populaire avec de nombreux étudiants");
    }

    return reasons.slice(0, 2); // Limiter à 2 raisons principales
  }

  // ========================================
  // DÉTAILS DES COURS
  // ========================================

  private static async getCoursesDetails(
    courseScores: RecommendationResult[]
  ): Promise<CourseRecommendation[]> {
    if (courseScores.length === 0) return [];

    const courseIds = courseScores.map(cs => cs.courseId);
    
    const courses = await prisma.course.findMany({
      where: {
        id: { in: courseIds },
        status: "PUBLISHED",
        isPublic: true,
      },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
          }
        }
      }
    });

    return courses.map(course => {
      const scoreData = courseScores.find(cs => cs.courseId === course.id)!;
      return {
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
          lastName: course.creator.lastName || undefined,
        },
        score: scoreData.score,
        reasons: scoreData.reasons,
      };
    }).sort((a, b) => b.score - a.score);
  }

  // ========================================
  // COURS POPULAIRES (FALLBACK)
  // ========================================

  private static async getPopularCourses(limit: number): Promise<CourseRecommendation[]> {
    const popularCourses = await prisma.course.findMany({
      where: {
        status: "PUBLISHED",
        isPublic: true,
      },
      orderBy: [
        { enrollmentsCount: "desc" },
        { rating: "desc" }
      ],
      take: limit,
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
          }
        }
      }
    });

    return popularCourses.map(course => ({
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
        lastName: course.creator.lastName || undefined,
      },
      score: 0,
      reasons: ["Cours populaire sur la plateforme"],
    }));
  }

  // ========================================
  // RECOMMANDATIONS SIMILAIRES
  // ========================================

  static async getSimilarCourses(
    courseId: string, 
    limit: number = 4
  ): Promise<CourseRecommendation[]> {
    try {
      const targetCourse = await prisma.course.findUnique({
        where: { id: courseId },
        select: {
          id: true,
          type: true,
          level: true,
          languageTaught: true,
          tags: true,
        }
      });

      if (!targetCourse) return [];

      const similarCourses = await prisma.course.findMany({
        where: {
          id: { not: courseId },
          status: "PUBLISHED",
          isPublic: true,
          OR: [
            { type: targetCourse.type },
            { languageTaught: targetCourse.languageTaught },
            { level: targetCourse.level },
          ]
        },
        orderBy: [
          { rating: "desc" },
          { enrollmentsCount: "desc" }
        ],
        take: limit,
        include: {
          creator: {
            select: {
              firstName: true,
              lastName: true,
            }
          }
        }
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
          lastName: course.creator.lastName || undefined,
        },
        score: 0,
        reasons: ["Cours similaire"],
      }));
    } catch (error) {
      console.error("Erreur cours similaires:", error);
      return [];
    }
  }
}