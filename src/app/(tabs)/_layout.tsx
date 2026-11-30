import { TopTabs, type MaterialTopTabBarProps } from 'expo-router/js-top-tabs';
import * as React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomNav } from '@/components/layout/BottomNav';
import { TopBar } from '@/components/layout/TopBar';
import { useSwipeLock } from '@/hooks/useSwipeLock';

/** Swipeable 5-tab main layout with fixed Edumate TopBar and optimistic/direct BottomNav. */
export default function TabsLayout() {
  const { isSwipeLocked } = useSwipeLock();
  const [tapTarget, setTapTarget] = React.useState<number | null>(null);
  const tapTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTapTarget = React.useCallback(() => {
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    setTapTarget(null);
  }, []);

  const handleTabTapStart = React.useCallback((index: number) => {
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
    }
    setTapTarget(index);
    tapTimerRef.current = setTimeout(() => {
      tapTimerRef.current = null;
      setTapTarget(null);
    }, 400);
  }, []);

  React.useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, []);

  const renderTabBar = React.useCallback(
    (props: MaterialTopTabBarProps) => (
      <BottomNav {...props} tapTarget={tapTarget} onTabTapStart={handleTabTapStart} />
    ),
    [tapTarget, handleTabTapStart]
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <TopBar variant="main" title="Edumate" className="px-4" />
      <TopTabs
        tabBarPosition="bottom"
        tabBar={renderTabBar}
        screenListeners={{
          swipeStart: clearTapTarget,
          swipeEnd: clearTapTarget,
        }}
        screenOptions={{
          swipeEnabled: !isSwipeLocked,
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
