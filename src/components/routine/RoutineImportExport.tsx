import * as Clipboard from 'expo-clipboard';
import { Check, Copy, Upload } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ROUTINE_AI_PROMPT } from '@/lib/routineFormat';
import { triggerLightHaptic } from '@/services/haptics';

interface RoutineImportExportProps {
  onImport: () => void;
}

/** Routine import action and AI prompt copy button inside Routine Settings. */
export function RoutineImportExport({ onImport }: RoutineImportExportProps) {
  const [promptCopied, setPromptCopied] = React.useState(false);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  return (
    <View className="gap-2">
      <Button variant="outline" size="sm" onPress={onImport}>
        <Icon as={Upload} size={14} className="text-foreground" />
        <Text>Import Routine</Text>
      </Button>
      <Button
        variant="outline"
        size="sm"
        onPress={() => {
          void Clipboard.setStringAsync(ROUTINE_AI_PROMPT).then(() => {
            void triggerLightHaptic();
            setPromptCopied(true);
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
            copyTimerRef.current = setTimeout(() => setPromptCopied(false), 2000);
          });
        }}>
        <Icon as={promptCopied ? Check : Copy} size={14} className="text-foreground" />
        <Text>{promptCopied ? 'Prompt Copied' : 'Copy AI Prompt'}</Text>
      </Button>
      <Text variant="muted" className="text-xs">
        Paste this prompt with a photo of your routine into an AI chat, then paste the generated
        text into Import Routine.
      </Text>
    </View>
  );
}
