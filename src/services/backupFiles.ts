import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { parseBackup, type BackupFile } from '@/lib/backup';

/** Reads and validates the selected JSON before the user confirms replacement. */
export async function pickBackupFile(): Promise<BackupFile | null> {
  const selection = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/json'], copyToCacheDirectory: true });
  if (selection.canceled) return null;
  const selected = selection.assets[0];
  if (!selected) throw new Error('No backup file was selected.');
  return parseBackup(await new File(selected.uri).text());
}

export async function saveSafetyCopy(backup: BackupFile): Promise<void> {
  const file = new File(Paths.document, `edumate-safety-${Date.now()}.json`);
  const content = JSON.stringify(backup);
  file.create();
  await file.write(content);
  if (await file.text() !== content) throw new Error('The safety copy could not be verified.');
}

export async function shareBackupFile(backup: BackupFile): Promise<void> {
  if (!await Sharing.isAvailableAsync()) throw new Error('Sharing is not available on this device.');
  const file = new File(Paths.cache, `edumate-backup-${backup.exportedAt}.json`);
  file.create();
  await file.write(JSON.stringify(backup));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: 'Export Edumate backup' });
}
