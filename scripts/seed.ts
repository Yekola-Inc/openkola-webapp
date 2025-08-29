import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ========================================
// DONNÉES DE TEST
// ========================================

const testUsers = [
  {
    email: "creator1@openkola.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.gS8vri", // 'password123'
    firstName: "Aminata",
    lastName: "Diallo",
    bio: "Enseignante passionnée de langues africaines",
    country: "Sénégal",
    city: "Dakar",
    timezone: "Africa/Dakar",
    languagesKnown: JSON.stringify(["Français", "Wolof"]),
    languagesLearning: JSON.stringify(["Anglais"]),
    role: "CREATOR" as const,
    status: "ACTIVE" as const,
    emailVerified: true,
  },
  {
    email: "creator2@openkola.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.gS8vri",
    firstName: "Kofi",
    lastName: "Mensah",
    bio: "Expert en culture et traditions africaines",
    country: "Ghana",
    city: "Accra",
    timezone: "Africa/Accra",
    languagesKnown: JSON.stringify(["Anglais", "Twi", "Ga"]),
    languagesLearning: JSON.stringify(["Français"]),
    role: "CREATOR" as const,
    status: "ACTIVE" as const,
    emailVerified: true,
  },
  {
    email: "learner@openkola.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.gS8vri",
    firstName: "Fatima",
    lastName: "Hassan",
    bio: "Étudiante passionnée par les langues africaines",
    country: "Maroc",
    city: "Casablanca",
    timezone: "Africa/Casablanca",
    languagesKnown: JSON.stringify(["Arabe", "Français"]),
    languagesLearning: JSON.stringify(["Swahili", "Yoruba"]),
    role: "USER" as const,
    status: "ACTIVE" as const,
    emailVerified: true,
  },
];

const testCourses = [
  {
    title: "Apprendre le Swahili - Niveau Débutant",
    slug: "swahili-debutant",
    description:
      "Découvrez les bases de la langue swahili, parlée par plus de 100 millions de personnes en Afrique de l'Est.",
    shortDescription: "Maîtrisez les fondamentaux du swahili en 10 lessons",
    type: "LANGUAGE" as const,
    languageTaught: "Swahili",
    level: "BEGINNER" as const,
    region: "Afrique de l'Est",
    tags: JSON.stringify(["swahili", "débutant", "grammaire", "vocabulaire"]),
    coverImage:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
    status: "PUBLISHED" as const,
    isPublic: true,
    isFree: true,
    rating: 4.8,
    totalRatings: 45,
    enrollmentsCount: 156,
    previewLessons: JSON.stringify(["lesson1", "lesson2"]),
  },
  {
    title: "Culture Yoruba - Traditions et Histoire",
    slug: "culture-yoruba",
    description:
      "Plongez dans la riche culture yoruba du Nigeria et du Bénin. Découvrez les traditions, l'histoire et les croyances.",
    shortDescription: "Explorez la culture yoruba à travers ses traditions",
    type: "CULTURE" as const,
    languageTaught: "Yoruba",
    level: "INTERMEDIATE" as const,
    region: "Afrique de l'Ouest",
    tags: JSON.stringify([
      "yoruba",
      "culture",
      "traditions",
      "histoire",
      "nigeria",
    ]),
    coverImage:
      "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&h=300&fit=crop",
    status: "PUBLISHED" as const,
    isPublic: true,
    isFree: false,
    rating: 4.9,
    totalRatings: 32,
    enrollmentsCount: 89,
    previewLessons: JSON.stringify(["lesson1"]),
  },
  {
    title: "Amharic pour Voyageurs",
    slug: "amharic-voyageurs",
    description:
      "Apprenez l'amharique, la langue officielle de l'Éthiopie, pour vos voyages et échanges culturels.",
    shortDescription: "Survival amharique pour vos voyages en Éthiopie",
    type: "LANGUAGE" as const,
    languageTaught: "Amharique",
    level: "BEGINNER" as const,
    region: "Afrique de l'Est",
    tags: JSON.stringify([
      "amharique",
      "éthiopie",
      "voyage",
      "survival",
      "conversation",
    ]),
    coverImage:
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
    status: "PUBLISHED" as const,
    isPublic: true,
    isFree: true,
    rating: 4.6,
    totalRatings: 28,
    enrollmentsCount: 73,
    previewLessons: JSON.stringify(["lesson1", "lesson2", "lesson3"]),
  },
  {
    title: "Musique Traditionnelle Africaine",
    slug: "musique-traditionnelle-africaine",
    description:
      "Découvrez les instruments, rythmes et mélodies de la musique traditionnelle africaine.",
    shortDescription: "Voyage musical à travers l'Afrique traditionnelle",
    type: "CULTURE" as const,
    languageTaught: "Multilingue",
    level: "BEGINNER" as const,
    region: "Afrique",
    tags: JSON.stringify([
      "musique",
      "tradition",
      "instruments",
      "rythmes",
      "culture",
    ]),
    coverImage:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop",
    status: "PUBLISHED" as const,
    isPublic: true,
    isFree: false,
    rating: 4.7,
    totalRatings: 41,
    enrollmentsCount: 112,
    previewLessons: JSON.stringify(["lesson1"]),
  },
];

