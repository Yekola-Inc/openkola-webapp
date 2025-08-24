#!/usr/bin/env npx tsx

import { prisma } from "@/lib/prisma/client";

async function checkMediaFiles() {
  console.log("🔍 Vérification des fichiers médias...");
  
  try {
    // Compter tous les médias
    const totalMedia = await prisma.mediaFile.count();
    console.log(`📎 Total médias: ${totalMedia}`);
    
    // Récupérer les médias avec leurs associations
    const mediaWithAssociations = await prisma.mediaFile.findMany({
      select: {
        id: true,
        originalName: true,
        category: true,
        courseId: true,
        lessonId: true,
      },
    });
    
    console.log("\n📋 Médias et leurs associations:");
    for (const media of mediaWithAssociations) {
      console.log(`  📎 ${media.originalName} (${media.category})`);
      console.log(`     Cours: ${media.courseId || 'Aucun'}`);
      console.log(`     Leçon: ${media.lessonId || 'Aucune'}`);
      console.log('');
    }
    
    // Vérifier les leçons avec médias
    const lessonsWithMedia = await prisma.lesson.findMany({
      where: {
        mediaFiles: {
          some: {}
        }
      },
      select: {
        id: true,
        title: true,
        mediaFiles: {
          select: {
            id: true,
            originalName: true,
            category: true,
          }
        }
      }
    });
    
    console.log(`\n📝 Leçons avec médias: ${lessonsWithMedia.length}`);
    for (const lesson of lessonsWithMedia) {
      console.log(`  📝 ${lesson.title}: ${lesson.mediaFiles.length} médias`);
      for (const media of lesson.mediaFiles) {
        console.log(`    - ${media.originalName} (${media.category})`);
      }
    }
    
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkMediaFiles();