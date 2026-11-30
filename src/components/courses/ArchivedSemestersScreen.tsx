import { router } from 'expo-router';
import { Archive, ChevronRight } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { EmptyState } from '@/components/common/EmptyState';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useArchivedSemesters } from '@/hooks/courses/useArchivedSemesters';
import { formatLocalDate } from '@/lib/dates';

function goBackOrCourses() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/courses');
}

/** Read-only list of archived semesters, ordered newest first. */
export function ArchivedSemestersScreen() {
  const archived = useArchivedSemesters();

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title="Archived Semesters" onBack={goBackOrCourses} />

      {archived.length === 0 ? (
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
                <Pressable
                  key={semester.id}
                  onPress={() => router.push(`/archived-semesters/${semester.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={semester.name}
                  className="flex-row items-center justify-between rounded-xl border border-border bg-card px-4 py-3.5 active:bg-accent/50">
                  <View className="flex-1 gap-0.5">
                    <Text className="font-geist-semibold text-sm text-foreground">
                      {semester.name}
                    </Text>
                    <Text variant="muted" className="text-xs">
                      Archived {archivedDate} • {courseCount}{' '}
                      {courseCount === 1 ? 'course' : 'courses'}
                    </Text>
                  </View>
                  <Icon as={ChevronRight} size={16} className="text-muted-foreground" />
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}
    </ScreenShell>
  );
}
