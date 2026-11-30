import { TopTabs } from 'expo-router/js-top-tabs';

import { BottomNav } from '@/components/layout/BottomNav';
import { useSwipeLock } from '@/hooks/useSwipeLock';

/** Swipeable 5-tab main navigation layout with custom bottom bar. */
export default function TabsLayout() {
  const { isSwipeLocked } = useSwipeLock();

  return (
    <TopTabs
      tabBarPosition="bottom"
      tabBar={(props) => <BottomNav {...props} />}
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
  );
}
