import * as React from "react";
import { ScrollView, View } from "react-native";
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
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      {dashboard.error ? (
        <View className="flex-row items-center justify-between">
          <Text>Could not load dashboard.</Text>
          <Button variant="outline" onPress={onRetry}>
            <Text>Retry</Text>
          </Button>
        </View>
      ) : null}
      <RingsSection tasks={dashboard.taskStats} habits={dashboard.habitStats} />
      <View className="gap-8 pt-2">
        <DailyTasksSection
          tasks={dashboard.tasks}
          today={dashboard.today}
          onToggle={dashboard.toggleTask}
        />
        <UpcomingExamsSection exams={dashboard.exams} today={dashboard.today} />
        <TodaysClassesSection
          classes={dashboard.classes}
          slots={dashboard.slots}
          hasRoutine={dashboard.hasRoutine}
        />
        <WeeklyTopicsSection
          topics={dashboard.topics}
          onToggle={dashboard.toggleTopic}
        />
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
