import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { formatDaysLeftLabel } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function UpcomingExamsSection({
  exams,
  today,
}: {
  exams: { id: number; title: string; date: string; courseName: string }[];
  today: string;
}) {
  return (
    <View className="gap-3">
      <Text className="font-semibold text-[19px]">
        Upcoming Exams (This Week)
      </Text>
      {exams.length === 0 ? (
        <Text variant="muted">No exams this week.</Text>
      ) : (
        <View>
          {exams.map((exam, idx) => (
            <View
              key={exam.id}
              className={cn(
                "py-2.5",
                idx < exams.length - 1 && "border-b border-border/70",
              )}
            >
              <Text>
                {exam.courseName} · {exam.title}
              </Text>
              <Text variant="muted" className="text-xs">
                {formatDaysLeftLabel(exam.date, today)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
