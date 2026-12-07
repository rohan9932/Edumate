import { router, useLocalSearchParams } from 'expo-router';
import { BookOpen, Pencil, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { AssignmentFormModal } from '@/components/courses/AssignmentFormModal';
import { CourseDetailSections } from '@/components/courses/CourseDetailSections';
import { CourseFormModal, type CourseFormValues } from '@/components/courses/CourseFormModal';
import { ExamFormModal } from '@/components/courses/ExamFormModal';
import { TopicFormModal } from '@/components/courses/TopicFormModal';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type {
  AssignmentRecord,
  ExamRecord,
  TopicRecord,
} from '@/db/repositories/courseItems';
import { useCourseDetail } from '@/hooks/courses/useCourseDetail';
import { cn } from '@/lib/utils';

type DeleteTarget =
  | { kind: 'course' }
  | { kind: 'topic'; item: TopicRecord }
  | { kind: 'assignment'; item: AssignmentRecord }
  | { kind: 'exam'; item: ExamRecord }
  | null;

function goBackOrCourses() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/courses');
}

/** Secondary Course Detail screen with metadata, Due Topics, Assignments, and Exams. */
export function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const parsedId = Number(id);
  const courseId = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : -1;

  const {
    course,
    error,
    isLoading,
    topics,
    assignments,
    exams,
    editCourse,
    removeCourse,
    addTopic,
    editTopic,
    toggleTopic,
    removeTopic,
    addAssignment,
    editAssignment,
    changeAssignmentStatus,
    removeAssignment,
    addExam,
    editExam,
    removeExam,
  } = useCourseDetail(courseId);

  const [courseEditOpen, setCourseEditOpen] = React.useState(false);
  const [topicModal, setTopicModal] = React.useState<{ open: boolean; item: TopicRecord | null }>({
    open: false,
    item: null,
  });
  const [assignmentModal, setAssignmentModal] = React.useState<{
    open: boolean;
    item: AssignmentRecord | null;
  }>({ open: false, item: null });
  const [examModal, setExamModal] = React.useState<{ open: boolean; item: ExamRecord | null }>({
    open: false,
    item: null,
  });
  const [deleteTarget, setDeleteTarget] = React.useState<DeleteTarget>(null);

  const handleConfirmDelete = React.useCallback(() => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'course') {
      setDeleteTarget(null);
      removeCourse();
      goBackOrCourses();
      return;
    }
    if (deleteTarget.kind === 'topic') removeTopic(deleteTarget.item.id);
    if (deleteTarget.kind === 'assignment') removeAssignment(deleteTarget.item.id);
    if (deleteTarget.kind === 'exam') removeExam(deleteTarget.item.id);
    setDeleteTarget(null);
  }, [deleteTarget, removeCourse, removeTopic, removeAssignment, removeExam]);

  const rightSlot = course ? (
    <View className="flex-row items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        onPress={() => setCourseEditOpen(true)}
        accessibilityLabel="Edit course">
        <Icon as={Pencil} className="size-5 text-foreground" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onPress={() => setDeleteTarget({ kind: 'course' })}
        accessibilityLabel="Delete course">
        <Icon as={Trash2} className="size-5 text-destructive" />
      </Button>
    </View>
  ) : null;

  if (error) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Course Details" onBack={goBackOrCourses} />
        <Text className="pt-4 text-destructive">Unable to load course.</Text>
      </ScreenShell>
    );
  }

  if (isLoading && !course) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Course Details" onBack={goBackOrCourses} />
        <PageSkeleton variant="course" />
      </ScreenShell>
    );
  }

  if (!course) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Course Details" onBack={goBackOrCourses} />
        <View className="flex-1 justify-center">
          <EmptyState
            icon={BookOpen}
            title="Course not found"
            subtitle="This course may have been deleted."
            actionLabel="Back to Courses"
            onAction={goBackOrCourses}
          />
        </View>
      </ScreenShell>
    );
  }

  const isLab = course.type === 'lab';
  const creditLabel = `${Number.isInteger(course.credit) ? course.credit.toFixed(1) : String(course.credit)} cr`;
  const deleteTitle =
    deleteTarget?.kind === 'course' ? 'Delete course?' : `Delete ${deleteTarget?.kind ?? 'item'}?`;
  const deleteDescription =
    deleteTarget?.kind === 'course'
      ? `Delete "${course.name}"? All topics, assignments, exams, and routine entries will be permanently removed.`
      : 'This action cannot be undone.';

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar
        variant="secondary"
        title={course.code ? course.code : course.name}
        onBack={goBackOrCourses}
        rightSlot={rightSlot}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}>
        <Card className="mt-2">
          <CardContent className="gap-2 py-4">
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className="font-semibold flex-1 text-xl text-foreground">
                {course.name}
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
            {course.overview.trim() ? (
              <Text className="pt-1 text-sm text-foreground">{course.overview}</Text>
            ) : null}
          </CardContent>
        </Card>

        <CourseDetailSections
          topics={topics}
          assignments={assignments}
          exams={exams}
          onAddTopic={() => setTopicModal({ open: true, item: null })}
          onEditTopic={(item) => setTopicModal({ open: true, item })}
          onToggleTopic={toggleTopic}
          onDeleteTopic={(item) => setDeleteTarget({ kind: 'topic', item })}
          onAddAssignment={() => setAssignmentModal({ open: true, item: null })}
          onEditAssignment={(item) => setAssignmentModal({ open: true, item })}
          onCycleAssignmentStatus={changeAssignmentStatus}
          onDeleteAssignment={(item) => setDeleteTarget({ kind: 'assignment', item })}
          onAddExam={() => setExamModal({ open: true, item: null })}
          onEditExam={(item) => setExamModal({ open: true, item })}
          onDeleteExam={(item) => setDeleteTarget({ kind: 'exam', item })}
        />
      </ScrollView>

      <CourseFormModal
        open={courseEditOpen}
        initialCourse={course}
        onClose={() => setCourseEditOpen(false)}
        onSubmit={(values: CourseFormValues) => editCourse(values)}
      />

      <TopicFormModal
        open={topicModal.open}
        initialTopic={topicModal.item}
        onClose={() => setTopicModal({ open: false, item: null })}
        onSubmit={(values) =>
          topicModal.item ? editTopic(topicModal.item.id, values) : addTopic(values)
        }
      />

      <AssignmentFormModal
        open={assignmentModal.open}
        initialAssignment={assignmentModal.item}
        onClose={() => setAssignmentModal({ open: false, item: null })}
        onSubmit={(values) =>
          assignmentModal.item
            ? editAssignment(assignmentModal.item.id, values)
            : addAssignment(values)
        }
      />

      <ExamFormModal
        open={examModal.open}
        courseName={course.name}
        initialExam={examModal.item}
        onClose={() => setExamModal({ open: false, item: null })}
        onSubmit={(values) =>
          examModal.item ? editExam(examModal.item.id, values) : addExam(values)
        }
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title={deleteTitle}
        description={deleteDescription}
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenShell>
  );
}
