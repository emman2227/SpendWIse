import { afterEach, describe, expect, it, vi } from 'vitest';

import { dismissAlertRequest, dismissAllAlertsRequest } from '../hooks/use-alerts';
import {
  deepDiveInsightRequest,
  generateAnalyticsRequest,
  getInsightDetailsRequest,
} from '../hooks/use-insights';

describe('Mobile Analytics & Alert API Requests', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('calls deep-dive, generate, and details analytics endpoints with expected payloads', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (String(url).includes('/deep-dive')) {
        return new Response(
          JSON.stringify({
            data: { answer: 'Dining rose 25%.', suggestedFollowUps: ['Break it down'] },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (String(url).includes('/analytics/generate')) {
        return new Response(JSON.stringify({ data: { insights: [], forecast: null } }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ data: { id: 'ins 1', title: 'Dining spike' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
    globalThis.fetch = fetchMock;

    const details = await getInsightDetailsRequest('ins 1');
    expect(details?.id).toBe('ins 1');
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/analytics/insights/ins%201');

    const deepDive = await deepDiveInsightRequest('ins 1', 'Why did this happen?');
    expect(deepDive.answer).toBe('Dining rose 25%.');
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('/analytics/insights/ins%201/deep-dive');
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe('POST');
    expect(fetchMock.mock.calls[1]?.[1]?.body).toBe(
      JSON.stringify({ question: 'Why did this happen?' }),
    );

    await generateAnalyticsRequest();
    expect(String(fetchMock.mock.calls[2]?.[0])).toContain('/analytics/generate');
    expect(fetchMock.mock.calls[2]?.[1]?.method).toBe('POST');
  });

  it('calls alert dismiss endpoints with dismissed status', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: 'al-1', status: 'dismissed' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    globalThis.fetch = fetchMock;

    await dismissAlertRequest('al-1');
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/analytics/alerts/al-1/status');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('PATCH');
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ status: 'dismissed' }));

    await dismissAllAlertsRequest();
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('/analytics/alerts/dismiss-all');
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe('POST');
  });
});
