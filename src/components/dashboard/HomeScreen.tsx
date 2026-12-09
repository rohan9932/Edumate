import * as React from "react";
import { ScrollView, View } from "react-native";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { DailyTasksSection } from "@/components/dashboard/DailyTasksSection";
import { RingsSection } from "@/components/dashboard/RingsSection";
import { TodaysClassesSection } from "@/components/dashboard/TodaysClassesSection";
import { UpcomingExamsSection } from "@/components/dashboard/UpcomingExamsSection";
import { WeeklyTopicsSection } from "@/components/dashboard/WeeklyTopicsSection";
import { ScreenShell } from "@/components/layout/ScreenShell";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useDashboard } from "@/hooks/dashboard/useDashboard";

function DashboardContent({ onRetry }: { onRetry: () => void }) {
  const dashboard = useDashboard();
  if (dashboard.isLoading) {
    return <PageSkeleton variant="dashboard" />;
  }
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 32 }}>
      {dashboard.error ? (
        <View className="flex-row items-center justify-between">
          <Text>Could not load dashboard.</Text>
          <Button variant="outline" onPress={onRetry}>
            <Text>Retry</Text>
          </Button>
        </View>
      ) : null}
      <RingsSection rings={dashboard.rings} />
      <View className="gap-7 pt-2">
        <TodaysClassesSection
          classes={dashboard.classes}
          slots={dashboard.slots}
          nowHHMM={dashboard.nowHHMM}
          hasRoutine={dashboard.hasRoutine}
          allClassesCompleted={dashboard.allClassesCompleted}
        />
        <DailyTasksSection
          tasks={dashboard.tasks}
          today={dashboard.today}
          onToggle={dashboard.toggleTask}
        />
        <WeeklyTopicsSection
          topics={dashboard.topics}
          onToggle={dashboard.toggleTopic}
        />
        <UpcomingExamsSection exams={dashboard.exams} today={dashboard.today} />
      </View>
    </ScrollView>
  );
}

export function HomeScreen() {
  const [attempt, setAttempt] = React.useState(0);
  return (
    <ScreenShell edges={[]}>
      <DashboardContent
        key={attempt}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    </ScreenShell>
  );
}
