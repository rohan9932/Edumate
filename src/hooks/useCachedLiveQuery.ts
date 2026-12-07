import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import { getCachedQuery, setCachedQuery } from '@/lib/queryCache';

type LiveQueryArg = Parameters<typeof useLiveQuery>[0];
type LiveQueryResult<T> = {
  data: T;
  error: Error | undefined;
  updatedAt: Date | undefined;
  isLoading: boolean;
};

/**
 * Wraps Drizzle's useLiveQuery with an in-memory cache:
 * - On cold miss, `isLoading` is true until SQLite resolves the first result.
 * - On repeat visits, returns cached `data` immediately (`isLoading = false`) while
 *   staying subscribed to live SQLite updates.
 */
export function useCachedLiveQuery<T extends unknown[]>(
  cacheKey: string | null,
  query: LiveQueryArg,
  deps: unknown[] = []
): LiveQueryResult<T> {
  const { data: liveData, error, updatedAt } = useLiveQuery(query, deps);
  const cached = cacheKey ? getCachedQuery<T>(cacheKey) : undefined;

  React.useEffect(() => {
    if (cacheKey && updatedAt !== undefined) {
      setCachedQuery(cacheKey, liveData);
    }
  }, [cacheKey, liveData, updatedAt]);

  const data = (updatedAt !== undefined ? liveData : (cached ?? liveData)) as T;
  const isLoading = Boolean(cacheKey) && updatedAt === undefined && cached === undefined && !error;

  return { data, error, updatedAt, isLoading };
}
