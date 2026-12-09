import { create } from 'zustand';

export interface InsightChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  failed?: boolean;
}

export interface InsightChatThread {
  messages: InsightChatMessage[];
  suggestedFollowUps: string[];
}

export const DEFAULT_STARTER_QUESTIONS: string[] = [
  'What specific transactions caused this?',
  'How can I fix this in my budget?',
  'Show me the historical trend for this category',
];

const createEmptyThread = (): InsightChatThread => ({
  messages: [],
  suggestedFollowUps: [...DEFAULT_STARTER_QUESTIONS],
});

const makeMessageId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

interface InsightChatState {
  threads: Record<string, InsightChatThread>;
  appendUserMessage: (insightId: string, content: string) => string;
  appendAiResponse: (insightId: string, answer: string, suggestedFollowUps?: string[]) => void;
  markUserMessageFailed: (insightId: string, messageId: string) => void;
  clearMessageFailed: (insightId: string, messageId: string) => void;
  clearThread: (insightId: string) => void;
  pruneThreads: (activeInsightIds: string[]) => void;
}

export const useInsightChatStore = create<InsightChatState>((set) => ({
  threads: {},

  appendUserMessage: (insightId, content) => {
    const id = makeMessageId();
    set((state) => {
      const existing = state.threads[insightId] ?? createEmptyThread();
      return {
        threads: {
          ...state.threads,
          [insightId]: {
            ...existing,
            messages: [...existing.messages, { id, role: 'user', content, failed: false }],
          },
        },
      };
    });
    return id;
  },

  appendAiResponse: (insightId, answer, suggestedFollowUps) =>
    set((state) => {
      const existing = state.threads[insightId] ?? createEmptyThread();
      return {
        threads: {
          ...state.threads,
          [insightId]: {
            messages: [...existing.messages, { id: makeMessageId(), role: 'ai', content: answer }],
            suggestedFollowUps:
              suggestedFollowUps && suggestedFollowUps.length > 0
                ? suggestedFollowUps
                : existing.suggestedFollowUps,
          },
        },
      };
    }),

  markUserMessageFailed: (insightId, messageId) =>
    set((state) => {
      const existing = state.threads[insightId];
      if (!existing) return state;
      return {
        threads: {
          ...state.threads,
          [insightId]: {
            ...existing,
            messages: existing.messages.map((msg) =>
              msg.id === messageId ? { ...msg, failed: true } : msg,
            ),
          },
        },
      };
    }),

  clearMessageFailed: (insightId, messageId) =>
    set((state) => {
      const existing = state.threads[insightId];
      if (!existing) return state;
      return {
        threads: {
          ...state.threads,
          [insightId]: {
            ...existing,
            messages: existing.messages.map((msg) =>
              msg.id === messageId ? { ...msg, failed: false } : msg,
            ),
          },
        },
      };
    }),

  clearThread: (insightId) =>
    set((state) => {
      const nextThreads = { ...state.threads };
      delete nextThreads[insightId];
      return { threads: nextThreads };
    }),

  pruneThreads: (activeInsightIds) =>
    set((state) => {
      const activeSet = new Set(activeInsightIds);
      const nextThreads: Record<string, InsightChatThread> = {};
      for (const [id, thread] of Object.entries(state.threads)) {
        if (activeSet.has(id)) {
          nextThreads[id] = thread;
        }
      }
      return { threads: nextThreads };
    }),
}));
