import { TopTabs, type MaterialTopTabBarProps } from 'expo-router/js-top-tabs';
import * as React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomNav } from '@/components/layout/BottomNav';
import { TopBar } from '@/components/layout/TopBar';
import { useDbStatus } from '@/db/DbProvider';
import { useSwipeLock } from '@/hooks/useSwipeLock';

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
        <TopTabs.Screen name="index" options={{ title: 'Home' }} />
        <TopTabs.Screen name="tasks" options={{ title: 'Tasks' }} />
        <TopTabs.Screen name="pomodoro" options={{ title: 'Pomodoro' }} />
        <TopTabs.Screen name="habits" options={{ title: 'Habits' }} />
        <TopTabs.Screen name="courses" options={{ title: 'Courses' }} />
      </TopTabs>
    </SafeAreaView>
  );
}
