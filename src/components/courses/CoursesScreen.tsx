import { router } from 'expo-router';
import { Archive, BookOpen, ChevronRight, Plus } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { QuickAddMenu } from '@/components/common/QuickAddMenu';
import { CourseCard } from '@/components/courses/CourseCard';
import {
  CourseFormModal,
  SemesterPromptModal,
  type CourseFormValues,
} from '@/components/courses/CourseFormModal';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { CourseRecord } from '@/db/repositories/courses';
import { useCourses } from '@/hooks/courses/useCourses';

/** Main Courses tab screen with Theory/Lab sections, course forms, and compact archive footer. */
export function CoursesScreen() {
  const {
    activeSemester,
    courses,
    theoryCourses,
    labCourses,
    startSemester,
    addCourse,
    editCourse,
    removeCourse,
    archiveCurrentSemester,
  } = useCourses();

  const [semesterPromptOpen, setSemesterPromptOpen] = React.useState(false);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingCourse, setEditingCourse] = React.useState<CourseRecord | null>(null);
  const [courseToDelete, setCourseToDelete] = React.useState<CourseRecord | null>(null);
  const [archiveOpen, setArchiveOpen] = React.useState(false);

  const handleAddPress = React.useCallback(() => {
    setEditingCourse(null);
    if (!activeSemester) {
      setSemesterPromptOpen(true);
      return;
    }
    setFormOpen(true);
  }, [activeSemester]);

  const handleSemesterSubmit = React.useCallback(
    (name: string) => {
      startSemester(name);
      setSemesterPromptOpen(false);
      setFormOpen(true);
    },
    [startSemester]
  );

  const handleCourseSubmit = React.useCallback(
    (values: CourseFormValues) => {
      if (editingCourse) {
        editCourse(editingCourse.id, values);
      } else {
        addCourse(values);
      }
      setEditingCourse(null);
    },
    [editingCourse, editCourse, addCourse]
  );

  const handleOpenCourse = React.useCallback((id: number) => {
    router.push(`/courses/${id}`);
  }, []);

  const handleEditCourse = React.useCallback((course: CourseRecord) => {
    setEditingCourse(course);
    setFormOpen(true);
  }, []);

  const handleDeleteConfirm = React.useCallback(() => {
    if (!courseToDelete) return;
    removeCourse(courseToDelete.id);
    setCourseToDelete(null);
  }, [courseToDelete, removeCourse]);

  const handleArchiveConfirm = React.useCallback(() => {
    setArchiveOpen(false);
    archiveCurrentSemester();
  }, [archiveCurrentSemester]);

  const renderArchivedLink = () => (
    <Button
      variant="ghost"
      size="sm"
      className="h-8 shrink-0 px-2"
      onPress={() => router.push('/archived-semesters')}>
      <Text numberOfLines={1} className="shrink-0 text-xs text-muted-foreground">
        Archived semesters
      </Text>
      <Icon as={ChevronRight} size={13} className="text-muted-foreground" />
    </Button>
  );

  return (
    <ScreenShell edges={[]} className="relative">
      {activeSemester ? (
        <View className="flex-row items-center justify-between pt-3 pb-1">
          <View>
            <Text className="font-semibold text-[17px] text-foreground">
              {activeSemester.name}
            </Text>
            <Text variant="muted" className="text-xs">
              {courses.length} {courses.length === 1 ? 'course' : 'courses'}
            </Text>
          </View>
          <Button variant="outline" size="sm" className="h-8 shrink-0 px-3" onPress={handleAddPress}>
            <Icon as={Plus} size={14} className="text-foreground" />
            <Text numberOfLines={1} className="shrink-0 text-xs">Add Course</Text>
          </Button>
        </View>
      ) : null}

      {courses.length === 0 ? (
        <View className="flex-1 justify-between pb-16">
          <View className="flex-1 justify-center">
            <EmptyState
              icon={BookOpen}
              title={activeSemester ? `No courses in ${activeSemester.name}` : 'No active semester'}
              subtitle="Add your Theory and Lab courses to organize topics, assignments, and exams."
              actionLabel="Add course"
              onAction={handleAddPress}
            />
          </View>
          <View className="flex-row items-center justify-between border-t border-border/60 pt-2.5">
            {activeSemester ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 shrink-0 px-2"
                onPress={() => setArchiveOpen(true)}>
                <Icon as={Archive} size={13} className="text-muted-foreground" />
                <Text numberOfLines={1} className="shrink-0 text-xs text-muted-foreground">
                  Archive semester
                </Text>
              </Button>
            ) : (
              <View />
            )}
            {renderArchivedLink()}
          </View>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 88 }}>
          {theoryCourses.length > 0 ? (
            <View className="mt-3">
              <Text className="font-semibold mb-2 text-sm tracking-wider text-muted-foreground">
                THEORY
              </Text>
              {theoryCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onPress={handleOpenCourse}
                  onEdit={handleEditCourse}
                  onDelete={setCourseToDelete}
                />
              ))}
            </View>
          ) : null}

          {labCourses.length > 0 ? (
            <View className="mt-3">
              <Text className="font-semibold mb-2 text-sm tracking-wider text-muted-foreground">
                LAB
              </Text>
              {labCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onPress={handleOpenCourse}
                  onEdit={handleEditCourse}
                  onDelete={setCourseToDelete}
                />
              ))}
            </View>
          ) : null}

          <View className="mt-4 flex-row items-center justify-between border-t border-border/60 pt-2.5">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 shrink-0 px-2"
              onPress={() => setArchiveOpen(true)}>
              <Icon as={Archive} size={13} className="text-muted-foreground" />
              <Text numberOfLines={1} className="shrink-0 text-xs text-muted-foreground">
                Archive semester
              </Text>
            </Button>
            {renderArchivedLink()}
          </View>
        </ScrollView>
      )}

      <QuickAddMenu />

      <SemesterPromptModal
        open={semesterPromptOpen}
        onClose={() => setSemesterPromptOpen(false)}
        onSubmit={handleSemesterSubmit}
      />

      <CourseFormModal
        open={formOpen}
        initialCourse={editingCourse}
        onClose={() => {
          setFormOpen(false);
          setEditingCourse(null);
        }}
        onSubmit={handleCourseSubmit}
      />

      <ConfirmModal
        open={courseToDelete !== null}
        title="Delete course?"
        description={
          courseToDelete
            ? `Delete "${courseToDelete.name}"? All topics, assignments, exams, and routine entries for this course will be permanently removed.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteConfirm}
        onCancel={() => setCourseToDelete(null)}
      />

      <ConfirmModal
        open={archiveOpen}
        title="Archive semester?"
        description={
          activeSemester
            ? `Archive "${activeSemester.name}"? Its courses and routine will leave active views and scheduled reminders will be cancelled.`
            : ''
        }
        confirmLabel="Archive"
        onConfirm={handleArchiveConfirm}
        onCancel={() => setArchiveOpen(false)}
      />
    </ScreenShell>
  );
}
