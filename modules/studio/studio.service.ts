import { Prisma } from "@prisma/client";
import { z } from "zod";

// ========================================
// SCHEMAS DE VALIDATION
// ========================================

export const CreateCourseSchema = z.object({
  title: z.string().min(1, "Titre requis").max(200, "Titre trop long"),
  description: z.string().min(10, "Description trop courte").max(2000, "Description trop longue"),
  shortDescription: z.string().max(500, "Description courte trop longue").optional(),
  type: z.enum(["LANGUAGE", "CULTURE", "OTHER"]),
  languageTaught: z.string().min(1, "Langue enseignée requise"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  region: z.string().optional(),
  tags: z.array(z.string()).max(10, "Maximum 10 tags").default([]),
  coverImage: z.string().optional(),
  thumbnail: z.string().optional(),
  isFree: z.boolean().default(false),
  isPublic: z.boolean().default(false),
});

export const UpdateCourseSchema = CreateCourseSchema.partial().extend({
  id: z.string().cuid("ID de cours invalide"),
});

export const CreateModuleSchema = z.object({
  courseId: z.string().cuid("ID de cours invalide"),
  title: z.string().min(1, "Titre requis").max(200, "Titre trop long"),
  description: z.string().max(1000, "Description trop longue").optional(),
  order: z.number().nonnegative("Index d'ordre invalide"),
});

export const CreateLessonSchema = z.object({
  moduleId: z.string().cuid("ID de module invalide"),
  title: z.string().min(1, "Titre requis").max(200, "Titre trop long"),
  description: z.string().max(1000, "Description trop longue").optional(),
  content: z.string().min(1, "Contenu requis"),
  type: z.enum(["TEXT", "VIDEO", "AUDIO", "QUIZ", "INTERACTIVE"]),
  order: z.number().nonnegative("Index d'ordre invalide"),
  duration: z.number().positive("Durée doit être positive").optional(),
  isPreview: z.boolean().default(false),
});

// ========================================
// TYPES
// ========================================

export type CreateCourseInput = z.infer<typeof CreateCourseSchema>;
export type UpdateCourseInput = z.infer<typeof UpdateCourseSchema>;
export type CreateModuleInput = z.infer<typeof CreateModuleSchema>;
export type CreateLessonInput = z.infer<typeof CreateLessonSchema>;

export interface StudioStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
}

// ========================================
// SERVICE STUDIO
// ========================================

export class StudioService {
  private prisma: any;

  constructor() {
    // Import dynamique pour éviter les erreurs SSR
    this.initPrisma();
  }

  private async initPrisma() {
    if (!this.prisma) {
      const { prisma } = await import("@/lib/prisma/client");
      this.prisma = prisma;
    }
  }

  // ========================================
  // GESTION DES COURS
  // ========================================

