import { router } from "expo-router";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { RoutineEntryWithCourse } from "@/db/repositories/routine";
import { formatClockTime12 } from "@/lib/dates";
import type { RoutineSlot } from "@/lib/routine";

export function TodaysClassesSection({
  classes,
  slots,
  hasRoutine,
}: {
  classes: RoutineEntryWithCourse[];
  slots: RoutineSlot[];
  hasRoutine: boolean;
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="font-geist-semibold text-[17px]">
          Today&apos;s Classes
        </Text>
        <Button
          variant="outline"
          size="sm"
          onPress={() => router.push("/routine")}
        >
          <Text>{hasRoutine ? "Open routine" : "Add your routine"}</Text>
        </Button>
      </View>
      {hasRoutine && classes.length === 0 ? (
        <Text variant="muted">No classes today</Text>
      ) : (
        classes.map((entry) => {
          const slot = slots[entry.startSlot];
          return (
          <Text key={entry.id} className="py-1">
            {slot ? formatClockTime12(slot.startTime) : ""}{" "}
            {entry.courseCode || entry.courseName}
            {entry.room ? ` · ${entry.room}` : ""}
          </Text>
          );
        })
      )}
    </View>
  );
}
