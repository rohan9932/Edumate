import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import type { CourseRecord, CourseType, CreateCourseInput } from '@/db/repositories/courses';
import { cn } from '@/lib/utils';

/** Shared course selector or inline course-creation prompt for QuickTopicForm & QuickExamForm. */
export function QuickCoursePicker({
  hasActiveSemester,
  courses,
  selectedCourseId,
  onSelectCourse,
  onCreateCourse,
}: {
  hasActiveSemester: boolean;
  courses: CourseRecord[];
  selectedCourseId: number | null;
  onSelectCourse: (id: number) => void;
  onCreateCourse: (
    input: Omit<CreateCourseInput, 'semesterId'>,
    semesterNameIfMissing?: string
  ) => CourseRecord | null;
}) {
  const [semesterName, setSemesterName] = React.useState('');
  const [courseName, setCourseName] = React.useState('');
  const [courseCode, setCourseCode] = React.useState('');
  const [courseType, setCourseType] = React.useState<CourseType>('theory');
  const [error, setError] = React.useState<string | null>(null);

  if (courses.length === 0) {
    const handleCreate = () => {
      if (!hasActiveSemester && !semesterName.trim()) {
        setError('Enter a semester name first.');
        return;
      }
      if (!courseName.trim()) {
        setError('Enter a course name first.');
        return;
      }
      const created = onCreateCourse(
        {
          name: courseName.trim(),
          code: courseCode.trim() || null,
          type: courseType,
          credit: courseType === 'lab' ? 1.5 : 3.0,
        },
        semesterName.trim()
      );
      if (created) {
        onSelectCourse(created.id);
        setError(null);
      }
    };

    return (
      <Card>
        <CardContent className="gap-3 py-4">
          <Text className="font-geist-semibold text-sm text-foreground">
            Create a course first
          </Text>
          <Text variant="muted" className="text-xs">
            No current-semester courses exist yet. Add one below to continue.
          </Text>

          {!hasActiveSemester ? (
            <Input
              value={semesterName}
              onChangeText={(t) => {
                setSemesterName(t);
                if (error) setError(null);
              }}
              placeholder="Semester name (e.g., Fall 2026)"
            />
          ) : null}

          <Input
            value={courseName}
            onChangeText={(t) => {
              setCourseName(t);
              if (error) setError(null);
            }}
            placeholder="Course name (e.g., Data Structures)"
          />
          <Input
            value={courseCode}
            onChangeText={setCourseCode}
            placeholder="Short code (optional, e.g., CSE 2207)"
          />

          <View className="flex-row gap-2">
            {(['theory', 'lab'] as const).map((opt) => (
              <Pressable
                key={opt}
                onPress={() => setCourseType(opt)}
                className={cn(
                  'h-9 flex-1 items-center justify-center rounded-md border',
                  courseType === opt
                    ? 'border-foreground bg-primary'
                    : 'border-border bg-background'
                )}>
                <Text
                  className={cn(
                    'font-geist-medium text-xs capitalize',
                    courseType === opt ? 'text-primary-foreground' : 'text-muted-foreground'
                  )}>
                  {opt}
                </Text>
              </Pressable>
            ))}
          </View>

          {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

          <Button size="sm" onPress={handleCreate}>
            <Text>Create course</Text>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <View className="gap-1.5">
      <Text variant="small">Course *</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          {courses.map((course) => {
            const selected = course.id === selectedCourseId;
            return (
              <Pressable
                key={course.id}
                onPress={() => onSelectCourse(course.id)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'h-9 items-center justify-center rounded-md border px-3.5',
                  selected ? 'border-foreground bg-primary' : 'border-border bg-card'
                )}>
                <Text
                  className={cn(
                    'font-geist-medium text-xs',
                    selected ? 'text-primary-foreground' : 'text-foreground'
                  )}>
                  {course.code ? `${course.code} • ${course.name}` : course.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
