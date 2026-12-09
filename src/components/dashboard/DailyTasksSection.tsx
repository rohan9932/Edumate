import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Text } from "@/components/ui/text";
import type { TaskRecord } from "@/lib/tasks";
import { PRIORITY_COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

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
    <View className="gap-3">
      <Text className="font-semibold text-[19px]">Daily Tasks</Text>
      {tasks.length === 0 ? (
        <Text variant="muted">All caught up for today.</Text>
      ) : (
        <View>
          {tasks.map((task, idx) => (
            <View
              key={task.id}
              className={cn(
                "flex-row items-start gap-3 py-2.5",
                idx < tasks.length - 1 && "border-b border-border/70",
              )}
            >
              <View className="pt-1">
                <Checkbox
                  checked={task.completedAt !== null}
                  onCheckedChange={() => onToggle(task.id)}
                  accessibilityLabel={`Toggle ${task.name}`}
                />
              </View>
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
                className={cn("self-center", PRIORITY_COLORS[task.priority].badgeClass)}
              >
                <Text className={PRIORITY_COLORS[task.priority].textClass}>
                  {task.priority}
                </Text>
              </Badge>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
