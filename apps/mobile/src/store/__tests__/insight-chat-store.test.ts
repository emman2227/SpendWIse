import { beforeEach, describe, expect, it } from 'vitest';

import { DEFAULT_STARTER_QUESTIONS, useInsightChatStore } from '../insight-chat-store';

describe('Insight Chat Store', () => {
  beforeEach(() => {
    useInsightChatStore.setState({ threads: {} });
  });

  it('appends user and AI messages and updates suggested follow-ups', () => {
    const store = useInsightChatStore.getState();
    const msgId = store.appendUserMessage('ins-1', 'Why did dining jump?');
    expect(msgId).toBeTruthy();

    store.appendAiResponse('ins-1', 'You had 4 weekend orders.', ['Compare with last month']);

    const thread = useInsightChatStore.getState().threads['ins-1'];
    expect(thread?.messages).toHaveLength(2);
    expect(thread?.messages[0]?.role).toBe('user');
    expect(thread?.messages[1]?.role).toBe('ai');
    expect(thread?.suggestedFollowUps).toEqual(['Compare with last month']);
  });

  it('marks and clears message failure state for retries', () => {
    const store = useInsightChatStore.getState();
    const msgId = store.appendUserMessage('ins-2', 'How can I save?');
    store.markUserMessageFailed('ins-2', msgId);

    expect(useInsightChatStore.getState().threads['ins-2']?.messages[0]?.failed).toBe(true);
    expect(useInsightChatStore.getState().threads['ins-2']?.suggestedFollowUps).toEqual(
      DEFAULT_STARTER_QUESTIONS,
    );

    useInsightChatStore.getState().clearMessageFailed('ins-2', msgId);
    expect(useInsightChatStore.getState().threads['ins-2']?.messages[0]?.failed).toBe(false);
  });

  it('clears individual threads and prunes stale threads after regeneration', () => {
    const store = useInsightChatStore.getState();
    store.appendUserMessage('ins-keep', 'Keep me');
    store.appendUserMessage('ins-stale', 'Drop me');
    store.appendUserMessage('ins-clear', 'Clear me');

    store.clearThread('ins-clear');
    expect(useInsightChatStore.getState().threads['ins-clear']).toBeUndefined();

    store.pruneThreads(['ins-keep']);
    const remainingIds = Object.keys(useInsightChatStore.getState().threads);
    expect(remainingIds).toEqual(['ins-keep']);
  });
});
