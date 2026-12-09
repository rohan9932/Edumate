import { router } from "expo-router";
import { CheckCircle2, ChevronDown, ChevronUp } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { RoutineEntryWithCourse } from "@/db/repositories/routine";
import { formatClockTime12 } from "@/lib/dates";
import type { RoutineSlot } from "@/lib/routine";
import { cn } from "@/lib/utils";

function ClassRow({
  entry,
  slots,
}: {
  entry: RoutineEntryWithCourse;
  slots: RoutineSlot[];
}) {
  const slot = slots[entry.startSlot];
  const startTime = slot ? formatClockTime12(slot.startTime) : "";
  const isLab = entry.courseType === "lab";
  return (
    <View className="flex-row items-center justify-between gap-3 border-b border-border py-2">
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-center gap-1.5">
          {entry.courseCode ? (
            <Text
              className="font-medium text-xs text-muted-foreground"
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
              className="font-medium text-right text-sm text-muted-foreground"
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
}

export function TodaysClassesSection({
  classes,
  slots,
  hasRoutine,
  allClassesCompleted,
}: {
  classes: RoutineEntryWithCourse[];
  slots: RoutineSlot[];
  hasRoutine: boolean;
  allClassesCompleted: boolean;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const [prevCompleted, setPrevCompleted] = React.useState(allClassesCompleted);

  if (prevCompleted !== allClassesCompleted) {
    setPrevCompleted(allClassesCompleted);
    if (allClassesCompleted) {
      setExpanded(false);
    }
  }

  const showList = !allClassesCompleted || expanded;
  const completedLabel =
    classes.length === 1
      ? "All 1 class completed"
      : `All ${classes.length} classes completed`;

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="font-semibold text-lg">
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
        <>
          {allClassesCompleted ? (
            <Pressable
              onPress={() => setExpanded((prev) => !prev)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`${completedLabel}. Tap to ${expanded ? "collapse" : "expand"} today's classes`}
              className="flex-row items-center justify-between gap-3 border-b border-border py-2.5 active:opacity-70"
            >
              <View className="flex-row items-center gap-2">
                <Icon as={CheckCircle2} size={16} className="text-muted-foreground" />
                <Text className="text-sm text-muted-foreground">
                  {completedLabel}
                </Text>
              </View>
              <Icon
                as={expanded ? ChevronUp : ChevronDown}
                size={16}
                className="text-muted-foreground"
              />
            </Pressable>
          ) : null}

          {showList ? (
            <Animated.View
              entering={allClassesCompleted ? FadeIn.duration(150) : undefined}
              exiting={allClassesCompleted ? FadeOut.duration(120) : undefined}
            >
              {classes.map((entry) => (
                <ClassRow key={entry.id} entry={entry} slots={slots} />
              ))}
            </Animated.View>
          ) : null}
        </>
      )}
    </View>
  );
}
