import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** Minimal baseline screen replaced in FND-02 once navigation and theme tokens land. */
export function PlaceholderHome() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-lg font-semibold text-neutral-900">Edumate</Text>
        <Text className="mt-1 text-sm text-neutral-500">Baseline scaffold ready</Text>
      </View>
    </SafeAreaView>
  );
}
