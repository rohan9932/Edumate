import { View } from "react-native";
import { Checkbox } from "@/components/ui/checkbox";
import { Text } from "@/components/ui/text";

export function WeeklyTopicsSection({
  topics,
  onToggle,
}: {
  topics: { id: number; title: string; courseName: string; isDone: boolean }[];
  onToggle: (id: number) => void;
}) {
  return (
    <View className="gap-2">
      <Text className="font-geist-semibold text-[17px]">
        Topics to Finish This Week
      </Text>
      {topics.length === 0 ? (
        <Text variant="muted">No topics due this week.</Text>
      ) : (
        topics.map((topic) => (
          <View
            key={topic.id}
            className="flex-row items-center gap-3 border-b border-border py-2"
          >
            <Checkbox
              checked={topic.isDone}
              onCheckedChange={() => onToggle(topic.id)}
              accessibilityLabel={`Toggle ${topic.title}`}
            />
            <View className="flex-1">
              <Text>{topic.title}</Text>
              <Text variant="muted" className="text-xs">
                {topic.courseName}
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}
