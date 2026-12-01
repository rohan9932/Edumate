import { router } from 'expo-router';
import { Plus, SlidersHorizontal } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { FormDialog } from '@/components/common/FormDialog';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { RoutineGrid } from '@/components/common/RoutineGrid';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { StackedEntriesModal } from '@/components/routine/RoutineEntryHelpers';
import { RoutineEntryModal } from '@/components/routine/RoutineEntryModal';
import { RoutineSetupForm } from '@/components/routine/RoutineSetupForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { RoutineEntryWithCourse } from '@/db/repositories/routine';
import { useRoutine } from '@/hooks/routine/useRoutine';

function goBackOrHome() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/');
}

/** Secondary Routine screen: first-visit setup wizard or editable horizontal-scroll grid. */
export function RoutineScreen() {
  const {
    activeSemester,
    isLoading,
    error,
    courses,
    settings,
    activeDays,
    slots,
    entries,
    startSemesterAndSaveSettings,
    saveSettings,
    addEntry,
    editEntry,
    removeEntry,
    addQuickCourse,
  } = useRoutine();

  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [entryModal, setEntryModal] = React.useState<{
    open: boolean;
    entry: RoutineEntryWithCourse | null;
    day?: number;
    slot?: number;
  }>({ open: false, entry: null });
  const [stackedEntries, setStackedEntries] = React.useState<RoutineEntryWithCourse[] | null>(null);

  const rightSlot = settings ? (
    <Button
      variant="ghost"
      size="sm"
      className="h-8 px-2"
      onPress={() => setSettingsOpen(true)}>
      <Icon as={SlidersHorizontal} size={14} className="text-foreground" />
      <Text className="text-xs">Slots</Text>
    </Button>
  ) : null;

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar
        variant="secondary"
        title={activeSemester ? `Routine • ${activeSemester.name}` : 'Routine'}
        onBack={goBackOrHome}
        rightSlot={rightSlot}
      />

      {error ? (
        <Text className="pt-4 text-destructive">Unable to load routine.</Text>
      ) : isLoading ? (
        <PageSkeleton variant="routine" />
      ) : !settings ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}>
          <Card className="mt-2">
            <CardContent className="gap-3 py-4">
              <Text className="font-geist-semibold text-[17px] text-foreground">
                Set up your weekly routine
              </Text>
              <Text variant="muted" className="text-xs">
                Configure your back-to-back class slots and active days.
              </Text>
              <RoutineSetupForm
                hasSemester={activeSemester !== null}
                onSave={(payload) => {
                  if (!activeSemester && payload.semesterName) {
                    startSemesterAndSaveSettings(payload.semesterName, payload);
                    return;
                  }
                  saveSettings(payload);
                }}
              />
            </CardContent>
          </Card>
        </ScrollView>
      ) : (
        <View className="flex-1">
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}>
            <RoutineGrid
              slots={slots}
              activeDays={activeDays}
              entries={entries}
              onPressEmptyCell={(day, slot) =>
                setEntryModal({ open: true, entry: null, day, slot })
              }
              onPressEntry={(entry) => setEntryModal({ open: true, entry })}
              onPressStackedCell={(list) => setStackedEntries(list)}
            />

            <View className="mt-4 flex-row justify-end">
              <Button
                size="sm"
                onPress={() => setEntryModal({ open: true, entry: null })}>
                <Icon as={Plus} size={14} className="text-primary-foreground" />
                <Text className="text-xs">Add Class</Text>
              </Button>
            </View>
          </ScrollView>
        </View>
      )}

      <FormDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Slot Settings">
        {settingsOpen && settings ? (
          <RoutineSetupForm
            hasSemester
            initialSettings={settings}
            existingEntries={entries}
            submitLabel="Save settings"
            onCancel={() => setSettingsOpen(false)}
            onSave={(payload) => {
              saveSettings(payload);
              setSettingsOpen(false);
            }}
          />
        ) : null}
      </FormDialog>

      <RoutineEntryModal
        open={entryModal.open}
        courses={courses}
        slots={slots}
        activeDays={activeDays}
        existingEntries={entries}
        initialEntry={entryModal.entry}
        initialDay={entryModal.day}
        initialSlot={entryModal.slot}
        onClose={() => setEntryModal({ open: false, entry: null })}
        onSave={(input, editId) => {
          if (editId !== undefined) {
            editEntry(editId, input);
          } else {
            addEntry(input);
          }
        }}
        onDelete={removeEntry}
        onQuickCreateCourse={addQuickCourse}
      />

      <StackedEntriesModal
        entries={stackedEntries}
        onClose={() => setStackedEntries(null)}
        onSelectEntry={(entry) => setEntryModal({ open: true, entry })}
      />
    </ScreenShell>
  );
}
