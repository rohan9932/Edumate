import { View } from "react-native";
import { Checkbox } from "@/components/ui/checkbox";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

export function WeeklyTopicsSection({
  topics,
  onToggle,
}: {
  topics: { id: number; title: string; courseName: string; isDone: boolean }[];
  onToggle: (id: number) => void;
}) {
  return (
    <View className="gap-3">
      <Text className="font-semibold text-[19px]">
        Topics to Finish This Week
      </Text>
      {topics.length === 0 ? (
        <Text variant="muted">No topics due this week.</Text>
      ) : (
        <View>
          {topics.map((topic, idx) => (
            <View
              key={topic.id}
              className={cn(
                "flex-row items-start gap-3 py-2.5",
                idx < topics.length - 1 && "border-b border-border/70",
              )}
            >
              <View className="pt-1">
                <Checkbox
                  checked={topic.isDone}
                  onCheckedChange={() => onToggle(topic.id)}
                  accessibilityLabel={`Toggle ${topic.title}`}
                />
              </View>
              <View className="flex-1">
                <Text>{topic.title}</Text>
                <Text variant="muted" className="text-xs">
                  {topic.courseName}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
