import * as React from 'react';

interface SwipeLockContextValue {
  isSwipeLocked: boolean;
  lockSwipe: () => () => void;
}

const SwipeLockContext = React.createContext<SwipeLockContextValue | null>(null);

/** Tracks open modals/bottom sheets so horizontal tab swiping disables while overlays are open. */
export function SwipeLockProvider({ children }: { children: React.ReactNode }) {
  const [lockCount, setLockCount] = React.useState(0);

  const lockSwipe = React.useCallback(() => {
    setLockCount((c) => c + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      setLockCount((c) => Math.max(0, c - 1));
    };
  }, []);

  const value = React.useMemo(
    () => ({ isSwipeLocked: lockCount > 0, lockSwipe }),
    [lockCount, lockSwipe]
  );

  return <SwipeLockContext.Provider value={value}>{children}</SwipeLockContext.Provider>;
}

export function useSwipeLock(): SwipeLockContextValue {
  const ctx = React.useContext(SwipeLockContext);
  if (!ctx) {
    throw new Error('useSwipeLock must be used inside SwipeLockProvider.');
  }
  return ctx;
}
