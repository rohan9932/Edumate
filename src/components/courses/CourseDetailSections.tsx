import { Plus, Trash2 } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type {
  AssignmentRecord,
  AssignmentStatus,
  ExamRecord,
  TopicRecord,
} from '@/db/repositories/courseItems';
import { cn } from '@/lib/utils';

const NEXT_STATUS: Record<AssignmentStatus, AssignmentStatus> = {
  not_started: 'working',
  working: 'finished',
  finished: 'not_started',
};

const STATUS_LABEL: Record<AssignmentStatus, string> = {
  not_started: 'Not started',
  working: 'Working',
  finished: 'Finished',
};

function SectionHeader({ title, onAdd }: { title: string; onAdd: () => void }) {
  return (
    <View className="mb-2 mt-8 flex-row items-center justify-between">
      <Text className="font-semibold text-sm tracking-wider text-muted-foreground">
        {title}
      </Text>
      <Button variant="ghost" size="sm" className="h-7 px-2" onPress={onAdd}>
        <Icon as={Plus} size={13} className="text-foreground" />
        <Text className="text-xs">Add</Text>
      </Button>
    </View>
  );
}

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  return (
    <Button variant="ghost" size="icon" className="h-7 w-7" onPress={onDelete}>
      <Icon as={Trash2} size={13} className="text-destructive" />
    </Button>
  );
}

interface CourseDetailSectionsProps {
  topics: TopicRecord[];
  assignments: AssignmentRecord[];
  exams: ExamRecord[];
  onAddTopic: () => void;
  onEditTopic: (topic: TopicRecord) => void;
  onToggleTopic: (id: number) => void;
  onDeleteTopic: (topic: TopicRecord) => void;
  onAddAssignment: () => void;
  onEditAssignment: (assignment: AssignmentRecord) => void;
  onCycleAssignmentStatus: (id: number, nextStatus: AssignmentStatus) => void;
  onDeleteAssignment: (assignment: AssignmentRecord) => void;
  onAddExam: () => void;
  onEditExam: (exam: ExamRecord) => void;
  onDeleteExam: (exam: ExamRecord) => void;
}

/** Renders Due Topics, Assignments, and Exams sections for CourseDetailScreen. */
export function CourseDetailSections({
  topics,
  assignments,
  exams,
  onAddTopic,
  onEditTopic,
  onToggleTopic,
  onDeleteTopic,
  onAddAssignment,
  onEditAssignment,
  onCycleAssignmentStatus,
  onDeleteAssignment,
  onAddExam,
  onEditExam,
  onDeleteExam,
}: CourseDetailSectionsProps) {
  return (
    <View>
      <SectionHeader title="DUE TOPICS" onAdd={onAddTopic} />
      {topics.length === 0 ? (
        <Text variant="muted" className="py-2 text-xs">
          No topics yet.
        </Text>
      ) : (
        <View className="gap-2">
          {topics.map((topic) => (
            <View
              key={topic.id}
              className="flex-row items-start gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5">
              <View className="pt-0.5">
                <Checkbox checked={topic.isDone} onCheckedChange={() => onToggleTopic(topic.id)} />
              </View>
              <Pressable
                onPress={() => onEditTopic(topic)}
                accessibilityRole="button"
                className="flex-1 active:opacity-75">
                <Text
                  className={cn(
                    'text-sm',
                    topic.isDone && 'text-muted-foreground line-through'
                  )}>
                  {topic.title}
                </Text>
                {topic.dueDate ? (
                  <Text variant="muted" className="text-xs">
                    Due {topic.dueDate}
                  </Text>
                ) : null}
              </Pressable>
              <DeleteButton onDelete={() => onDeleteTopic(topic)} />
            </View>
          ))}
        </View>
      )}

      <SectionHeader title="ASSIGNMENTS" onAdd={onAddAssignment} />
      {assignments.length === 0 ? (
        <Text variant="muted" className="py-2 text-xs">
          No assignments yet.
        </Text>
      ) : (
        <View className="gap-2">
          {assignments.map((assignment) => {
            const isFinished = assignment.status === 'finished';
            return (
              <View
                key={assignment.id}
                className="flex-row items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5">
                <Pressable
                  onPress={() => onEditAssignment(assignment)}
                  accessibilityRole="button"
                  className="flex-1 gap-0.5 active:opacity-75">
                  <Text
                    className={cn(
                      'font-medium text-sm',
                      isFinished && 'text-muted-foreground line-through'
                    )}>
                    {assignment.title}
                  </Text>
                  {assignment.dueDate ? (
                    <Text variant="muted" className="text-xs">
                      Due {assignment.dueDate}
                    </Text>
                  ) : null}
                  {assignment.description ? (
                    <Text variant="muted" className="text-xs" numberOfLines={1}>
                      {assignment.description}
                    </Text>
                  ) : null}
                </Pressable>
                <Pressable
                  onPress={() =>
                    onCycleAssignmentStatus(assignment.id, NEXT_STATUS[assignment.status])
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Status ${STATUS_LABEL[assignment.status]}, tap to cycle`}>
                  <Badge variant={isFinished ? 'secondary' : 'outline'}>
                    <Text className="text-[11px]">{STATUS_LABEL[assignment.status]}</Text>
                  </Badge>
                </Pressable>
                <DeleteButton onDelete={() => onDeleteAssignment(assignment)} />
              </View>
            );
          })}
        </View>
      )}

      <SectionHeader title="EXAMS" onAdd={onAddExam} />
      {exams.length === 0 ? (
        <Text variant="muted" className="py-2 text-xs">
          No exams scheduled.
        </Text>
      ) : (
        <View className="gap-2">
          {exams.map((exam) => (
            <View
              key={exam.id}
              className="flex-row items-center justify-between rounded-xl border border-border bg-card px-3 py-2.5">
              <Pressable
                onPress={() => onEditExam(exam)}
                accessibilityRole="button"
                className="flex-1 active:opacity-75">
                <Text className="font-medium text-sm">{exam.title}</Text>
                <Text variant="muted" className="text-xs">
                  {exam.date}
                </Text>
              </Pressable>
              <DeleteButton onDelete={() => onDeleteExam(exam)} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
