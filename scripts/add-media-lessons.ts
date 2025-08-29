import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Médias de test gratuits
const TEST_MEDIA = {
  videos: [
    "https://sample-videos.com/zip/10/mp4/480/SampleVideo_480x270_1mb.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4"
  ],
  audios: [
    "https://www2.cs.uic.edu/~i101/SoundFiles/CantinaBand3.wav",
    "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
  ]
};

async function addMediaLessons() {
  try {
    console.log("🎬 Ajout de lessons avec médias de test...");

    // Find les premiers cours créés
    const courses = await prisma.course.findMany({
      include: {
        modules: {
          include: {
            lessons: true
          }
        }
      },
      take: 2
    });

    if (courses.length === 0) {
      console.log("❌ Aucun cours trouvé. Exécutez d'abord le script seed-courses.");
      return;
    }

    let lessonCount = 0;

    for (const course of courses) {
      // Ajouter un module "Médias" à chaque cours
      const mediaModule = await prisma.module.create({
        data: {
          courseId: course.id,
          title: "Leçons Multimédia",
          description: "Découvrez le contenu audiovisuel",
          order: course.modules.length
        }
      });

      // Ajouter une lesson vidéo
      await prisma.lesson.create({
        data: {
          moduleId: mediaModule.id,
          title: "Vidéo d'Introduction",
          description: "Découvrez cette langue à travers une vidéo immersive",
          content: `# Vidéo d'Introduction

Cette vidéo vous présente les bases essentielles de la langue. 

## Ce que vous allez apprendre :
- La prononciation correcte
- Les gestes culturels
- Le contexte historique

Regardez attentivement et prenez des notes !`,
          type: "VIDEO",
          videoUrl: TEST_MEDIA.videos[lessonCount % TEST_MEDIA.videos.length],
          duration: 300, // 5 minutes
          order: 0,
        }
      });

      // Ajouter une lesson audio
      await prisma.lesson.create({
        data: {
          moduleId: mediaModule.id,
          title: "Prononciation Audio",
          description: "Écoutez et répétez les sons fondamentaux",
          content: `# Exercice de Prononciation

## Instructions :
1. Écoutez l'enregistrement complet une first fois
2. Répétez chaque phrase après le locuteur natif  
3. Enregistrez-vous pour comparer votre prononciation
4. Répétez l'exercice jusqu'à maîtrise

## Points d'attention :
- **Tonalité** : Respectez les tons montants et descendants
- **Rythme** : Ne précipitez pas, respectez les pauses
- **Articulation** : Prononcez distinctement chaque syllabe

> 🎧 **Conseil** : Utilisez un casque pour une meilleure qualité audio`,
          type: "AUDIO",
          audioUrl: TEST_MEDIA.audios[lessonCount % TEST_MEDIA.audios.length],
          duration: 180, // 3 minutes
          order: 1,
        }
      });

      // Ajouter une lesson interactive
      await prisma.lesson.create({
        data: {
          moduleId: mediaModule.id,
          title: "Quiz Interactif",
          description: "Testez vos connaissances avec ce quiz interactif",
          content: JSON.stringify({
            type: "FLASHCARDS",
            title: "Vocabulaire de Base",
            cards: [
              {
                id: 1,
                front: "Bonjour",
                back: "I ni ce",
                explanation: "Salutation standard en bambara"
              },
              {
                id: 2,
                front: "Merci",
                back: "I ni ce",
                explanation: "Expression de gratitude"
              },
              {
                id: 3,
                front: "Au revoir",
                back: "Kan ben",
                explanation: "Formule de politesse pour se quitter"
              }
            ]
          }),
          type: "INTERACTIVE",
          duration: 120, // 2 minutes
          order: 2,
        }
      });

      lessonCount++;
      console.log(`✅ Leçons multimédia ajoutées au cours: ${course.title}`);
    }

    console.log(`🎉 ${lessonCount * 3} nouvelles lessons avec médias créées avec succès !`);
    console.log("\n📋 Types de contenu ajoutés :");
    console.log("• Vidéos éducatives avec exemples visuels");
    console.log("• Audio de prononciation avec locuteurs natifs");  
    console.log("• Contenu interactif avec flashcards");
    console.log("\n🔗 URLs de test utilisées :");
    console.log("• Vidéos :", TEST_MEDIA.videos.join(", "));
    console.log("• Audios :", TEST_MEDIA.audios.join(", "));

  } catch (error) {
    console.error("❌ Erreur lors de l'ajout des lessons médias:", error);
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter le script
addMediaLessons();