# OpenKola AI - ChatGPT-like Interface

Un système de chat AI extensible avec gestion de conversations multiples, similaire à ChatGPT.

## Composants Disponibles

### 1. OpenKolaAI (Version Simple)
L'interface AI basique avec une seule conversation.

```tsx
import { OpenKolaAI } from '@/shared/components/openkola-ai';

<OpenKolaAI
  context={{
    userId: "user123",
    courseId: "course456"
  }}
  config={{
    placeholder: "Ask me anything...",
    enableHistory: true
  }}
/>
```

### 2. OpenKolaAIExtended (Version ChatGPT)
Interface avancée avec sidebar de conversations et gestion multi-conversations.

```tsx
import { OpenKolaAIExtended } from '@/shared/components/openkola-ai';

<OpenKolaAIExtended
  context={{
    userId: "user123",
    courseId: "course456"
  }}
  position="fullscreen"
  showConversations={true}
  config={{
    apiUrl: process.env.NEXT_PUBLIC_AI_BOT_URL,
    welcomeMessage: "Hello! How can I help you?",
    placeholder: "Type your message...",
    enableHistory: true,
    enableTypingIndicator: true
  }}
/>
```

## Fonctionnalités

### 🗣️ Gestion des Conversations
- **Création automatique** : Première conversation créée automatiquement
- **Conversations multiples** : Créez et gérez plusieurs conversations
- **Changement de conversation** : Basculez entre les conversations instantanément
- **Renommage** : Renommez vos conversations en double-cliquant
- **Suppression** : Supprimez les conversations non désirées
- **Persistance** : Toutes les conversations sont sauvegardées localement

### 💬 Interface Chat
- **Messages en temps réel** : Via WebSocket avec reconnexion automatique
- **Indicateur de frappe** : Montre quand l'AI répond
- **État de connexion** : Affichage clair de l'état en ligne/hors ligne
- **Messages système** : Gestion des erreurs et états offline
- **Auto-scroll** : Défilement automatique vers les nouveaux messages

### 🎨 Interface Utilisateur
- **Sidebar pliable** : Sidebar des conversations peut être réduite
- **Thème sombre/clair** : Support automatique des thèmes
- **Design responsive** : Adapté mobile et desktop
- **Positions flexibles** : `fullscreen`, `modal`, `sidebar`, `inline`

### 💾 Persistance et Storage
- **LocalStorage intelligent** : Sauvegarde par onglet/session
- **Nettoyage automatique** : Suppression des anciens messages
- **Gestion mémoire** : Limites configurables des messages
- **Export/Import** : Possibilité d'exporter les conversations

## Configuration Avancée

### ChatConfig
```tsx
interface ChatConfig {
  apiUrl?: string;                    // URL du serveur WebSocket
  maxMessages?: number;               // Limite de messages par conversation (défaut: 50)
  enableHistory?: boolean;            // Activer la persistance (défaut: true)
  enableTypingIndicator?: boolean;    // Indicateur de frappe (défaut: true)
  placeholder?: string;               // Placeholder du champ de saisie
  welcomeMessage?: string;           // Message de bienvenue
  offlineMessage?: string;           // Message quand offline
  theme?: 'light' | 'dark' | 'auto'; // Thème (défaut: 'auto')
}
```

### ChatContext
```tsx
interface ChatContext {
  courseId?: string;        // ID du cours (optionnel)
  userId: string;          // ID utilisateur (requis)
  sessionId?: string;      // ID de session (optionnel)
  conversationId?: string; // ID conversation active (géré automatiquement)
  metadata?: Record<string, any>; // Métadonnées additionnelles
}
```

### Positions d'Affichage
- **`fullscreen`** : Plein écran (recommandé pour la version étendue)
- **`modal`** : Fenêtre modale avec bordures
- **`sidebar`** : Barre latérale fixe
- **`inline`** : Intégré dans le contenu

## Exemples d'Utilisation

### Page Chat Dédiée
```tsx
// app/chat/page.tsx
"use client";

import { OpenKolaAIExtended } from '@/shared/components/openkola-ai';

export default function ChatPage() {
  return (
    <div className="h-screen">
      <OpenKolaAIExtended
        context={{
          userId: "user123",
          courseId: "general"
        }}
        position="fullscreen"
        showConversations={true}
        config={{
          welcomeMessage: "Hello! I'm your AI assistant.",
          placeholder: "Ask me anything..."
        }}
      />
    </div>
  );
}
```

