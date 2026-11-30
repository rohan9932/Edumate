import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { useSwipeLock } from '@/hooks/useSwipeLock';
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
  done: 'text-primary-foreground font-geist-semibold',
  missed: 'text-destructive',
  due_today: 'text-foreground font-geist-semibold',
  not_scheduled: 'text-muted-foreground/70',
  future: 'text-muted-foreground/50',
};

/** Horizontal-scrolling current-month habit heatmap (read-only, tab-swipe safe). */
export function CalendarHeatmap({ heatmap }: { heatmap: MonthHeatmapData }) {
  const { lockSwipe } = useSwipeLock();
  const unlockRef = React.useRef<(() => void) | null>(null);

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
            <View className="h-2.5 w-2.5 rounded-sm border border-destructive/50 bg-destructive/15" />
            <Text variant="muted" className="text-[10px]">
              Missed
            </Text>
          </View>
        </View>
      </View>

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
          {heatmap.cells.map((cell) => (
            <View
              key={cell.date}
              className={cn(
                'h-7 w-7 items-center justify-center rounded-md border',
                CELL_STYLE[cell.status]
              )}>
              <Text className={cn('text-[11px]', CELL_TEXT_STYLE[cell.status])}>
                {cell.dayOfMonth}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
