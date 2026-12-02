import { router } from "expo-router";
import { View } from "react-native";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { RoutineEntryWithCourse } from "@/db/repositories/routine";
import { formatClockTime12 } from "@/lib/dates";
import type { RoutineSlot } from "@/lib/routine";
import { cn } from "@/lib/utils";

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
          const startTime = slot ? formatClockTime12(slot.startTime) : "";
          const isLab = entry.courseType === "lab";
          return (
            <View
              key={entry.id}
              className="flex-row items-center justify-between gap-3 border-b border-border py-2"
            >
              <View className="min-w-0 flex-1 gap-0.5">
                <View className="flex-row items-center gap-1.5">
                  {entry.courseCode ? (
                    <Text
                      className="font-geist-medium text-xs text-muted-foreground"
                      numberOfLines={1}
                    >
                      {entry.courseCode}
                    </Text>
                  ) : null}
                  <Badge
                    variant={isLab ? "outline" : "secondary"}
                    className={cn(
                      "px-1.5 py-0",
                      isLab && "border-dashed border-foreground/50",
                    )}
                  >
                    <Text className="text-[10px]">
                      {isLab ? "Lab" : "Theory"}
                    </Text>
                  </Badge>
                </View>
                <Text className="text-sm text-foreground" numberOfLines={1}>
                  {entry.courseName}
                </Text>
              </View>
              {startTime || entry.room.trim() ? (
                <View className="shrink-0 items-end gap-0.5 pr-3">
                  {startTime ? (
                    <Text
                      className="font-geist-medium text-right text-sm text-muted-foreground"
                      numberOfLines={1}
                    >
                      {startTime}
                    </Text>
                  ) : null}
                  {entry.room.trim() ? (
                    <Text
                      className="text-right text-xs text-muted-foreground"
                      numberOfLines={1}
                    >
                      {entry.room.trim()}
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })
      )}
    </View>
  );
}
