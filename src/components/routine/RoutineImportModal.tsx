import * as Clipboard from 'expo-clipboard';
import { ClipboardPaste } from 'lucide-react-native';
import * as React from 'react';
import { Keyboard, View } from 'react-native';

import { FormDialog } from '@/components/common/FormDialog';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { parseRoutineFile, type ParsedRoutine } from '@/lib/routineFormat';

interface RoutineImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (parsed: ParsedRoutine) => void;
}

/** Modal dialog for pasting and importing plain-text routine output. */
export function RoutineImportModal({ open, onClose, onImport }: RoutineImportModalProps) {
  const [rawText, setRawText] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const handleClose = () => {
    Keyboard.dismiss();
    setRawText('');
    setError(null);
    onClose();
  };

  const handlePaste = () => {
    void Clipboard.getStringAsync().then((text) => {
      if (text) {
        setRawText(text);
        if (error) setError(null);
      }
    });
  };

  const handleImport = () => {
    if (!rawText.trim()) {
      setError('Paste your routine text first.');
      return;
    }
    try {
      const parsed = parseRoutineFile(rawText);
      onImport(parsed);
      handleClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to parse routine text.');
    }
  };

  return (
    <FormDialog open={open} onClose={handleClose} title="Import Routine">
      <View className="gap-3">
        <Button variant="outline" size="sm" onPress={handlePaste}>
          <Icon as={ClipboardPaste} size={14} className="text-foreground" />
          <Text>Paste from Clipboard</Text>
        </Button>

        <Textarea
          value={rawText}
          onChangeText={(text) => {
            setRawText(text);
            if (error) setError(null);
          }}
          placeholder="Paste the AI-generated routine text here..."
          className="min-h-[180px] text-xs"
          textAlignVertical="top"
        />

        {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

        <View className="flex-row justify-end gap-2 pt-1">
          <Button variant="ghost" size="sm" onPress={handleClose}>
            <Text>Cancel</Text>
          </Button>
          <Button size="sm" onPress={handleImport}>
            <Text>Import</Text>
          </Button>
        </View>
      </View>
    </FormDialog>
  );
}
