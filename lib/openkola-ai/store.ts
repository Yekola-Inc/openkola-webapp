import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Conversation, Message, CourseContext, WsStatus } from './types';

function uid(prefix='id'){ return `${prefix}_${Math.random().toString(36).slice(2,9)}_${Date.now()}`; }

type State = {
  conversations: Conversation[];
  activeId: string | null;
  wsStatus: WsStatus;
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
};

export const useChatStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeId: null,
      wsStatus: 'idle',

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
      }
    }),
    { name: 'openkola-chat', storage: createJSONStorage(() => localStorage) }
  )
);