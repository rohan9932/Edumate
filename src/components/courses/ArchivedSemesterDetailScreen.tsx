import { router, useLocalSearchParams } from 'expo-router';
import { Archive, ChevronDown, ChevronUp } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { EmptyState } from '@/components/common/EmptyState';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { RoutineGrid } from '@/components/common/RoutineGrid';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { CourseRecord } from '@/db/repositories/courses';
import {
  useArchivedSemesterDetail,
  type ArchivedCourseItems,
} from '@/hooks/courses/useArchivedSemesters';
import { cn } from '@/lib/utils';

const STATUS_LABEL = {
  not_started: 'Not started',
  working: 'Working',
  finished: 'Finished',
} as const;

function goBackOrList() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/archived-semesters');
}

function ReadOnlyCourseCard({
  course,
  items,
  expanded,
  onToggleExpand,
}: {
  course: CourseRecord;
  items: ArchivedCourseItems;
  expanded: boolean;
  onToggleExpand: () => void;
}) {
  const isLab = course.type === 'lab';
  const titleText = course.code ? `${course.code} • ${course.name}` : course.name;
  const creditLabel = `${Number.isInteger(course.credit) ? course.credit.toFixed(1) : String(course.credit)} cr`;

  return (
    <View
      className={cn(
        'mb-2.5 rounded-xl border border-border bg-card',
        isLab ? 'border-l-2 border-l-muted-foreground' : 'border-l-4 border-l-foreground'
      )}>
      <Pressable
        onPress={onToggleExpand}
        accessibilityRole="button"
        accessibilityLabel={`${titleText}, tap to ${expanded ? 'collapse' : 'expand'}`}
        className="flex-row items-center justify-between gap-2 px-3.5 py-3 active:bg-accent/40">
        <View className="flex-1 gap-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="font-semibold flex-shrink text-sm text-foreground">
              {titleText}
            </Text>
            <Badge
              variant={isLab ? 'outline' : 'secondary'}
              className={cn(isLab && 'border-dashed border-foreground/50')}>
              <Text className="text-[11px]">{isLab ? 'Lab' : 'Theory'}</Text>
            </Badge>
          </View>
          <Text variant="muted" className="text-xs">
            {[course.teacherName.trim(), creditLabel].filter(Boolean).join(' • ')}
          </Text>
        </View>
        <Icon
          as={expanded ? ChevronUp : ChevronDown}
          size={16}
          className="text-muted-foreground"
        />
      </Pressable>

      {expanded ? (
        <View className="gap-2.5 border-t border-border/60 px-3.5 py-3">
          {course.overview.trim() ? (
            <Text className="text-xs text-foreground">{course.overview}</Text>
          ) : null}

          <View className="gap-1">
            <Text className="font-semibold text-xs tracking-wider text-muted-foreground">
              TOPICS ({items.topics.length})
            </Text>
            {items.topics.length === 0 ? (
              <Text variant="muted" className="text-xs">
                None
              </Text>
            ) : (
              items.topics.map((topic) => (
                <Text
                  key={topic.id}
                  className={cn(
                    'text-xs text-foreground',
                    topic.isDone && 'text-muted-foreground line-through'
                  )}>
                  • {topic.title}
                  {topic.dueDate ? ` (Due ${topic.dueDate})` : ''}
                </Text>
              ))
            )}
          </View>

          <View className="gap-1">
            <Text className="font-semibold text-xs tracking-wider text-muted-foreground">
              ASSIGNMENTS ({items.assignments.length})
            </Text>
            {items.assignments.length === 0 ? (
              <Text variant="muted" className="text-xs">
                None
              </Text>
            ) : (
              items.assignments.map((assignment) => (
                <Text key={assignment.id} className="text-xs text-foreground">
                  • {assignment.title} [{STATUS_LABEL[assignment.status]}]
                  {assignment.dueDate ? ` • Due ${assignment.dueDate}` : ''}
                </Text>
              ))
            )}
          </View>

          <View className="gap-1">
            <Text className="font-semibold text-xs tracking-wider text-muted-foreground">
              EXAMS ({items.exams.length})
            </Text>
            {items.exams.length === 0 ? (
              <Text variant="muted" className="text-xs">
                None
              </Text>
            ) : (
              items.exams.map((exam) => (
                <Text key={exam.id} className="text-xs text-foreground">
                  • {exam.title} • {exam.date}
                </Text>
              ))
            )}
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** Read-only detail screen for an archived semester (Theory/Lab courses + readOnly RoutineGrid). */
export function ArchivedSemesterDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const parsedId = Number(id);
  const semesterId = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : -1;

  const {
    semester,
    isLoading,
    theoryCourses,
    labCourses,
    itemsByCourseId,
    routineSettings,
    activeDays,
    slots,
    routineEntries,
  } = useArchivedSemesterDetail(semesterId);

  const [expandedCourseId, setExpandedCourseId] = React.useState<number | null>(null);

  if (isLoading && !semester) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Archived Semester" onBack={goBackOrList} />
        <PageSkeleton variant="course" />
      </ScreenShell>
    );
  }

  if (!semester) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Archived Semester" onBack={goBackOrList} />
        <View className="flex-1 justify-center">
          <EmptyState
            icon={Archive}
            title="Semester not found"
            subtitle="This archived semester could not be loaded."
            actionLabel="Back"
            onAction={goBackOrList}
          />
        </View>
      </ScreenShell>
    );
  }

  const toggleExpand = (courseId: number) => {
    setExpandedCourseId((prev) => (prev === courseId ? null : courseId));
  };

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar
        variant="secondary"
        title={semester.name}
        onBack={goBackOrList}
        rightSlot={
          <Badge variant="outline">
            <Text className="text-[11px]">Read-only</Text>
          </Badge>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}>
        {theoryCourses.length === 0 && labCourses.length === 0 ? (
          <Text variant="muted" className="py-4 text-xs">
            No courses were recorded in this semester.
          </Text>
        ) : null}

        {theoryCourses.length > 0 ? (
          <View className="mt-2">
            <Text className="font-semibold mb-2 text-sm tracking-wider text-muted-foreground">
              THEORY
            </Text>
            {theoryCourses.map((course) => (
              <ReadOnlyCourseCard
                key={course.id}
                course={course}
                items={itemsByCourseId.get(course.id) ?? { topics: [], assignments: [], exams: [] }}
                expanded={expandedCourseId === course.id}
                onToggleExpand={() => toggleExpand(course.id)}
              />
            ))}
          </View>
        ) : null}

        {labCourses.length > 0 ? (
          <View className="mt-2">
            <Text className="font-semibold mb-2 text-sm tracking-wider text-muted-foreground">
              LAB
            </Text>
            {labCourses.map((course) => (
              <ReadOnlyCourseCard
                key={course.id}
                course={course}
                items={itemsByCourseId.get(course.id) ?? { topics: [], assignments: [], exams: [] }}
                expanded={expandedCourseId === course.id}
                onToggleExpand={() => toggleExpand(course.id)}
              />
            ))}
          </View>
        ) : null}

        <View className="mt-4">
          <Text className="font-semibold mb-2 text-sm tracking-wider text-muted-foreground">
            ROUTINE
          </Text>
          {routineSettings ? (
            <RoutineGrid
              slots={slots}
              activeDays={activeDays}
              entries={routineEntries}
              readOnly
            />
          ) : (
            <Text variant="muted" className="text-xs">
              No routine saved for this semester.
            </Text>
          )}
        </View>
      </ScrollView>
    </ScreenShell>
  );
}
