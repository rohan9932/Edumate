import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { SettingsHeading } from '@/components/settings/SettingsRows';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import type { ThemePreference } from '@/lib/theme';

const THEME_OPTIONS: ThemePreference[] = ['system', 'light', 'dark'];

interface ThemeOptionButtonProps {
  theme: ThemePreference;
  isSelected: boolean;
  onSelect: (theme: ThemePreference) => void;
}

const ThemeOptionButton = React.memo(function ThemeOptionButton({
  theme,
  isSelected,
  onSelect,
}: ThemeOptionButtonProps) {
  const pulseOpacity = useSharedValue(0);
  const pressScale = useSharedValue(1);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const handlePress = React.useCallback(() => {
    pulseOpacity.set(0.35);
    pulseOpacity.set(withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) }));
    pressScale.set(
      withSequence(
        withTiming(0.96, { duration: 70, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 130, easing: Easing.out(Easing.cubic) })
      )
    );
    onSelect(theme);
  }, [onSelect, pressScale, pulseOpacity, theme]);

  const label = theme.charAt(0).toUpperCase() + theme.slice(1);

  return (
    <Animated.View style={[styles.buttonWrap, containerStyle]}>
      <Button
        variant={isSelected ? 'default' : 'outline'}
        className="overflow-hidden"
        onPress={handlePress}
        accessibilityState={{ selected: isSelected }}>
        <Animated.View pointerEvents="none" style={[styles.pulseOverlay, pulseStyle]} />
        <Text>{label}</Text>
      </Button>
    </Animated.View>
  );
});

interface ThemeSelectorProps {
  selectedPreference: ThemePreference;
  onSelect: (theme: ThemePreference) => void;
}

/** Segmented theme selector with instant UI-thread Reanimated 200ms feedback. */
export const ThemeSelector = React.memo(function ThemeSelector({
  selectedPreference,
  onSelect,
}: ThemeSelectorProps) {
  return (
    <View className="gap-3">
      <SettingsHeading>APPEARANCE</SettingsHeading>
      <Text className="text-sm">Theme</Text>
      <View className="flex-row gap-2">
        {THEME_OPTIONS.map((theme) => (
          <ThemeOptionButton
            key={theme}
            theme={theme}
            isSelected={selectedPreference === theme}
            onSelect={onSelect}
          />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  buttonWrap: { flex: 1 },
  pulseOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(161, 161, 170, 0.4)',
    borderRadius: 12,
  },
});
