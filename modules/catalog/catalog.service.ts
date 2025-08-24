import { prisma } from "@/lib/prisma/client";
import {
  Course,
  CourseType,
  CourseLevel,
  SearchFilters,
  PaginatedResponse,
} from "@/shared/types";

// ========================================
// TYPES INTERNES
// ========================================

interface CatalogFilters {
  query?: string;
  type?: CourseType;
  language?: string;
  level?: CourseLevel;
  region?: string;
  tags?: string[];
  isFree?: boolean;
  page: number;
  limit: number;
}

interface CatalogSort {
  field: "createdAt" | "rating" | "enrollmentsCount";
  order: "asc" | "desc";
}

// ========================================
// SERVICE DE CATALOGUE
// ========================================

export class CatalogService {
  // ========================================
  // RECHERCHE ET FILTRAGE
  // ========================================

  async searchCourses(
    filters: SearchFilters
  ): Promise<PaginatedResponse<Course>> {
    const { page = 1, limit = 12, ...searchFilters } = filters;

    // Construire les filtres Prisma
    const whereClause = this.buildWhereClause(searchFilters);

    // Construire le tri
    const orderBy = this.buildOrderBy(filters.sortBy);

    // Compter le total
    const total = await prisma.course.count({
      where: {
        ...whereClause,
        status: "PUBLISHED",
        isPublic: true,
      },
    });

    // Récupérer les cours
    const courses = await prisma.course.findMany({
      where: {
        ...whereClause,
        status: "PUBLISHED",
        isPublic: true,
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        modules: {
          select: {
            id: true,
            title: true,
            order: true,
            lessons: {
              select: {
                id: true,
                title: true,
                order: true,
                type: true,
                duration: true,
              },
              orderBy: { order: "asc" },
            },
          },
          orderBy: { order: "asc" },
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
          },
        },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    });

    // Transformer les données
    const transformedCourses = courses.map((course) =>
      this.transformCourse(course)
    );

    return {
      success: true,
      data: transformedCourses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ========================================
  // COURS POPULAIRES ET RÉCENTS
  // ========================================

  async getPopularCourses(limit: number = 6): Promise<Course[]> {
    const courses = await prisma.course.findMany({
      where: {
        status: "PUBLISHED",
        isPublic: true,
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
          },
        },
      },
      orderBy: [
        { enrollmentsCount: "desc" },
        { rating: "desc" },
        { createdAt: "desc" },
      ],
      take: limit,
    });

    return courses.map((course) => this.transformCourse(course));
  }

  async getRecentCourses(limit: number = 6): Promise<Course[]> {
    const courses = await prisma.course.findMany({
      where: {
        status: "PUBLISHED",
        isPublic: true,
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return courses.map((course) => this.transformCourse(course));
  }

  // ========================================
  // COURS PAR CATÉGORIE
  // ========================================

  async getCoursesByType(
    type: CourseType,
    limit: number = 6
  ): Promise<Course[]> {
    const courses = await prisma.course.findMany({
      where: {
        type,
        status: "PUBLISHED",
        isPublic: true,
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
          },
        },
      },
      orderBy: { enrollmentsCount: "desc" },
      take: limit,
    });

    return courses.map((course) => this.transformCourse(course));
  }

  async getCoursesByLanguage(
    language: string,
    limit: number = 6
  ): Promise<Course[]> {
    const courses = await prisma.course.findMany({
      where: {
        languageTaught: language,
        status: "PUBLISHED",
        isPublic: true,
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
          },
        },
      },
      orderBy: { enrollmentsCount: "desc" },
      take: limit,
    });

    return courses.map((course) => this.transformCourse(course));
  }

  // ========================================
  // MÉTHODES PRIVÉES
  // ========================================

  private buildWhereClause(filters: Partial<SearchFilters>) {
    const where: any = {};

    if (filters.query) {
      where.OR = [
        { title: { contains: filters.query, mode: "insensitive" } },
        { description: { contains: filters.query, mode: "insensitive" } },
        { tags: { array_contains: [filters.query] } },
      ];
    }

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.language) {
      where.languageTaught = filters.language;
    }

    if (filters.level) {
      where.level = filters.level;
    }

    if (filters.region) {
      where.region = filters.region;
    }

    if (filters.tags && filters.tags.length > 0) {
      where.tags = { array_overlaps: filters.tags };
    }

    if (filters.isFree !== undefined) {
      where.isFree = filters.isFree;
    }

    return where;
  }

  private buildOrderBy(sortBy?: string): any {
    switch (sortBy) {
      case "recent":
        return { createdAt: "desc" };
      case "rating":
        return { rating: "desc" };
      case "popular":
        return { enrollmentsCount: "desc" };
      default:
        return { createdAt: "desc" };
    }
  }

  private transformCourse(course: any): Course {
    return {
      ...course,
      tags: course.tags 
        ? (typeof course.tags === 'string' ? JSON.parse(course.tags) : course.tags)
        : [],
      previewLessons: course.previewLessons
        ? (typeof course.previewLessons === 'string' ? JSON.parse(course.previewLessons) : course.previewLessons)
        : [],
      languagesKnown: course.creator?.languagesKnown
        ? (typeof course.creator.languagesKnown === 'string' ? JSON.parse(course.creator.languagesKnown) : course.creator.languagesKnown)
        : [],
      languagesLearning: course.creator?.languagesLearning
        ? (typeof course.creator.languagesLearning === 'string' ? JSON.parse(course.creator.languagesLearning) : course.creator.languagesLearning)
        : [],
    };
  }
}

export const catalogService = new CatalogService();
