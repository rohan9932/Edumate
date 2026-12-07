import { router } from 'expo-router';
import { Archive, ChevronRight, RotateCcw, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { SemesterRecord } from '@/db/repositories/courses';
import { useArchivedSemesters } from '@/hooks/courses/useArchivedSemesters';
import { formatLocalDate } from '@/lib/dates';

function goBackOrCourses() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/courses');
}

/** Read-only list of archived semesters, ordered newest first, with Revive and Delete all actions. */
export function ArchivedSemestersScreen() {
  const { archived, activeSemester, isLoading, revive, deleteAllArchived } = useArchivedSemesters();
  const [reviveTarget, setReviveTarget] = React.useState<SemesterRecord | null>(null);
  const [deleteAllOpen, setDeleteAllOpen] = React.useState(false);

  const rightSlot =
    archived.length > 0 ? (
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2"
        accessibilityLabel="Delete all archived semesters"
        onPress={() => setDeleteAllOpen(true)}>
        <Icon as={Trash2} size={14} className="text-destructive" />
        <Text className="font-medium text-xs text-destructive">Delete all</Text>
      </Button>
    ) : null;

  const reviveDescription = reviveTarget
    ? activeSemester
      ? `An active semester ("${activeSemester.name}") already exists. Reviving "${reviveTarget.name}" will archive "${activeSemester.name}" and make "${reviveTarget.name}" your active semester.`
      : `Restore "${reviveTarget.name}" as your active semester?`
    : '';

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar
        variant="secondary"
        title="Archived Semesters"
        onBack={goBackOrCourses}
        rightSlot={rightSlot}
      />

      {isLoading && archived.length === 0 ? (
        <PageSkeleton variant="list" />
      ) : archived.length === 0 ? (
        <View className="flex-1 justify-center">
          <EmptyState
            icon={Archive}
            title="No archived semesters"
            subtitle="Semesters you archive from the Courses tab will appear here in read-only mode."
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: 32 }}>
          <View className="gap-2.5">
            {archived.map(({ semester, courseCount }) => {
              const archivedDate = semester.archivedAt
                ? formatLocalDate(new Date(semester.archivedAt))
                : formatLocalDate(new Date(semester.createdAt));

              return (
                <View
                  key={semester.id}
                  className="flex-row items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-3">
                  <Pressable
                    onPress={() => router.push(`/archived-semesters/${semester.id}`)}
                    accessibilityRole="button"
                    accessibilityLabel={semester.name}
                    className="flex-1 flex-row items-center justify-between active:opacity-70">
                    <View className="flex-1 gap-0.5">
                      <Text className="font-semibold text-sm text-foreground">
                        {semester.name}
                      </Text>
                      <Text variant="muted" className="text-xs">
                        Archived {archivedDate} • {courseCount}{' '}
                        {courseCount === 1 ? 'course' : 'courses'}
                      </Text>
                    </View>
                    <Icon as={ChevronRight} size={16} className="text-muted-foreground" />
                  </Pressable>

                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5"
                    accessibilityLabel={`Revive ${semester.name}`}
                    onPress={() => setReviveTarget(semester)}>
                    <Icon as={RotateCcw} size={13} className="text-foreground" />
                    <Text className="text-xs">Revive</Text>
                  </Button>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      <ConfirmModal
        open={reviveTarget !== null}
        title="Revive semester?"
        description={reviveDescription}
        confirmLabel="Revive"
        onConfirm={() => {
          if (!reviveTarget) return;
          revive(reviveTarget.id);
          setReviveTarget(null);
        }}
        onCancel={() => setReviveTarget(null)}
      />

      <ConfirmModal
        open={deleteAllOpen}
        title="Delete all archives?"
        description={`This will permanently delete all ${archived.length} archived ${archived.length === 1 ? 'semester' : 'semesters'} and their courses, topics, assignments, exams, and routines.`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          setDeleteAllOpen(false);
          deleteAllArchived();
        }}
        onCancel={() => setDeleteAllOpen(false)}
      />
    </ScreenShell>
  );
}
