import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { useSwipeLock } from '@/hooks/useSwipeLock';
import { getTodayDateString } from '@/lib/dates';
import type { HabitDayStatus, MonthHeatmapData } from '@/lib/habits';
import { cn } from '@/lib/utils';

const CELL_STYLE: Record<HabitDayStatus, string> = {
  done: 'border-chart-2 bg-chart-2',
  missed: 'border-destructive/50 bg-destructive/15',
  due_today: 'border-foreground bg-background',
  not_scheduled: 'border-border/50 bg-muted/40',
  future: 'border-border/40 bg-muted/20',
};

const CELL_TEXT_STYLE: Record<HabitDayStatus, string> = {
  done: 'text-primary-foreground font-semibold',
  missed: 'text-destructive',
  due_today: 'text-foreground font-semibold',
  not_scheduled: 'text-muted-foreground/70',
  future: 'text-muted-foreground/50',
};

const BAR_STYLE: Record<HabitDayStatus, string> = {
  done: 'h-6 bg-chart-2',
  missed: 'h-3 bg-destructive/75',
  due_today: 'h-6 border border-foreground bg-background',
  not_scheduled: 'h-1 bg-muted',
  future: 'h-1 bg-muted/50',
};

/** Current-month habit heatmap: compact graph-style bar view or scrollable numbered dates. */
export function CalendarHeatmap({
  heatmap,
  variant = 'dates',
  canToggleToday = false,
  onToggleToday,
}: {
  heatmap: MonthHeatmapData;
  variant?: 'bars' | 'dates';
  canToggleToday?: boolean;
  onToggleToday?: () => void;
}) {
  const { lockSwipe } = useSwipeLock();
  const unlockRef = React.useRef<(() => void) | null>(null);
  const [barWidth, setBarWidth] = React.useState(0);
  const todayDate = getTodayDateString();

  const dayCount = Math.max(1, heatmap.cells.length);
  const colWidth = barWidth > 0 ? barWidth / dayCount : 10;
  const barGap = colWidth >= 13 ? 3 : colWidth >= 11 ? 2 : 1;
  const dateFontSize =
    barWidth > 0 ? Math.min(9, Math.max(6.5, Math.floor((colWidth - barGap) * 0.72 * 2) / 2)) : 6.5;
  const dateLineHeight = Math.ceil(dateFontSize + 2);

  const acquireLock = React.useCallback(() => {
    if (!unlockRef.current) {
      unlockRef.current = lockSwipe();
    }
  }, [lockSwipe]);

  const releaseLock = React.useCallback(() => {
    if (unlockRef.current) {
      unlockRef.current();
      unlockRef.current = null;
    }
  }, []);

  React.useEffect(() => releaseLock, [releaseLock]);

  return (
    <View className="gap-1.5">
      <View className="flex-row items-center justify-between">
        <Text variant="muted" className="text-[11px]">
          {heatmap.monthLabel}
        </Text>
        <View className="flex-row items-center gap-2">
          <View className="flex-row items-center gap-1">
            <View className="h-2.5 w-2.5 rounded-sm bg-chart-2" />
            <Text variant="muted" className="text-[10px]">
              Done
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View
              className={cn(
                'h-2.5 w-2.5 rounded-sm',
                variant === 'bars' ? 'bg-destructive/75' : 'border border-destructive/50 bg-destructive/15'
              )}
            />
            <Text variant="muted" className="text-[10px]">
              Missed
            </Text>
          </View>
        </View>
      </View>

      {variant === 'bars' ? (
        <View
          onLayout={(e) => {
            const nextW = Math.round(e.nativeEvent.layout.width);
            if (nextW > 0 && nextW !== barWidth) setBarWidth(nextW);
          }}
          style={{ gap: barGap }}
          className="w-full flex-row items-end pt-1">
          {heatmap.cells.map((cell) => {
            const isInteractiveToday = Boolean(
              onToggleToday && canToggleToday && cell.date === todayDate
            );
            return (
              <Pressable
                key={cell.date}
                disabled={!isInteractiveToday}
                onPress={isInteractiveToday ? onToggleToday : undefined}
                hitSlop={isInteractiveToday ? { top: 8, bottom: 8, left: 6, right: 6 } : undefined}
                accessibilityRole={isInteractiveToday ? 'button' : undefined}
                accessibilityLabel={isInteractiveToday ? `Toggle today (${cell.date})` : undefined}
                className="flex-1 items-center gap-0.5">
                <View className="h-6 w-full justify-end">
                  <View className={cn('w-full rounded-[2px]', BAR_STYLE[cell.status])} />
                </View>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontSize: dateFontSize,
                    lineHeight: dateLineHeight,
                    includeFontPadding: false,
                    letterSpacing: -0.4,
                  }}
                  className="text-center text-muted-foreground">
                  {cell.dayOfMonth}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          onTouchStart={acquireLock}
          onScrollBeginDrag={acquireLock}
          onTouchEnd={releaseLock}
          onScrollEndDrag={releaseLock}
          onMomentumScrollEnd={releaseLock}>
          <View className="flex-row gap-1.5 py-0.5">
            {heatmap.cells.map((cell) => {
              const isInteractiveToday = Boolean(
                onToggleToday && canToggleToday && cell.date === todayDate
              );
              return (
                <Pressable
                  key={cell.date}
                  disabled={!isInteractiveToday}
                  onPress={isInteractiveToday ? onToggleToday : undefined}
                  accessibilityRole={isInteractiveToday ? 'button' : undefined}
                  accessibilityLabel={
                    isInteractiveToday ? `Mark ${cell.date} done or undone` : undefined
                  }
                  className={cn(
                    'h-7 w-7 items-center justify-center rounded-md border',
                    CELL_STYLE[cell.status],
                    isInteractiveToday && 'active:opacity-75'
                  )}>
                  <Text className={cn('text-[11px]', CELL_TEXT_STYLE[cell.status])}>
                    {cell.dayOfMonth}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
