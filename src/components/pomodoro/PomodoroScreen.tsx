import { Pause, Play, RotateCcw } from 'lucide-react-native';
import * as React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ScreenShell } from '@/components/layout/ScreenShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { usePomodoro } from '@/hooks/pomodoro/usePomodoro';
import { useThemePreference } from '@/hooks/useThemePreference';
import type { PomodoroDurations, PomodoroPhase } from '@/lib/pomodoro';
import { computeRingMetrics } from '@/lib/ringMath';
import { cn } from '@/lib/utils';

const RING_SIZE = 224;
const RING_STROKE = 10;

const PHASE_OPTIONS: { value: PomodoroPhase; label: string }[] = [
  { value: 'focus', label: 'Focus' },
  { value: 'short_break', label: 'Short' },
  { value: 'long_break', label: 'Long' },
];

function DurationsCard({
  durations,
  disabled,
  onSave,
}: {
  durations: PomodoroDurations;
  disabled: boolean;
  onSave: (patch: Partial<PomodoroDurations>) => void;
}) {
  const [focusText, setFocusText] = React.useState(String(durations.focusMin));
  const [shortText, setShortText] = React.useState(String(durations.shortBreakMin));
  const [longText, setLongText] = React.useState(String(durations.longBreakMin));
  const [roundsText, setRoundsText] = React.useState(String(durations.roundsBeforeLong));

  const fields: {
    key: keyof PomodoroDurations;
    label: string;
    value: string;
    fallback: number;
    max: number;
    setValue: (v: string) => void;
  }[] = [
    {
      key: 'focusMin',
      label: 'Focus',
      value: focusText,
      fallback: durations.focusMin,
      max: 180,
      setValue: setFocusText,
    },
    {
      key: 'shortBreakMin',
      label: 'Short',
      value: shortText,
      fallback: durations.shortBreakMin,
      max: 180,
      setValue: setShortText,
    },
    {
      key: 'longBreakMin',
      label: 'Long',
      value: longText,
      fallback: durations.longBreakMin,
      max: 180,
      setValue: setLongText,
    },
    {
      key: 'roundsBeforeLong',
      label: 'Rounds',
      value: roundsText,
      fallback: durations.roundsBeforeLong,
      max: 12,
      setValue: setRoundsText,
    },
  ];

  const commitField = (
    key: keyof PomodoroDurations,
    raw: string,
    fallback: number,
    max: number,
    setValue: (v: string) => void
  ) => {
    const parsed = Number.parseInt(raw.trim(), 10);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= max) {
      onSave({ [key]: parsed });
    } else {
      setValue(String(fallback));
    }
  };

  return (
    <Card className="mt-7">
      <CardContent className="gap-3 py-4">
        <View className="flex-row items-center justify-between">
          <Text className="font-geist-semibold text-xs tracking-wider text-muted-foreground">
            DURATIONS (MIN)
          </Text>
          {disabled ? (
            <Text variant="muted" className="text-[11px]">
              Pause to edit
            </Text>
          ) : null}
        </View>

        <View className="flex-row gap-2.5">
          {fields.map((field) => (
            <View key={field.key} className="flex-1 gap-1">
              <Text variant="muted" className="text-[11px]">
                {field.label}
              </Text>
              <Input
                value={field.value}
                editable={!disabled}
                keyboardType="number-pad"
                onChangeText={field.setValue}
                onBlur={() =>
                  commitField(field.key, field.value, field.fallback, field.max, field.setValue)
                }
                onSubmitEditing={() =>
                  commitField(field.key, field.value, field.fallback, field.max, field.setValue)
                }
                className="h-9 text-center text-sm"
              />
            </View>
          ))}
        </View>
      </CardContent>
    </Card>
  );
}

