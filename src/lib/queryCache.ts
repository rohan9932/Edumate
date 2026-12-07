const cache = new Map<string, unknown>();

/** Returns a cached query result array if present, or undefined on cold miss. */
export function getCachedQuery<T>(key: string | null): T | undefined {
  if (!key) return undefined;
  return cache.get(key) as T | undefined;
}

/** Stores the latest query result in memory for instant subsequent screen mounts. */
export function setCachedQuery<T>(key: string | null, value: T): void {
  if (!key) return;
  cache.set(key, value);
}

/** Clears all cached query results (e.g., after a database backup restore). */
export function clearQueryCache(): void {
  cache.clear();
}

export function getQueryCacheSize(): number {
  return cache.size;
}
