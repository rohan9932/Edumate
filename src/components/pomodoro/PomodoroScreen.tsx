import { Pause, Play, RotateCcw } from 'lucide-react-native';
import * as React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ScreenShell } from '@/components/layout/ScreenShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { usePomodoro } from '@/hooks/pomodoro/usePomodoro';
import { useThemePreference } from '@/hooks/useThemePreference';
import { computeRingMetrics } from '@/lib/ringMath';

const RING_SIZE = 224;
const RING_STROKE = 10;

function DurationField({
  label,
  value,
  disabled,
  onCommit,
}: {
  label: string;
  value: number;
  disabled: boolean;
  onCommit: (next: number) => void;
}) {
  const [text, setText] = React.useState(String(value));

  const commit = (raw: string) => {
    const parsed = Number.parseInt(raw.trim(), 10);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 180) {
      onCommit(parsed);
    } else {
      setText(String(value));
    }
  };

  return (
    <View className="flex-1 gap-1">
      <Text variant="muted" className="text-[11px]">
        {label}
      </Text>
      <Input
        value={text}
        editable={!disabled}
        keyboardType="number-pad"
        onChangeText={setText}
        onBlur={() => commit(text)}
        onSubmitEditing={() => commit(text)}
        className="h-9 text-center text-sm"
      />
    </View>
  );
}

/** Standalone Pomodoro tab screen with shrinking progress ring and persistent countdown. */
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
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}>
          <View className="items-center gap-5">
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

          <Card className="mt-7">
            <CardContent className="gap-3 py-4">
              <View className="flex-row items-center justify-between">
                <Text className="font-geist-semibold text-xs tracking-wider text-muted-foreground">
                  DURATIONS (MIN)
                </Text>
                {isRunning ? (
                  <Text variant="muted" className="text-[11px]">
                    Pause to edit
                  </Text>
                ) : null}
              </View>

              <View className="flex-row gap-2.5">
                <DurationField
                  key={`focus-${snapshot.focusMin}`}
                  label="Focus"
                  value={snapshot.focusMin}
                  disabled={isRunning}
                  onCommit={(focusMin) => setDurations({ focusMin })}
                />
                <DurationField
                  key={`short-${snapshot.shortBreakMin}`}
                  label="Short"
                  value={snapshot.shortBreakMin}
                  disabled={isRunning}
                  onCommit={(shortBreakMin) => setDurations({ shortBreakMin })}
                />
                <DurationField
                  key={`long-${snapshot.longBreakMin}`}
                  label="Long"
                  value={snapshot.longBreakMin}
                  disabled={isRunning}
                  onCommit={(longBreakMin) => setDurations({ longBreakMin })}
                />
                <DurationField
                  key={`rounds-${snapshot.roundsBeforeLong}`}
                  label="Rounds"
                  value={snapshot.roundsBeforeLong}
                  disabled={isRunning}
                  onCommit={(roundsBeforeLong) => setDurations({ roundsBeforeLong })}
                />
              </View>
            </CardContent>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}