  async createCourse(creatorId: string, data: CreateCourseInput) {
    await this.initPrisma();

    // Vérifier que l'utilisateur est un créateur
    const user = await this.prisma.user.findUnique({
      where: { id: creatorId },
      select: { role: true, emailVerified: true, status: true }
    });

    if (!user || !["CREATOR", "ADMIN"].includes(user.role)) {
      throw new Error("Accès non autorisé - rôle créateur requis");
    }

    if (!user.emailVerified || user.status !== "ACTIVE") {
      throw new Error("Compte non vérifié ou inactif");
    }

    // Validation des données
    const validatedData = CreateCourseSchema.parse(data);

    // Créer le cours
    const course = await this.prisma.course.create({
      data: {
        ...validatedData,
        slug: this.generateSlug(validatedData.title),
        creatorId,
        status: "DRAFT",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          }
        },
        _count: {
          select: {
            modules: true,
            enrollments: true,
            reviews: true,
          }
        }
      }
    });

    return course;
  }

  async updateCourse(creatorId: string, data: UpdateCourseInput) {
    await this.initPrisma();

    // Validation des données
    const validatedData = UpdateCourseSchema.parse(data);
    const { id, ...updateData } = validatedData;

    // Vérifier la propriété du cours
    const existingCourse = await this.prisma.course.findUnique({
      where: { id },
      select: { creatorId: true, status: true }
    });

    if (!existingCourse || existingCourse.creatorId !== creatorId) {
      throw new Error("Cours non trouvé ou accès non autorisé");
    }

    // Préparer les données de mise à jour
    const updatePayload: any = {
      ...updateData,
      updatedAt: new Date(),
    };

    // Mettre à jour le slug si le titre change
    if (updateData.title) {
      updatePayload.slug = this.generateSlug(updateData.title);
    }

    const course = await this.prisma.course.update({
      where: { id },
      data: updatePayload,
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          }
        },
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                type: true,
                duration: true,
                order: true,
              }
            }
          }
        },
        _count: {
          select: {
            modules: true,
            enrollments: true,
            reviews: true,
          }
        }
      }
    });

    return course;
  }

  async getCoursesByCreator(creatorId: string, page = 1, limit = 10) {
    await this.initPrisma();

    const skip = (page - 1) * limit;

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        where: { creatorId },
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
        include: {
          _count: {
            select: {
              modules: true,
              enrollments: true,
              reviews: true,
            }
          }
        }
      }),
      this.prisma.course.count({
        where: { creatorId }
      })
    ]);

    return {
      courses,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      }
    };
  }

  async getCourseForEdit(creatorId: string, courseId: string) {
    await this.initPrisma();

    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          }
        },
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" }
            }
          }
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
          }
        }
      }
    });

    if (!course || course.creatorId !== creatorId) {
      throw new Error("Cours non trouvé ou accès non autorisé");
    }

    // Transformer les données JSON
    return {
      ...course,
      tags: course.tags 
        ? (typeof course.tags === 'string' ? JSON.parse(course.tags) : course.tags)
        : [],
      previewLessons: course.previewLessons
        ? (typeof course.previewLessons === 'string' ? JSON.parse(course.previewLessons) : course.previewLessons)
        : [],
    };
  }

  async deleteCourse(creatorId: string, courseId: string) {
    await this.initPrisma();

    // Vérifier la propriété et le statut
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { 
        creatorId: true, 
        status: true,
        _count: {
          select: { enrollments: true }
        }
      }
    });

    if (!course || course.creatorId !== creatorId) {
      throw new Error("Cours non trouvé ou accès non autorisé");
    }

    if (course.status === "PUBLISHED" && course._count.enrollments > 0) {
      throw new Error("Impossible de supprimer un cours avec des inscriptions");
    }

    // Supprimer le cours (cascade supprime modules/leçons)
    await this.prisma.course.delete({
      where: { id: courseId }
    });

    return { success: true };
  }

  async publishCourse(creatorId: string, courseId: string) {
    await this.initPrisma();

    // Vérifier la propriété
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          include: {
            lessons: true
          }
        }
      }
    });

    if (!course || course.creatorId !== creatorId) {
      throw new Error("Cours non trouvé ou accès non autorisé");
    }

    // Vérifier que le cours a du contenu
    if (course.modules.length === 0) {
      throw new Error("Le cours doit avoir au moins un module");
    }

    const hasLessons = course.modules.some((module: any) => module.lessons.length > 0);
    if (!hasLessons) {
      throw new Error("Le cours doit avoir au moins une leçon");
    }

    // Publier le cours
    const updatedCourse = await this.prisma.course.update({
      where: { id: courseId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        updatedAt: new Date(),
      }
    });

    return updatedCourse;
  }

  async unpublishCourse(creatorId: string, courseId: string) {
    await this.initPrisma();

    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { creatorId: true }
    });

    if (!course || course.creatorId !== creatorId) {
      throw new Error("Cours non trouvé ou accès non autorisé");
    }

    const updatedCourse = await this.prisma.course.update({
      where: { id: courseId },
      data: {
        status: "DRAFT",
        publishedAt: null,
        updatedAt: new Date(),
      }
    });

    return updatedCourse;
  }

  // ========================================
  // GESTION DES MODULES
  // ========================================

  async createModule(creatorId: string, data: CreateModuleInput) {
    await this.initPrisma();

    // Vérifier que le créateur possède le cours
    const course = await this.prisma.course.findUnique({
      where: { id: data.courseId },
      select: { creatorId: true }
    });

    if (!course || course.creatorId !== creatorId) {
      throw new Error("Cours non trouvé ou accès non autorisé");
    }

    const validatedData = CreateModuleSchema.parse(data);

    const module = await this.prisma.module.create({
      data: {
        ...validatedData,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      include: {
        lessons: {
          orderBy: { order: "asc" }
        }
      }
    });

    return module;
  }

  // ========================================
  // GESTION DES LEÇONS
  // ========================================

  async createLesson(creatorId: string, data: CreateLessonInput) {
    await this.initPrisma();

    // Vérifier que le créateur possède le module
    const module = await this.prisma.module.findUnique({
      where: { id: data.moduleId },
      include: {
        course: {
          select: { creatorId: true }
        }
      }
    });

    if (!module || module.course.creatorId !== creatorId) {
      throw new Error("Module non trouvé ou accès non autorisé");
    }

    const validatedData = CreateLessonSchema.parse(data);

    const lesson = await this.prisma.lesson.create({
      data: {
        ...validatedData,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    });

    return lesson;
  }

  // ========================================
  // STATISTIQUES
  // ========================================

  async getStudioStats(creatorId: string): Promise<StudioStats> {
    await this.initPrisma();

    const [
      totalCourses,
      publishedCourses,
      draftCourses,
      enrollments,
      reviews
    ] = await Promise.all([
      this.prisma.course.count({
        where: { creatorId }
      }),
      this.prisma.course.count({
        where: { creatorId, status: "PUBLISHED" }
      }),
      this.prisma.course.count({
        where: { creatorId, status: "DRAFT" }
      }),
      this.prisma.enrollment.count({
        where: {
          course: { creatorId }
        }
      }),
      this.prisma.review.findMany({
        where: {
          course: { creatorId }
        },
        select: { rating: true }
      })
    ]);

    const averageRating = reviews.length > 0 
      ? reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / reviews.length 
      : 0;

    return {
      totalCourses,
      publishedCourses,
      draftCourses,
      totalStudents: enrollments,
      totalRevenue: 0, // TODO: Calculer les revenus
      averageRating: Math.round(averageRating * 10) / 10,
    };
  }

  // ========================================
  // UTILITAIRES
  // ========================================

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
}

// ========================================
// INSTANCE SINGLETON
// ========================================

export const studioService = new StudioService();