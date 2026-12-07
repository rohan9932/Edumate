import * as React from 'react';
import { Appearance, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { SettingsHeading } from '@/components/settings/SettingsRows';
import { resolveThemeMode, type ResolvedTheme, type ThemePreference } from '@/lib/theme';

const THEME_OPTIONS: ThemePreference[] = ['system', 'light', 'dark'];
const ANIM_CONFIG = { duration: 200, easing: Easing.out(Easing.quad) };

interface ThemeOptionButtonProps {
  index: number;
  theme: ThemePreference;
  activeIndex: SharedValue<number>;
  darkProgress: SharedValue<number>;
  onSelect: (theme: ThemePreference) => void;
}

const ThemeOptionButton = React.memo(function ThemeOptionButton({
  index,
  theme,
  activeIndex,
  darkProgress,
  onSelect,
}: ThemeOptionButtonProps) {
  const pressScale = useSharedValue(1);
  const label = theme.charAt(0).toUpperCase() + theme.slice(1);

  const buttonStyle = useAnimatedStyle(() => {
    const isSelected = activeIndex.value === index ? 1 : 0;
    const isDark = darkProgress.value;
    const activeBg = interpolateColor(isDark, [0, 1], ['#18181B', '#FAFAFA']);
    const inactiveBg = interpolateColor(isDark, [0, 1], ['#FAFAFA', '#18181B']);
    const activeBorder = interpolateColor(isDark, [0, 1], ['#18181B', '#FAFAFA']);
    const inactiveBorder = interpolateColor(isDark, [0, 1], ['#E4E4E7', '#3F3F46']);
    return {
      backgroundColor: interpolateColor(isSelected, [0, 1], [inactiveBg, activeBg]),
      borderColor: interpolateColor(isSelected, [0, 1], [inactiveBorder, activeBorder]),
      transform: [{ scale: pressScale.value }],
    };
  });

  const textStyle = useAnimatedStyle(() => {
    const isSelected = activeIndex.value === index ? 1 : 0;
    const isDark = darkProgress.value;
    const activeText = interpolateColor(isDark, [0, 1], ['#FAFAFA', '#18181B']);
    const inactiveText = interpolateColor(isDark, [0, 1], ['#09090B', '#FAFAFA']);
    return {
      color: interpolateColor(isSelected, [0, 1], [inactiveText, activeText]),
    };
  });

  const handlePress = React.useCallback(() => {
    const nextResolved = resolveThemeMode(theme, Appearance.getColorScheme());
    activeIndex.set(index);
    darkProgress.set(withTiming(nextResolved === 'dark' ? 1 : 0, ANIM_CONFIG));
    pressScale.set(
      withSequence(
        withTiming(0.96, { duration: 70, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 130, easing: Easing.out(Easing.cubic) })
      )
    );
    onSelect(theme);
  }, [activeIndex, darkProgress, index, onSelect, pressScale, theme]);

  return (
    <Pressable onPress={handlePress} style={styles.pressable} accessibilityRole="button">
      <Animated.View style={[styles.button, buttonStyle]}>
        <Animated.Text style={[styles.label, textStyle]}>{label}</Animated.Text>
      </Animated.View>
    </Pressable>
  );
});

interface ThemeSelectorProps {
  selectedPreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  onSelect: (theme: ThemePreference) => void;
}

/** Segmented theme selector driven on the UI thread via Reanimated shared values. */
export const ThemeSelector = React.memo(function ThemeSelector({
  selectedPreference,
  resolvedTheme,
  onSelect,
}: ThemeSelectorProps) {
  const activeIndex = useSharedValue(Math.max(0, THEME_OPTIONS.indexOf(selectedPreference)));
  const darkProgress = useSharedValue(resolvedTheme === 'dark' ? 1 : 0);

  React.useEffect(() => {
    const idx = Math.max(0, THEME_OPTIONS.indexOf(selectedPreference));
    if (activeIndex.value !== idx) activeIndex.set(idx);
    darkProgress.set(withTiming(resolvedTheme === 'dark' ? 1 : 0, ANIM_CONFIG));
  }, [activeIndex, darkProgress, resolvedTheme, selectedPreference]);

  return (
    <View className="gap-3">
      <SettingsHeading>APPEARANCE</SettingsHeading>
      <View className="flex-row gap-2">
        {THEME_OPTIONS.map((theme, index) => (
          <ThemeOptionButton
            key={theme}
            index={index}
            theme={theme}
            activeIndex={activeIndex}
            darkProgress={darkProgress}
            onSelect={onSelect}
          />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  pressable: { flex: 1 },
  button: {
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
});
