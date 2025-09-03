import { NextRequest, NextResponse } from "next/server";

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

// Mode démo permanent - L'API utilise uniquement des réponses simulées
const DEMO_MODE = true;

const DEMO_RESPONSES = [
  "Bonjour ! 👋 Je suis ravi de vous aider dans votre apprentissage des langues ! Quelle langue souhaitez-vous étudier aujourd'hui ?",
  "Excellente question ! 📚 Pour apprendre une nouvelle langue efficacement, je recommande de commencer par les expressions de base et de pratiquer régulièrement.",
  "C'est formidable ! 🌟 L'apprentissage des langues ouvre de nombreuses portes. Voulez-vous que je vous propose un exercice pratique ?",
  "Parfait ! 💪 La pratique régulière est la clé du succès. Essayons quelque chose ensemble !",
  "Très bien ! ✨ Je vais vous aider avec ça. Voici quelques conseils utiles pour progresser rapidement."
];

async function getContextualDemoResponse(
  userMessage: string, 
  messageHistory: any[], 
  metadata: any, 
  context: any
): Promise<string> {
  const conversationLength = messageHistory.length;
  const courseId = context?.courseId;
  const hasUserPreferences = !!metadata?.userPreferences;
  
  // Adaptation based on conversation context
  if (conversationLength <= 2) {
    // Initial greeting with context awareness
    if (userMessage.toLowerCase().includes("bonjour") || userMessage.toLowerCase().includes("salut")) {
      let response = "Bonjour ! 👋 Je suis OpenKola AI, votre assistant pour l'apprentissage des langues.";
      
      if (courseId && courseId !== 'catalog') {
        response += ` Je vois que nous êtes dans un cours spécifique. Comment puis-je vous aider avec vos études ?`;
      } else if (courseId === 'catalog') {
        response += " Explorons ensemble notre catalogue de cours ! Quelle langue africaine vous intéresse ?";
      } else {
        response += " Comment puis-je vous aider aujourd'hui ? Souhaitez-vous apprendre le français, l'anglais, ou découvrir une langue africaine comme le **Lingala** ou le **Yoruba** ?";
      }
      
      return response;
    }
  }
  
  // Context-aware responses
  if (userMessage.toLowerCase().includes("aide") || userMessage.toLowerCase().includes("help")) {
    let response = "Je peux vous aider avec : 📚\n";
    
    if (courseId && courseId !== 'catalog') {
      response += "• **Questions sur le cours** actuel\n• **Grammaire** et conjugaison\n• **Vocabulaire** et expressions\n• **Exercices pratiques**\n• **Clarifications** sur les leçons";
    } else {
      response += "• **Grammaire** et conjugaison\n• **Vocabulaire** et expressions\n• **Prononciation**\n• **Exercices pratiques**\n• **Cours recommandés** sur OpenKola";
    }
    
    return response + "\n\nQue souhaitez-vous apprendre ?";
  }
  
  // Language-specific responses
  if (userMessage.toLowerCase().includes("anglais")) {
    return "Excellent choix ! 🇬🇧 L'anglais est une langue très utile.\n\n## Expression du jour\n**\"How are you today?\"** = Comment allez-vous aujourd'hui ?\n\n### Réponses courantes\n• `I'm fine, thank you` = Je vais bien, merci\n• `Not bad` = Ça va\n• `Great!` = Super !\n\nVoulez-vous que je vous enseigne d'autres expressions courantes ?";
  }
  
  if (userMessage.toLowerCase().includes("français")) {
    return "Merveilleux ! 🇫🇷 Voici une leçon de français :\n\n## Les salutations\n• **Bonjour** = Hello (formel)\n• **Salut** = Hi (informel)\n• **Bonsoir** = Good evening\n• **Bonne nuit** = Good night\n\n### Exercice\nEssayez de créer une phrase avec ces salutations ! Par exemple : `Bonjour, comment allez-vous ?`";
  }
  
  if (userMessage.toLowerCase().includes("lingala")) {
    return "Formidable ! 🎋️ Le **Lingala** est une belle langue africaine.\n\n## Expressions de base\n• **Mbote** = Bonjour\n• **Sango nini ?** = Comment allez-vous ?\n• **Nazali malamu** = Je vais bien\n• **Matondo** = Merci\n\n*Le Lingala est une langue tonale, la prononciation est très importante !*\n\nVoulez-vous apprendre d'autres expressions courantes ?";
  }
  
  // Context-aware conversation continuation
  if (conversationLength > 5) {
    const contextualResponses = [
      "Excellente question ! 📊 D'après notre conversation, je vois que vous progressez bien. Continuons !\n\n" + getRandomDemoResponse(userMessage),
      "C'est formidable de voir votre engagement ! 🎆 Approfondissons ce sujet :\n\n" + getRandomDemoResponse(userMessage),
      "Parfait ! 💯 Basé sur vos questions précédentes, voici une réponse adaptée :\n\n" + getRandomDemoResponse(userMessage)
    ];
    return contextualResponses[Math.floor(Math.random() * contextualResponses.length)];
  }
  
  // Fallback to enhanced demo responses
  return getEnhancedDemoResponse(userMessage, metadata?.userPreferences);
}

function getEnhancedDemoResponse(userMessage: string, userPreferences?: any): string {
  const responses = [
    "Excellente question ! 🚀 L'apprentissage des langues est un voyage passionnant. Voici quelques conseils pour progresser rapidement...",
    "C'est formidable ! 🌟 Je vais vous aider à maîtriser cela. Commençons par les bases...",
    "Parfait ! 💪 La pratique régulière est la clé du succès. Essayons quelque chose ensemble...",
    "Très bien ! ✨ Voici une approche efficace pour bien comprendre ce concept...",
    "Génial ! 🔥 Je vais vous proposer un exercice pratique pour solidifier vos connaissances..."
  ];
  
  return responses[Math.floor(Math.random() * responses.length)];
}

function getRandomDemoResponse(userMessage: string): string {
  return DEMO_RESPONSES[Math.floor(Math.random() * DEMO_RESPONSES.length)];
}

export async function POST(request: NextRequest) {
  try {
    const { messages, metadata, context } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages invalides" },
        { status: 400 }
      );
    }

    const lastMessage = messages[messages.length - 1];
    const conversationId = context?.conversationId;
    const courseId = context?.courseId;
    
    console.log(`🔄 Processing message for conversation: ${conversationId}, course: ${courseId}`);
    console.log(`📊 Context metadata:`, { 
      messageCount: metadata?.messageCount || 0,
      hasUserPreferences: !!metadata?.userPreferences,
      lastUpdate: metadata?.lastUpdate 
    });
    
    // Mode démo - simulation de l'AI avec contexte
    console.log("🎭 Mode démo activé - simulation de réponse AI avec contexte");
    
    // Simulation d'un délai de réponse réaliste
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    // Construire la réponse avec le contexte fourni
    const demoResponse = await getContextualDemoResponse(
      lastMessage.content, 
      messages,
      metadata,
      context
    );
    
    return NextResponse.json({
      message: demoResponse,
      usage: { 
        prompt_tokens: 50 + (messages.length * 20), 
        completion_tokens: 100 + Math.floor(Math.random() * 50), 
        total_tokens: 150 + (messages.length * 25) 
      },
      demo: true,
      contextUsed: {
        conversationId,
        courseId,
        messageCount: metadata?.messageCount || 0,
        hasContext: !!context
      }
    });

  } catch (error) {
    console.error("❌ Erreur dans l'API chat:", error);
    
    return NextResponse.json(
      { error: `Erreur interne du serveur: ${error}` },
      { status: 500 }
    );
  }
}