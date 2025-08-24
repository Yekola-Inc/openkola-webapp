#!/usr/bin/env npx tsx

import { prisma } from "@/lib/prisma/client";

async function cleanMediaFiles() {
  console.log("🧹 Nettoyage des médias existants...");
  
  try {
    // Supprimer tous les médias
    const deletedMedia = await prisma.mediaFile.deleteMany({});
    console.log(`✅ ${deletedMedia.count} médias supprimés`);
    
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanMediaFiles();