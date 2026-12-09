import { Check } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { SettingsHeading } from '@/components/settings/SettingsRows';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useSettingsTheme } from '@/hooks/useThemePreference';
import {
  DASHBOARD_RING_OPTIONS,
  parseDashboardRings,
  serializeDashboardRings,
  toggleDashboardRing,
} from '@/lib/dashboard';
import { cn } from '@/lib/utils';

export const DashboardRingsSettings = React.memo(function DashboardRingsSettings({
  value,
  onChange,
}: {
  value: string;
  onChange: (nextValue: string) => void;
}) {
  const { localTokens: tokens } = useSettingsTheme();
  const selected = parseDashboardRings(value);
  const atMax = selected.length >= 4;

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <SettingsHeading>DASHBOARD RINGS</SettingsHeading>
        <Text variant="muted" className="text-xs">
          {selected.length}/4 selected
        </Text>
      </View>
      <Text variant="muted" className="text-xs">
        Select 1 to 4 tracking rings to show on Home.
      </Text>
      <View className="gap-2">
        {Array.from(
          { length: Math.ceil(DASHBOARD_RING_OPTIONS.length / 2) },
          (_, rowIdx) => {
            const pair = DASHBOARD_RING_OPTIONS.slice(rowIdx * 2, rowIdx * 2 + 2);
            return (
              <View key={rowIdx} className="flex-row gap-2">
                {pair.map((option) => {
                  const isSelected = selected.includes(option.id);
                  const isDisabled = (!isSelected && atMax) || (isSelected && selected.length <= 1);
                  return (
                    <Pressable
                      key={option.id}
                      onPress={() => {
                        const next = toggleDashboardRing(selected, option.id);
                        if (next.length !== selected.length) {
                          onChange(serializeDashboardRings(next));
                        }
                      }}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isSelected, disabled: isDisabled }}
                      className={cn(
                        'flex-1 flex-row items-center justify-between gap-2 rounded-lg border px-3 py-2.5',
                        isSelected ? 'border-foreground bg-secondary' : 'border-border bg-card',
                        !isSelected && atMax && 'opacity-50'
                      )}>
                      <View className="min-w-0 flex-1 flex-row items-center gap-2">
                        <View
                          style={{ backgroundColor: tokens[option.colorKey] }}
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                        />
                        <View className="min-w-0 flex-1">
                          <Text
                            className={cn(
                              'text-xs',
                              isSelected ? 'font-semibold text-foreground' : 'text-foreground'
                            )}
                            numberOfLines={1}>
                            {option.label}
                          </Text>
                          <Text variant="muted" className="text-[10px]" numberOfLines={1}>
                            {option.scope}
                          </Text>
                        </View>
                      </View>
                      {isSelected ? <Icon as={Check} size={14} className="text-foreground" /> : null}
                    </Pressable>
                  );
                })}
                {pair.length === 1 ? (
                  <View
                    aria-hidden
                    className="flex-1 flex-row items-center gap-2 rounded-lg border border-transparent px-3 py-2.5 opacity-0"
                  />
                ) : null}
              </View>
            );
          }
        )}
      </View>
    </View>
  );
});
