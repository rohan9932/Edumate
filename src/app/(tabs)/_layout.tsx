import { TopTabs, type MaterialTopTabBarProps } from 'expo-router/js-top-tabs';
import * as React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomNav } from '@/components/layout/BottomNav';
import { TopBar } from '@/components/layout/TopBar';
import { useSwipeLock } from '@/hooks/useSwipeLock';

const TAB_TITLES = ['Home', 'Tasks', 'Pomodoro', 'Habits', 'Courses'] as const;

function FixedMainTopBar({
  subscribe,
}: {
  subscribe: (listener: (index: number) => void) => () => void;
}) {
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    return subscribe(setActiveIndex);
  }, [subscribe]);

  const title = TAB_TITLES[activeIndex] ?? 'Home';
  return <TopBar variant="main" title={title} className="px-4" />;
}

/** Swipeable 5-tab main layout with a fixed TopBar and real-time BottomNav. */
export default function TabsLayout() {
  const { isSwipeLocked } = useSwipeLock();
  const listenersRef = React.useRef(new Set<(index: number) => void>());

  const notifyVisualIndex = React.useCallback((index: number) => {
    listenersRef.current.forEach((listener) => listener(index));
  }, []);

  const subscribe = React.useCallback((listener: (index: number) => void) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const renderTabBar = React.useCallback(
    (props: MaterialTopTabBarProps) => (
      <BottomNav {...props} onVisualIndexChange={notifyVisualIndex} />
    ),
    [notifyVisualIndex]
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <FixedMainTopBar subscribe={subscribe} />
      <TopTabs
        tabBarPosition="bottom"
        tabBar={renderTabBar}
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
