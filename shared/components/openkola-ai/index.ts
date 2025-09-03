// Main components
export { OpenKolaAI } from './OpenKolaAI';
export { OpenKolaAIExtended } from './OpenKolaAIExtended';
export { OpenKolaAISidebar } from './OpenKolaAISidebar';
export { OpenKolaAIErgonomic } from './OpenKolaAIErgonomic';

// Individual components for custom usage
export { ChatMessage } from './components/ChatMessage';
export { ChatInput } from './components/ChatInput';
export { ChatHeader } from './components/ChatHeader';
export { ChatStatus, TypingIndicator } from './components/ChatStatus';
export { ConversationSidebar } from './components/ConversationSidebar';

// Hooks
export { useWebSocket } from './hooks/useWebSocket';
export { useConversations } from './hooks/useConversations';

// Utils
export { ChatStorage } from './utils/storage';
export { ConversationManager } from './utils/conversationManager';

// Types
export type {
  Message,
  ChatContext,
  ChatConfig,
  ConnectionStatus,
  Conversation
} from './types';