// ========================================
// FONCTION PRINCIPALE
// ========================================

async function main() {
  console.log("🌱 Début du seeding...");

  try {
    // Nettoyer la base de données
    console.log("🧹 Nettoyage de la base de données...");
    await prisma.refreshToken.deleteMany();
    await prisma.lessonProgress.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.review.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.quizQuestion.deleteMany();
    await prisma.quiz.deleteMany();
    await prisma.resource.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.module.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();

    // Create les utilisateurs
    console.log("👥 Création des utilisateurs...");
    const createdUsers = [];
    for (const userData of testUsers) {
      const user = await prisma.user.create({ data: userData });
      createdUsers.push(user);
      console.log(`✅ Utilisateur créé: ${user.email}`);
    }

    // Create les cours
    console.log("📚 Création des cours...");
    for (let i = 0; i < testCourses.length; i++) {
      const courseData = testCourses[i];
      const creator = createdUsers[i % 2]; // Alterner entre les créateurs

      const course = await prisma.course.create({
        data: {
          ...courseData,
          creatorId: creator.id,
        },
      });

      console.log(`✅ Cours créé: ${course.title}`);

      // Create des modules et lessons pour chaque cours
      await createModulesAndLessons(course.id, course.title);
    }

    console.log("🎉 Seeding terminé avec succès !");
  } catch (error) {
    console.error("❌ Erreur lors du seeding:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// ========================================
// CRÉATION DES MODULES ET LEÇONS
// ========================================

async function createModulesAndLessons(courseId: string, courseTitle: string) {
  const modules = [
    {
      title: "Introduction",
      description: "Bienvenue dans ce cours !",
      order: 1,
    },
    {
      title: "Fondamentaux",
      description: "Les bases essentielles",
      order: 2,
    },
    {
      title: "Pratique",
      description: "Exercices et applications",
      order: 3,
    },
  ];

  for (const moduleData of modules) {
    const module = await prisma.module.create({
      data: {
        ...moduleData,
        courseId,
      },
    });

    // Create des lessons pour chaque module
    const lessonsCount = moduleData.order === 1 ? 2 : 3;
    for (let i = 1; i <= lessonsCount; i++) {
      await prisma.lesson.create({
        data: {
          title: `${moduleData.title} - Leçon ${i}`,
          description: `Description de la lesson ${i} du module ${moduleData.title}`,
          content: `Contenu de la lesson ${i} du module ${moduleData.title}`,
          type: i === 1 ? "VIDEO" : "TEXT",
          order: i,
          moduleId: module.id,
          duration: i === 1 ? 300 : undefined, // 5 minutes for the vidéo
        },
      });
    }
  }
}

// ========================================
// EXÉCUTION
// ========================================

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
