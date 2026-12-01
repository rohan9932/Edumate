import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { ImportProgressOverlay } from '@/components/backup/ImportProgressOverlay';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { useBackup } from '@/hooks/backup/useBackup';

function goBackSafe() {
  if (router.canGoBack()) router.back();
  else router.replace('/settings');
}

export function BackupScreen() {
  const backup = useBackup();
  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title="Backup" onBack={goBackSafe} />
      <ScrollView contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}>
        <View className="gap-7">
          <View className="gap-3">
            <Text className="font-geist-semibold text-sm tracking-wider text-muted-foreground">MANUAL BACKUP</Text>
            <Text className="text-sm">Recommended for moving your data to another phone.</Text>
            <Text variant="muted" className="text-xs">Last manual export: {backup.lastExportAt ? new Date(backup.lastExportAt).toLocaleDateString() : 'Never'}</Text>
            <View className="gap-2">
              <Button onPress={() => void backup.exportFile()} disabled={backup.busy}><Text>Export Backup</Text></Button>
              <Button variant="outline" onPress={() => void backup.selectFile()} disabled={backup.busy}><Text>Import Backup</Text></Button>
            </View>
            {backup.error ? <Text className="text-sm text-destructive" accessibilityRole="alert">{backup.error}</Text> : null}
            {backup.notice ? <Text className="text-sm" accessibilityRole="alert">{backup.notice}</Text> : null}
          </View>
          <View className="gap-3">
            <Text className="font-geist-semibold text-sm tracking-wider text-muted-foreground">ANDROID AUTO BACKUP</Text>
            <Card><CardContent className="gap-2 py-4"><Text className="text-sm">Managed by Android when device backup is enabled, typically while idle and on Wi-Fi. Android stores up to 25 MB.</Text><Text variant="muted" className="text-xs">Check Phone Settings → Google → Backup.</Text></CardContent></Card>
          </View>
        </View>
      </ScrollView>
      <ConfirmModal open={backup.pending} title="Replace local data?" description="Importing replaces all local data. A safety copy will be saved on this device first." confirmLabel="Replace data" destructive onConfirm={() => void backup.importFile()} onCancel={backup.cancelImport} />
      <ImportProgressOverlay visible={backup.busy} step={backup.progress.step} percent={backup.progress.percent} />
    </ScreenShell>
  );
}
