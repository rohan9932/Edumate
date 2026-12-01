import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Text } from "@/components/ui/text";
import type { TaskRecord } from "@/lib/tasks";
import { PRIORITY_COLORS } from "@/lib/theme";

export function DailyTasksSection({
  tasks,
  today,
  onToggle,
}: {
  tasks: TaskRecord[];
  today: string;
  onToggle: (id: number) => void;
}) {
  return (
    <View className="gap-2">
      <Text className="font-geist-semibold text-[17px]">Daily Tasks</Text>
      {tasks.length === 0 ? (
        <Text variant="muted">All caught up for today.</Text>
      ) : (
        tasks.map((task) => (
          <View
            key={task.id}
            className="flex-row items-center gap-3 border-b border-border py-2"
          >
            <Checkbox
              checked={task.completedAt !== null}
              onCheckedChange={() => onToggle(task.id)}
              accessibilityLabel={`Toggle ${task.name}`}
            />
            <Pressable
              className="flex-1"
              accessibilityRole="button"
              onPress={() => router.push(`/tasks/${task.id}`)}
            >
              <Text>{task.name}</Text>
              {task.dueDate && task.dueDate < today ? (
                <Text className="text-xs text-destructive">Overdue</Text>
              ) : null}
            </Pressable>
            <Badge
              variant="outline"
              className={PRIORITY_COLORS[task.priority].badgeClass}
            >
              <Text className={PRIORITY_COLORS[task.priority].textClass}>
                {task.priority}
              </Text>
            </Badge>
          </View>
        ))
      )}
    </View>
  );
}
