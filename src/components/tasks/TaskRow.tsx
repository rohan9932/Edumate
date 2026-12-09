import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Text } from '@/components/ui/text';
import type { TaskGroupKey, TaskRecord } from '@/lib/tasks';
import { PRIORITY_COLORS } from '@/lib/theme';
import { cn } from '@/lib/utils';

interface TaskRowProps {
  task: TaskRecord;
  group: TaskGroupKey;
  onToggle: (id: number) => void;
  onPress: (id: number) => void;
}

/** Memoized task row with checkbox, strikethrough state, due date, and PD-15 priority badge. */
export const TaskRow = React.memo(function TaskRow({
  task,
  group,
  onToggle,
  onPress,
}: TaskRowProps) {
  const isCompleted = task.completedAt !== null;
  const priorityStyle = PRIORITY_COLORS[task.priority];
  const showDueDate = (group === 'overdue' || group === 'future') && task.dueDate !== null;

  return (
    <View className="flex-row items-start gap-3 border-b border-border py-3">
      <View className="pt-0.5">
        <Checkbox
          checked={isCompleted}
          onCheckedChange={() => onToggle(task.id)}
          accessibilityLabel={`Toggle ${task.name}`}
        />
      </View>
      <Pressable
        onPress={() => onPress(task.id)}
        accessibilityRole="button"
        accessibilityLabel={`Open task ${task.name}`}
        className="flex-1 flex-row items-center justify-between gap-2">
        <View className="flex-1">
          <Text
            className={cn(
              'text-sm',
              isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'
            )}
            numberOfLines={2}>
            {task.name}
          </Text>
          {showDueDate ? (
            <Text
              className={cn(
                'mt-0.5 text-xs',
                group === 'overdue' && !isCompleted ? 'text-destructive' : 'text-muted-foreground'
              )}>
              {task.dueDate}
            </Text>
          ) : null}
        </View>
        <Badge variant="outline" className={priorityStyle.badgeClass}>
          <Text className={cn('font-medium text-xs', priorityStyle.textClass)}>
            {task.priority}
          </Text>
        </Badge>
      </Pressable>
    </View>
  );
});
