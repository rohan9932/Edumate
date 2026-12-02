import * as React from 'react';
import { Pencil, Trash2 } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { CourseRecord } from '@/db/repositories/courses';
import { cn } from '@/lib/utils';

interface CourseCardProps {
  course: CourseRecord;
  onPress: (id: number) => void;
  onEdit: (course: CourseRecord) => void;
  onDelete: (course: CourseRecord) => void;
}

function formatCredit(credit: number): string {
  return `${Number.isInteger(credit) ? credit.toFixed(1) : String(credit)} cr`;
}

/** Course card with non-colour Theory/Lab distinction (badge + left bar style). */
export const CourseCard = React.memo(function CourseCard({
  course,
  onPress,
  onEdit,
  onDelete,
}: CourseCardProps) {
  const isLab = course.type === 'lab';
  const titleText = course.code ? `${course.code} • ${course.name}` : course.name;
  const metaParts = [course.teacherName.trim(), formatCredit(course.credit)].filter(Boolean);

  return (
    <Pressable
      onPress={() => onPress(course.id)}
      accessibilityRole="button"
      accessibilityLabel={titleText}
      className={cn(
        'mb-2.5 rounded-xl border border-border bg-card px-3.5 py-3 active:bg-accent/50',
        isLab ? 'border-l-2 border-l-muted-foreground' : 'border-l-4 border-l-foreground'
      )}>
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 gap-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="font-geist-semibold flex-shrink text-sm text-foreground" numberOfLines={2}>
              {titleText}
            </Text>
            <Badge
              variant={isLab ? 'outline' : 'secondary'}
              className={cn(isLab && 'border-dashed border-foreground/50')}>
              <Text className="text-[11px]">{isLab ? 'Lab' : 'Theory'}</Text>
            </Badge>
          </View>
          <Text variant="muted" className="text-xs" numberOfLines={1}>
            {metaParts.join(' • ')}
          </Text>
        </View>

        <View className="flex-row items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            accessibilityLabel={`Edit ${course.name}`}
            onPress={() => onEdit(course)}>
            <Icon as={Pencil} size={15} className="text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            accessibilityLabel={`Delete ${course.name}`}
            onPress={() => onDelete(course)}>
            <Icon as={Trash2} size={15} className="text-destructive" />
          </Button>
        </View>
      </View>
    </Pressable>
  );
});
