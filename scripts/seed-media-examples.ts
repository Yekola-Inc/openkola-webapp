#!/usr/bin/env npx tsx

import { prisma } from "@/lib/prisma/client";

// ========================================
// DONNÉES MÉDIAS EXEMPLES
// ========================================

const SAMPLE_MEDIA = [
  {
    originalName: "salutations-bambara-audio.mp3",
    fileName: "salutations-bambara-audio.mp3", 
    url: "https://commondatastorage.googleapis.com/codeskulptor-demos/DDR_assets/Kangaroo_MusiQue_-_The_Neverwritten_Role_Playing_Game.mp3",
    mimeType: "audio/mpeg",
    size: 245760,
    category: "AUDIO" as const,
    contentHash: "audio-bambara-salutations",
  },
  {
    originalName: "greetings-chart.jpg",
    fileName: "greetings-chart.jpg",
    url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=400&fit=crop&q=80&ixlib=rb-4.0.3&auto=format&fm=webp",
    mimeType: "image/jpeg",
    size: 156400,
    category: "IMAGE" as const,
    contentHash: "image-bambara-chart",
  },
  {
    originalName: "family-vocabulary.pdf",
    fileName: "family-vocabulary.pdf",
    url: "#", // URL fictive pour PDF
    mimeType: "application/pdf",
    size: 89430,
    category: "DOCUMENT" as const,
    contentHash: "doc-bambara-family",
  },
  {
    originalName: "bambara-salutations-video.mp4",
    fileName: "bambara-salutations-video.mp4",
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    mimeType: "video/mp4", 
    size: 5242880,
    category: "VIDEO" as const,
    contentHash: "video-bambara-salutations",
  },
  {
    originalName: "twi-pronunciation-demo.mp4",
    fileName: "twi-pronunciation-demo.mp4", 
    url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4",
    mimeType: "video/mp4",
    size: 1048576,
    category: "VIDEO" as const,
    contentHash: "video-twi-pronunciation",
  },
  {
    originalName: "dioula-negotiation-phrases.pdf",
    fileName: "dioula-negotiation-phrases.pdf",
    url: "#", // URL fictive pour PDF
    mimeType: "application/pdf",
    size: 67200,
    category: "DOCUMENT" as const,
    contentHash: "doc-dioula-nego",
  },
  {
    originalName: "twi-greetings-audio.mp3",
    fileName: "twi-greetings-audio.mp3",
    url: "https://commondatastorage.googleapis.com/codeskulptor-demos/DDR_assets/Kangaroo_MusiQue_-_The_Neverwritten_Role_Playing_Game.mp3",
    mimeType: "audio/mpeg",
    size: 198340,
    category: "AUDIO" as const,
    contentHash: "audio-twi-greetings",
  }
];

// ========================================
// FONCTION PRINCIPALE
// ========================================

async function seedMediaExamples() {
  console.log("🎬 Démarrage du seed des médias exemples...");

  try {
    // Récupérer les utilisateurs créateurs
    const creators = await prisma.user.findMany({
      where: {
        email: {
          in: ["amara.diallo@openkola.com", "kofi.asante@openkola.com"]
        }
      }
    });

    if (creators.length === 0) {
      throw new Error("Aucun créateur trouvé. Exécutez d'abord le seed des cours.");
    }

    // Récupérer tous les cours et leurs leçons
    const courses = await prisma.course.findMany({
      include: {
        modules: {
          include: {
            lessons: true
          }
        }
      }
    });

    console.log(`📚 ${courses.length} cours trouvés`);

    // Créer les médias exemples
    console.log("📎 Création des médias...");
    
    const mediaPromises = SAMPLE_MEDIA.map((mediaData, index) => {
      return prisma.mediaFile.create({
        data: {
          ...mediaData,
          uploadedById: creators[index % creators.length].id,
        }
      });
    });

    const createdMedia = await Promise.all(mediaPromises);
    console.log(`✅ ${createdMedia.length} médias créés`);

    // Attacher les médias aux leçons
    console.log("🔗 Attachement des médias aux leçons...");
    let attachmentCount = 0;

    for (const course of courses) {
      for (const module of course.modules) {
        for (const lesson of module.lessons) {
          // Attacher 1-3 médias aléatoires à chaque leçon
          const numMedia = Math.floor(Math.random() * 3) + 1;
          const randomMedia = createdMedia
            .sort(() => 0.5 - Math.random())
            .slice(0, numMedia);

          for (const media of randomMedia) {
            await prisma.mediaFile.update({
              where: { id: media.id },
              data: {
                courseId: course.id,
                lessonId: lesson.id,
              }
            });
            attachmentCount++;
          }

          console.log(`  📝 Leçon "${lesson.title}": ${randomMedia.length} médias attachés`);
        }
      }
    }

    console.log(`\n📊 Statistiques:`);
    console.log(`📎 Médias créés: ${createdMedia.length}`);
    console.log(`🔗 Attachements créés: ${attachmentCount}`);
    console.log(`\n🎉 Seed des médias terminé avec succès !`);

  } catch (error) {
    console.error("❌ Erreur lors du seed des médias:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter le script
seedMediaExamples();

export default seedMediaExamples;