### Widget Chat dans Sidebar
```tsx
// components/ChatWidget.tsx
import { OpenKolaAI } from '@/shared/components/openkola-ai';

export function ChatWidget({ userId, courseId }) {
  return (
    <OpenKolaAI
      context={{ userId, courseId }}
      position="sidebar"
      width="400px"
      height="600px"
      config={{
        placeholder: "Quick question?",
        maxMessages: 20
      }}
    />
  );
}
```

### Chat Intégré dans Cours
```tsx
// Dans une page de cours
<div className="flex">
  <div className="flex-1">
    {/* Contenu du cours */}
  </div>
  <div className="w-96">
    <OpenKolaAI
      context={{
        userId: user.id,
        courseId: course.id,
        metadata: { courseName: course.title }
      }}
      position="inline"
      config={{
        welcomeMessage: `Welcome to ${course.title}! How can I help?`,
        placeholder: "Ask about this course..."
      }}
    />
  </div>
</div>
```

## Hooks Utilitaires

### useConversations
```tsx
const {
  conversations,
  activeConversationId,
  createConversation,
  switchConversation,
  deleteConversation,
  renameConversation
} = useConversations(userId);
```

### useWebSocket
```tsx
const {
  connectionStatus,
  sendMessage,
  retry
} = useWebSocket({
  apiUrl: "wss://your-api.com",
  context: { userId, courseId },
  onMessage: (message) => console.log(message),
  onError: (error) => console.error(error)
});
```

## Architecture Technique

### Structure des Dossiers
```
shared/components/openkola-ai/
├── components/              # Composants UI
│   ├── ChatMessage.tsx     # Affichage des messages
│   ├── ChatInput.tsx       # Champ de saisie
│   ├── ChatHeader.tsx      # En-tête du chat
│   ├── ChatStatus.tsx      # État de connexion
│   └── ConversationSidebar.tsx # Sidebar conversations
├── hooks/                  # Hooks React
│   ├── useWebSocket.ts     # Gestion WebSocket
│   └── useConversations.ts # Gestion conversations
├── utils/                  # Utilitaires
│   ├── storage.ts          # Persistance messages
│   └── conversationManager.ts # Gestion conversations
├── types/                  # Types TypeScript
│   └── index.ts
├── OpenKolaAI.tsx         # Composant simple
├── OpenKolaAIExtended.tsx # Composant étendu
└── index.ts               # Exports
```

### Gestion des États
- **Messages** : État local React + persistance LocalStorage
- **Conversations** : ConversationManager (singleton pattern)
- **Connexion** : useWebSocket avec reconnexion automatique
- **UI** : États locaux pour sidebar, édition, etc.

### Performance
- **Memoisation** : useMemo pour configurations et listes
- **Callback stable** : useCallback pour les handlers
- **Lazy loading** : Chargement différé des conversations
- **Cleanup** : Nettoyage automatique des anciennes données

## Déploiement et Configuration

### Variables d'Environnement
```bash
# .env.local
NEXT_PUBLIC_AI_BOT_URL="wss://ai.votre-domaine.com"
```

### Configuration WebSocket Server
Le composant s'attend à recevoir ces événements :
- `connect` : Connexion établie
- `login_success` : Authentification réussie
- `message_response` : Réponse de l'AI
- `error` : Erreurs
- `disconnect` : Déconnexion

### Customisation CSS
Toutes les classes sont utilisant Tailwind CSS et sont customisables :
```tsx
<OpenKolaAIExtended
  className="custom-chat-container"
  // ... autres props
/>
```

## Roadmap

### Fonctionnalités Prévues
- [ ] **Recherche dans conversations** : Recherche full-text
- [ ] **Export conversations** : PDF, TXT, JSON
- [ ] **Templates de prompts** : Prompts prédéfinis
- [ ] **Sharing conversations** : Partage de conversations
- [ ] **Voice input** : Saisie vocale
- [ ] **File uploads** : Upload de fichiers dans le chat
- [ ] **Markdown support** : Rendu Markdown avancé
- [ ] **Plugin system** : Extensions tierces

### Améliorations Techniques
- [ ] **Virtualisation** : Liste virtualisée pour performance
- [ ] **PWA support** : Support offline complet
- [ ] **Real-time sync** : Synchronisation multi-onglets
- [ ] **Analytics** : Métriques d'utilisation
- [ ] **A11y improvements** : Accessibilité renforcée

---

Créé avec ❤️ pour la plateforme OpenKola