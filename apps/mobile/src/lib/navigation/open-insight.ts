import type { Href } from 'expo-router';

export interface InsightRouteTarget {
  id: string;
  title: string;
  message: string;
  severity?: string;
}

/**
 * Navigates to the Insight Deep-Dive AI chat screen with initial context params.
 */
export const openInsightChat = (
  router: { push: (href: Href) => void },
  insight: InsightRouteTarget,
) => {
  const href = {
    pathname: '/insight/[id]',
    params: {
      id: insight.id,
      title: insight.title,
      message: insight.message,
      severity: insight.severity ?? 'info',
    },
  } as unknown as Href;

  router.push(href);
};
