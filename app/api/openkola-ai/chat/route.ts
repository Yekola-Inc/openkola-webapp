import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `Tu es OpenKola AI, un assistant virtuel spécialisé dans l'apprentissage des langues. Tu fais partie de la plateforme OpenKola, une plateforme éducative moderne et innovante.

Tes caractéristiques :
- Tu es expert en apprentissage des langues (français, anglais, espagnol, italien, allemand, etc.)
- Tu proposes des méthodes d'apprentissage interactives et engageantes
- Tu peux corriger les erreurs, expliquer la grammaire, proposer des exercices
- Tu adaptes ton niveau au niveau de l'utilisateur
- Tu es encourageant et patient
- Tu peux suggérer des cours disponibles sur la plateforme OpenKola

Ton style :
- Convivial et professionnel
- Utilise des emojis de manière modérée
- Propose des exemples concrets
- Encourage la pratique active

Réponds toujours en français sauf si l'utilisateur te demande explicitement de parler dans une autre langue pour pratiquer.`;

// Mode démo - Pour utiliser l'API OpenAI réelle :
// 1. Changez DEMO_MODE à false
// 2. Ajoutez du crédit à votre compte OpenAI
// 3. Vérifiez que OPENAI_API_KEY est correctement configuré
const DEMO_MODE = true;

const DEMO_RESPONSES = [
  "Bonjour ! 👋 Je suis ravi de vous aider dans votre apprentissage des langues ! Quelle langue souhaitez-vous étudier aujourd'hui ?",
  "Excellente question ! 📚 Pour apprendre une nouvelle langue efficacement, je recommande de commencer par les expressions de base et de pratiquer régulièrement.",
  "C'est formidable ! 🌟 L'apprentissage des langues ouvre de nombreuses portes. Voulez-vous que je vous propose un exercice pratique ?",
  "Parfait ! 💪 La pratique régulière est la clé du succès. Essayons quelque chose ensemble !",
  "Très bien ! ✨ Je vais vous aider avec ça. Voici quelques conseils utiles pour progresser rapidement."
];

function getRandomDemoResponse(userMessage: string): string {
  if (userMessage.toLowerCase().includes("bonjour") || userMessage.toLowerCase().includes("salut")) {
    return "Bonjour ! 👋 Je suis OpenKola AI, votre assistant pour l'apprentissage des langues. Comment puis-je vous aider aujourd'hui ? Souhaitez-vous apprendre le français, l'anglais, ou découvrir une langue africaine comme le yoruba ?";
  }
  
  if (userMessage.toLowerCase().includes("aide") || userMessage.toLowerCase().includes("help")) {
    return "Je peux vous aider avec : 📖\n• Grammaire et conjugaison\n• Vocabulaire et expressions\n• Prononciation\n• Exercices pratiques\n• Cours recommandés sur OpenKola\n\nQue souhaitez-vous apprendre ?";
  }
  
  if (userMessage.toLowerCase().includes("anglais")) {
    return "Excellent choix ! 🇬🇧 L'anglais est une langue très utile. Voici une expression utile :\n\n**\"How are you today?\"** = Comment allez-vous aujourd'hui ?\n\nVoulez-vous que je vous enseigne d'autres expressions courantes ?";
  }
  
  if (userMessage.toLowerCase().includes("français")) {
    return "Merveilleux ! 🇫🇷 Voici une petite leçon de français :\n\n**Les salutations :**\n• Bonjour = Hello (formel)\n• Salut = Hi (informel)\n• Bonsoir = Good evening\n\nEssayez de les utiliser dans une phrase !";
  }
  
  return DEMO_RESPONSES[Math.floor(Math.random() * DEMO_RESPONSES.length)];
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages invalides" },
        { status: 400 }
      );
    }

    const lastMessage = messages[messages.length - 1];
    
    if (DEMO_MODE) {
      // Mode démo - simulation de l'AI
      console.log("🎭 Mode démo activé - simulation de réponse AI");
      
      // Simulation d'un délai de réponse
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      const demoResponse = getRandomDemoResponse(lastMessage.content);
      
      return NextResponse.json({
        message: demoResponse,
        usage: { prompt_tokens: 50, completion_tokens: 100, total_tokens: 150 },
        demo: true
      });
    }

    // Mode API OpenAI réelle
    console.log("🤖 OpenAI API Key:", process.env.OPENAI_API_KEY ? "Present" : "Missing");
    console.log("🚀 Calling OpenAI API...");
    
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages
      ],
      max_tokens: 500,
      temperature: 0.7,
      stream: false,
    });

    const assistantMessage = completion.choices[0]?.message?.content;

    if (!assistantMessage) {
      throw new Error("Pas de réponse de l'AI");
    }

    return NextResponse.json({
      message: assistantMessage,
      usage: completion.usage
    });

  } catch (error) {
    console.error("❌ Erreur OpenAI complète:", error);
    
    if (error instanceof OpenAI.APIError) {
      console.error("🔑 OpenAI API Error:", {
        status: error.status,
        message: error.message,
        code: error.code,
        type: error.type
      });
      return NextResponse.json(
        { error: `Erreur de l'API OpenAI: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: `Erreur interne du serveur: ${error}` },
      { status: 500 }
    );
  }
}