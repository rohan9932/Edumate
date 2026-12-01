import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { formatDaysLeftLabel } from "@/lib/dates";

export function UpcomingExamsSection({
  exams,
  today,
}: {
  exams: { id: number; title: string; date: string; courseName: string }[];
  today: string;
}) {
  return (
    <View className="gap-2">
      <Text className="font-geist-semibold text-[17px]">
        Upcoming Exams (This Week)
      </Text>
      {exams.length === 0 ? (
        <Text variant="muted">No exams this week.</Text>
      ) : (
        exams.map((exam) => (
          <View key={exam.id} className="border-b border-border py-2">
            <Text>
              {exam.courseName} · {exam.title}
            </Text>
            <Text variant="muted" className="text-xs">
              {formatDaysLeftLabel(exam.date, today)}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}
