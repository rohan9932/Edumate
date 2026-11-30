import { TopTabs, type MaterialTopTabBarProps } from 'expo-router/js-top-tabs';
import * as React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomNav } from '@/components/layout/BottomNav';
import { TopBar } from '@/components/layout/TopBar';
import { useSwipeLock } from '@/hooks/useSwipeLock';

/** Swipeable 5-tab main layout with a fixed Edumate TopBar and native-synced BottomNav. */
export default function TabsLayout() {
  const { isSwipeLocked } = useSwipeLock();

  const renderTabBar = React.useCallback(
    (props: MaterialTopTabBarProps) => <BottomNav {...props} />,
    []
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <TopBar variant="main" title="Edumate" className="px-4" />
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
