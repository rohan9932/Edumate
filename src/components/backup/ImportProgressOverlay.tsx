import { ActivityIndicator, Modal, View } from 'react-native';

import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';

interface Props { visible: boolean; step: string; percent: number }

/** Blocks navigation while showing real transaction progress. */
export function ImportProgressOverlay({ visible, step, percent }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => {}}>
      <View className="flex-1 items-center justify-center bg-black/50 px-6" accessibilityViewIsModal>
        <View className="w-full max-w-sm gap-4 rounded-xl border border-border bg-card p-6">
          <ActivityIndicator size="large" />
          <Text className="text-center font-geist-semibold text-base">{step}</Text>
          {percent > 0 ? <><Progress value={percent} /><Text className="text-center text-sm">{percent}%</Text></> : null}
        </View>
      </View>
    </Modal>
  );
}
