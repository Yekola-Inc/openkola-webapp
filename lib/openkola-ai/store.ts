import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Conversation, Message, CourseContext, WsStatus } from './types';

function uid(prefix='id'){ return `${prefix}_${Math.random().toString(36).slice(2,9)}_${Date.now()}`; }

// Toast notification types
export type ToastType = 'success' | 'error' | 'warning' | 'info';
export type Toast = {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
};

type State = {
  conversations: Conversation[];
  activeId: string | null;
  wsStatus: WsStatus;
  toasts: Toast[];
};

type Actions = {
  createConversation: (title?: string) => string;
  setActiveConversation: (id: string) => void;
  removeConversation: (id: string) => void;
  addUserMessage: (convId: string, text: string) => Message;
  addAssistantMessage: (convId: string, payload: any) => Message;
  updateWsStatus: (s: WsStatus) => void;
  attachCourse: (convId: string, course: CourseContext) => void;
  detachCourse: (convId: string) => void;
  setMessages: (convId: string, msgs: Message[]) => void;
  updateConversation: (convId: string, updates: Partial<Conversation>) => void;
  getActive: () => Conversation | null;
  findConversationByCourse: (courseId: string) => Conversation | null;
  createConversationWithCourse: (course: CourseContext) => string;
  // Toast actions
  addToast: (type: ToastType, message: string, duration?: number) => void;
  removeToast: (id: string) => void;
};

export const useChatStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeId: null,
      wsStatus: 'idle',
      toasts: [],

      createConversation: (title='New chat') => {
        const id = uid('conv');
        const conv: Conversation = { id, title, createdAt: Date.now(), messages: [], courseContext: null, isActive: true };
        set(s => ({
          conversations: [conv, ...s.conversations.map(c => ({...c, isActive:false}))],
          activeId: id
        }));
        return id;
      },

      setActiveConversation: (id) => {
        set(s => ({
          activeId: id,
          conversations: s.conversations.map(c => ({...c, isActive: c.id === id}))
        }));
      },

      removeConversation: (id) => {
        set(s => {
          const next = s.conversations.filter(c => c.id !== id);
          const activeId = s.activeId === id ? (next[0]?.id ?? null) : s.activeId;
          return { conversations: next, activeId };
        });
      },

      addUserMessage: (convId, text) => {
        const m: Message = { id: uid('msg'), role: 'user', text, createdAt: Date.now(), status: 'sent' };
        set(s => ({
          conversations: s.conversations.map(c => c.id === convId ? {...c, messages: [...c.messages, m]} : c)
        }));
        return m;
      },

      addAssistantMessage: (convId, payload) => {
        const say = payload?.say ?? '';
        const m: Message = { id: uid('msg'), role: 'assistant', text: say, payload, createdAt: Date.now(), status: 'sent' };
        set(s => ({
          conversations: s.conversations.map(c => c.id === convId ? {...c, messages: [...c.messages, m]} : c)
        }));
        return m;
      },

      updateWsStatus: (s2) => set({ wsStatus: s2 }),

      attachCourse: (convId, course) => {
        set(s => ({
          conversations: s.conversations.map(c => c.id === convId ? {...c, courseContext: course} : c)
        }));
      },

      detachCourse: (convId) => {
        set(s => ({
          conversations: s.conversations.map(c => c.id === convId ? {...c, courseContext: null} : c)
        }));
      },

      setMessages: (convId, msgs) => {
        set(s => ({
          conversations: s.conversations.map(c => c.id === convId ? {...c, messages: msgs} : c)
        }));
      },

      updateConversation: (convId, updates) => {
        set(s => ({
          conversations: s.conversations.map(c => c.id === convId ? {...c, ...updates} : c)
        }));
      },

      getActive: () => {
        const s = get();
        return s.conversations.find(c => c.id === s.activeId) ?? null;
      },

      findConversationByCourse: (courseId) => {
        const s = get();
        return s.conversations.find(c => c.courseContext?.courseId === courseId) ?? null;
      },

      createConversationWithCourse: (course) => {
        const id = uid('conv');
        const title = `${course.title} - Assistant IA`;
        const conv: Conversation = {
          id,
          title,
          createdAt: Date.now(),
          messages: [],
          courseContext: course,
          isActive: true
        };
        set(s => ({
          conversations: [conv, ...s.conversations.map(c => ({...c, isActive:false}))],
          activeId: id
        }));
        return id;
      },

      // Toast actions
      addToast: (type, message, duration = 5000) => {
        const id = uid('toast');
        const toast: Toast = { id, type, message, duration };
        set(s => ({ toasts: [...s.toasts, toast] }));
        // Auto-remove after duration
        if (duration > 0) {
          setTimeout(() => {
            get().removeToast(id);
          }, duration);
        }
      },

      removeToast: (id) => {
        set(s => ({ toasts: s.toasts.filter(t => t.id !== id) }));
      }
    }),
    {
      name: 'openkola-chat',
      storage: createJSONStorage(() => localStorage),
      // Don't persist toasts
      partialize: (state) => ({
        conversations: state.conversations,
        activeId: state.activeId,
        wsStatus: state.wsStatus
      })
    }
  )
);