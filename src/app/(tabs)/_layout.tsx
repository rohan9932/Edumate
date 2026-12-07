import { TopTabs, type MaterialTopTabBarProps } from 'expo-router/js-top-tabs';
import * as React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageSkeleton, type PageSkeletonVariant } from '@/components/common/PageSkeleton';
import { BottomNav } from '@/components/layout/BottomNav';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { useDbStatus } from '@/db/DbProvider';
import { useSwipeLock } from '@/hooks/useSwipeLock';

function tabPlaceholder(variant: PageSkeletonVariant) {
  return function LazyTabPlaceholder() {
    return (
      <ScreenShell edges={[]}>
        <PageSkeleton variant={variant} />
      </ScreenShell>
    );
  };
}

/** Swipeable 5-tab main layout with fixed Edumate TopBar and flicker-free BottomNav. */
export default function TabsLayout() {
  const { isSwipeLocked } = useSwipeLock();
  const { dbRevision } = useDbStatus();
  const swipeStartListenersRef = React.useRef(new Set<() => void>());

  const subscribeSwipeStart = React.useCallback((listener: () => void) => {
    swipeStartListenersRef.current.add(listener);
    return () => {
      swipeStartListenersRef.current.delete(listener);
    };
  }, []);

  const handleSwipeStart = React.useCallback(() => {
    swipeStartListenersRef.current.forEach((listener) => listener());
  }, []);

  const renderTabBar = React.useCallback(
    (props: MaterialTopTabBarProps) => (
      <BottomNav {...props} subscribeSwipeStart={subscribeSwipeStart} />
    ),
    [subscribeSwipeStart]
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <TopBar variant="main" title="Edumate" className="px-6" />
      <TopTabs
        key={dbRevision}
        tabBarPosition="bottom"
        tabBar={renderTabBar}
        screenListeners={{ swipeStart: handleSwipeStart }}
        screenOptions={{
          swipeEnabled: !isSwipeLocked,
          lazy: true,
          lazyPreloadDistance: 1,
        }}>
        <TopTabs.Screen name="index" options={{ title: 'Home', lazyPlaceholder: tabPlaceholder('dashboard') }} />
        <TopTabs.Screen name="tasks" options={{ title: 'Tasks', lazyPlaceholder: tabPlaceholder('tasks') }} />
        <TopTabs.Screen name="pomodoro" options={{ title: 'Pomodoro', lazyPlaceholder: tabPlaceholder('list') }} />
        <TopTabs.Screen name="habits" options={{ title: 'Habits', lazyPlaceholder: tabPlaceholder('habits') }} />
        <TopTabs.Screen name="courses" options={{ title: 'Courses', lazyPlaceholder: tabPlaceholder('courses') }} />
      </TopTabs>
    </SafeAreaView>
  );
}
