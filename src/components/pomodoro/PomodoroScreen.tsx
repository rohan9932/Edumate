import { Pause, Play, RotateCcw } from 'lucide-react-native';
import * as React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ScreenShell } from '@/components/layout/ScreenShell';
import { DurationsCard } from '@/components/pomodoro/DurationsCard';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { usePomodoro } from '@/hooks/pomodoro/usePomodoro';
import { useThemePreference } from '@/hooks/useThemePreference';
import type { PomodoroPhase } from '@/lib/pomodoro';
import { computeRingMetrics } from '@/lib/ringMath';
import { cn } from '@/lib/utils';

const RING_SIZE = 224;
const RING_STROKE = 10;

const PHASE_OPTIONS: { value: PomodoroPhase; label: string }[] = [
  { value: 'focus', label: 'Focus' },
  { value: 'short_break', label: 'Short' },
  { value: 'long_break', label: 'Long' },
];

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
    resetSession,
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
  const hasActiveSession = snapshot.round > 1 || snapshot.phase !== 'focus';
  const canReset = snapshot.status !== 'idle' || hasActiveSession;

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
                className="min-w-[128px]"
                onPress={() => {
                  if (snapshot.status !== 'idle') void reset();
                }}
                onLongPress={() => {
                  if (canReset) void resetSession();
                }}
                delayLongPress={450}
                disabled={!canReset}
                accessibilityHint="Tap to reset current round, hold to reset full session">
                <Icon as={RotateCcw} size={15} className="text-foreground" />
                <Text>Reset</Text>
              </Button>
            </View>
            {hasActiveSession ? (
              <Text variant="muted" className="text-[11px]">
                Hold Reset to restart from Round 1
              </Text>
            ) : null}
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
