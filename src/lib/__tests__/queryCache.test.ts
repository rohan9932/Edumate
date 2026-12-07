import {
  clearQueryCache,
  getCachedQuery,
  getQueryCacheSize,
  setCachedQuery,
} from '@/lib/queryCache';

describe('queryCache', () => {
  beforeEach(() => {
    clearQueryCache();
  });

  it('stores and retrieves typed query results by key', () => {
    expect(getCachedQuery<number[]>('tasks:all')).toBeUndefined();
    setCachedQuery('tasks:all', [1, 2, 3]);
    expect(getCachedQuery<number[]>('tasks:all')).toEqual([1, 2, 3]);
    expect(getQueryCacheSize()).toBe(1);
  });

  it('ignores null keys and clears all entries on clearQueryCache', () => {
    setCachedQuery(null, ['ignored']);
    expect(getCachedQuery(null)).toBeUndefined();
    expect(getQueryCacheSize()).toBe(0);

    setCachedQuery('a', [1]);
    setCachedQuery('b', [2]);
    expect(getQueryCacheSize()).toBe(2);
    clearQueryCache();
    expect(getQueryCacheSize()).toBe(0);
    expect(getCachedQuery('a')).toBeUndefined();
  });
});
