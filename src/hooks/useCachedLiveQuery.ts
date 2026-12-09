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

function readSyncFallback<T extends unknown[]>(query: LiveQueryArg): T | undefined {
  if (!query || typeof query !== 'object' || !('all' in query) || typeof query.all !== 'function') {
    return undefined;
  }
  try {
    return (query as { all: () => T }).all();
  } catch {
    return undefined;
  }
}

/**
 * Wraps Drizzle's useLiveQuery with an in-memory cache and synchronous first-read seed:
 * - On cold miss, seeds synchronously from SQLite (`query.all()`) so local screens render
 *   real content on frame 1 (`isLoading = false`) with no skeleton flash.
 * - Stays subscribed to Drizzle live SQLite updates and keeps the cache fresh.
 */
export function useCachedLiveQuery<T extends unknown[]>(
  cacheKey: string | null,
  query: LiveQueryArg,
  deps: unknown[] = []
): LiveQueryResult<T> {
  const { data: liveData, error, updatedAt } = useLiveQuery(query, deps);
  let cached = cacheKey ? getCachedQuery<T>(cacheKey) : undefined;

  if (cacheKey && cached === undefined && updatedAt === undefined && !error) {
    const seeded = readSyncFallback<T>(query);
    if (seeded !== undefined) {
      setCachedQuery(cacheKey, seeded);
      cached = seeded;
    }
  }

  React.useEffect(() => {
    if (cacheKey && updatedAt !== undefined) {
      setCachedQuery(cacheKey, liveData);
    }
  }, [cacheKey, liveData, updatedAt]);

  const data = (updatedAt !== undefined ? liveData : (cached ?? liveData)) as T;
  const isLoading = Boolean(cacheKey) && updatedAt === undefined && cached === undefined && !error;

  return { data, error, updatedAt, isLoading };
}