/** Standalone Pomodoro tab screen with phase selector, shrinking progress ring, and persistent countdown. */
export function PomodoroScreen() {
  const { tokens } = useThemePreference();
  const {
    snapshot,
    remainingMs,
    totalPhaseMs,
    countdownLabel,
    phaseLabel,
    nextPhaseLabel,
    startOrResume,
    pause,
    reset,
    startNextPhase,
    selectPhase,
    setDurations,
  } = usePomodoro();

  const { radius, circumference, strokeDashoffset, ratio } = computeRingMetrics(
    remainingMs,
    totalPhaseMs,
    RING_SIZE,
    RING_STROKE
  );
  const center = RING_SIZE / 2;
  const isRunning = snapshot.status === 'running';
  const isWaitingNext = snapshot.status === 'waiting_next';

  return (
    <ScreenShell edges={[]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: 14, paddingBottom: 32 }}>
          <View className="items-center gap-4">
            <View className="flex-row gap-2">
              {PHASE_OPTIONS.map((option) => {
                const selected = snapshot.phase === option.value;
                return (
                  <Pressable
                    key={option.value}
                    disabled={isRunning}
                    onPress={() => void selectPhase(option.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled: isRunning }}
                    className={cn(
                      'h-8 rounded-full border px-3.5 items-center justify-center',
                      selected ? 'border-foreground bg-primary' : 'border-border bg-card',
                      isRunning && !selected && 'opacity-50'
                    )}>
                    <Text
                      className={cn(
                        'font-geist-medium text-xs',
                        selected ? 'text-primary-foreground' : 'text-muted-foreground'
                      )}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text className="font-geist-medium text-sm text-muted-foreground">
              {isWaitingNext
                ? `${phaseLabel} Complete`
                : `${phaseLabel} • Round ${snapshot.round} / ${snapshot.roundsBeforeLong}`}
            </Text>

            <View
              style={{ width: RING_SIZE, height: RING_SIZE }}
              className="items-center justify-center">
              <Svg width={RING_SIZE} height={RING_SIZE}>
                <Circle
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={tokens.muted}
                  strokeWidth={RING_STROKE}
                  fill="none"
                />
                {ratio > 0 ? (
                  <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={tokens.foreground}
                    strokeWidth={RING_STROKE}
                    strokeDasharray={`${circumference} ${circumference}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="none"
                    transform={`rotate(-90 ${center} ${center})`}
                  />
                ) : null}
              </Svg>
              <View className="absolute inset-0 items-center justify-center gap-1">
                <Text className="font-geist-bold text-4xl tracking-tight text-foreground">
                  {countdownLabel}
                </Text>
                <Text variant="muted" className="text-xs">
                  {isWaitingNext ? 'Ready for next phase' : phaseLabel}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-3">
              {isWaitingNext ? (
                <Button onPress={() => void startNextPhase()} className="min-w-[148px]">
                  <Icon as={Play} size={16} className="text-primary-foreground" />
                  <Text>Start {nextPhaseLabel}</Text>
                </Button>
              ) : isRunning ? (
                <Button
                  variant="secondary"
                  onPress={() => void pause()}
                  className="min-w-[128px]">
                  <Icon as={Pause} size={16} className="text-secondary-foreground" />
                  <Text>Pause</Text>
                </Button>
              ) : (
                <Button onPress={() => void startOrResume()} className="min-w-[128px]">
                  <Icon as={Play} size={16} className="text-primary-foreground" />
                  <Text>{snapshot.status === 'paused' ? 'Resume' : 'Start'}</Text>
                </Button>
              )}

              <Button
                variant="outline"
                onPress={() => void reset()}
                disabled={snapshot.status === 'idle'}>
                <Icon as={RotateCcw} size={15} className="text-foreground" />
                <Text>Reset</Text>
              </Button>
            </View>
          </View>

          <DurationsCard
            key={`${snapshot.focusMin}-${snapshot.shortBreakMin}-${snapshot.longBreakMin}-${snapshot.roundsBeforeLong}`}
            durations={{
              focusMin: snapshot.focusMin,
              shortBreakMin: snapshot.shortBreakMin,
              longBreakMin: snapshot.longBreakMin,
              roundsBeforeLong: snapshot.roundsBeforeLong,
            }}
            disabled={isRunning}
            onSave={setDurations}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}
