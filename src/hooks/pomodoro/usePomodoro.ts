import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';
import { AppState } from 'react-native';

import {
  ensurePomodoroRow,
  getActivePomodoroOsNotificationId,
  markPomodoroNotificationCancelled,
  pomodoroStateQuery,
  savePomodoroNotificationRow,
  savePomodoroState,
  updatePomodoroDurations,
} from '@/db/repositories/pomodoro';
import {
  computeRemainingMs,
  DEFAULT_POMODORO_DURATIONS,
  formatCountdown,
  getNextPhaseAndRound,
  getPhaseDurationMs,
  getPhaseLabel,
  type PomodoroDurations,
  type PomodoroPhase,
  type PomodoroSnapshot,
} from '@/lib/pomodoro';
import { triggerLightHaptic, triggerTimerEndVibration } from '@/services/haptics';
import { playPomodoroCompletionSound, stopPomodoroCompletionSound } from '@/services/pomodoroSound';
import {
  cancelLocalNotification,
  ensureNotificationPermission,
  registerNotificationChannels,
  scheduleLocalNotification,
  triggerImmediateNotification,
} from '@/services/notifications';

const DEFAULT_SNAPSHOT: PomodoroSnapshot = {
  ...DEFAULT_POMODORO_DURATIONS,
  phase: 'focus',
  status: 'idle',
  round: 1,
  phaseEndAt: null,
  remainingMs: null,
};

async function cancelActivePomodoroAlert() {
  const osId = getActivePomodoroOsNotificationId();
  await cancelLocalNotification(osId);
  markPomodoroNotificationCancelled();
}

async function schedulePhaseEndAlert(phase: PomodoroPhase, fireAtMs: number) {
  await registerNotificationChannels();
  const { granted } = await ensureNotificationPermission();
  if (!granted) return;

  const title = phase === 'focus' ? 'Focus Complete' : 'Break Complete';
  const body = 'Tap to start next phase.';
  const osId = await scheduleLocalNotification({
    title,
    body,
    fireAtMs,
    channelId: 'pomodoro',
    data: { type: 'pomodoro' },
  });
  savePomodoroNotificationRow(title, body, fireAtMs, osId);
}

/** Provides persistent timestamp-based Pomodoro timer state, shrinking-ring ratio, and controls. */
export function usePomodoro() {
  const { data } = useLiveQuery(pomodoroStateQuery());
  const snapshot: PomodoroSnapshot = data[0] ?? DEFAULT_SNAPSHOT;
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  React.useEffect(() => {
    ensurePomodoroRow();
  }, []);

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNowMs(Date.now());
      }
    });
    return () => sub.remove();
  }, []);

  React.useEffect(() => {
    if (snapshot.status !== 'running') return;
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => clearInterval(id);
  }, [snapshot.status]);

  const remainingMs = computeRemainingMs(snapshot, nowMs);
  const totalPhaseMs = getPhaseDurationMs(snapshot.phase, snapshot);

  React.useEffect(() => {
    if (snapshot.status === 'running' && snapshot.phaseEndAt !== null && nowMs >= snapshot.phaseEndAt) {
      const expiredRecently = nowMs - snapshot.phaseEndAt < 3_000;
      const endedPhase = snapshot.phase;
      savePomodoroState({
        status: 'waiting_next',
        phaseEndAt: null,
        remainingMs: 0,
      });
      void cancelActivePomodoroAlert();
      if (expiredRecently) {
        triggerTimerEndVibration();
        void playPomodoroCompletionSound();
        void registerNotificationChannels().then(() =>
          triggerImmediateNotification({
            title: endedPhase === 'focus' ? 'Focus Complete' : 'Break Complete',
            body: 'Tap to start next phase.',
            channelId: 'pomodoro',
            data: { type: 'pomodoro' },
          })
        );
      }
    }
  }, [snapshot.status, snapshot.phaseEndAt, snapshot.phase, nowMs]);

  const startOrResume = React.useCallback(async () => {
    const currentNow = Date.now();
    const currentRemaining = computeRemainingMs(snapshot, currentNow);
    const targetRemaining = currentRemaining > 0 ? currentRemaining : totalPhaseMs;
    const phaseEndAt = currentNow + targetRemaining;

    savePomodoroState({
      status: 'running',
      phaseEndAt,
      remainingMs: null,
    });
    setNowMs(currentNow);
    void triggerLightHaptic();
    void stopPomodoroCompletionSound();
    await cancelActivePomodoroAlert();
    await schedulePhaseEndAlert(snapshot.phase, phaseEndAt);
  }, [snapshot, totalPhaseMs]);

  const pause = React.useCallback(async () => {
    if (snapshot.status !== 'running' || snapshot.phaseEndAt === null) return;
    const currentNow = Date.now();
    const left = Math.max(0, snapshot.phaseEndAt - currentNow);
    savePomodoroState({
      status: 'paused',
      phaseEndAt: null,
      remainingMs: left,
    });
    setNowMs(currentNow);
    void triggerLightHaptic();
    await cancelActivePomodoroAlert();
  }, [snapshot.status, snapshot.phaseEndAt]);

  const reset = React.useCallback(async () => {
    savePomodoroState({
      status: 'idle',
      phaseEndAt: null,
      remainingMs: null,
    });
    setNowMs(Date.now());
    void triggerLightHaptic();
    void stopPomodoroCompletionSound();
    await cancelActivePomodoroAlert();
  }, []);

  const resetSession = React.useCallback(async () => {
    savePomodoroState({
      phase: 'focus',
      round: 1,
      status: 'idle',
      phaseEndAt: null,
      remainingMs: null,
    });
    setNowMs(Date.now());
    void triggerLightHaptic();
    void stopPomodoroCompletionSound();
    await cancelActivePomodoroAlert();
  }, []);

  const startNextPhase = React.useCallback(async () => {
    const next = getNextPhaseAndRound(
      snapshot.phase,
      snapshot.round,
      snapshot.roundsBeforeLong
    );
    const nextDurationMs = getPhaseDurationMs(next.phase, snapshot);
    const currentNow = Date.now();
    const phaseEndAt = currentNow + nextDurationMs;

    savePomodoroState({
      phase: next.phase,
      round: next.round,
      status: 'running',
      phaseEndAt,
      remainingMs: null,
    });
    setNowMs(currentNow);
    void triggerLightHaptic();
    void stopPomodoroCompletionSound();
    await cancelActivePomodoroAlert();
    await schedulePhaseEndAlert(next.phase, phaseEndAt);
  }, [snapshot]);

  const selectPhase = React.useCallback(
    async (phase: PomodoroPhase) => {
      if (snapshot.status === 'running') return;
      savePomodoroState({
        phase,
        status: 'idle',
        phaseEndAt: null,
        remainingMs: null,
      });
      setNowMs(Date.now());
      void triggerLightHaptic();
      void stopPomodoroCompletionSound();
      await cancelActivePomodoroAlert();
    },
    [snapshot.status]
  );

  const setDurations = React.useCallback(
    (patch: Partial<PomodoroDurations>) => {
      if (snapshot.status === 'running') return;
      updatePomodoroDurations(patch);
      if (snapshot.status === 'paused' || snapshot.status === 'waiting_next') {
        savePomodoroState({ status: 'idle', phaseEndAt: null, remainingMs: null });
      }
      setNowMs(Date.now());
      void triggerLightHaptic();
    },
    [snapshot.status]
  );

  const nextPhase = getNextPhaseAndRound(
    snapshot.phase,
    snapshot.round,
    snapshot.roundsBeforeLong
  );

  return {
    snapshot,
    remainingMs,
    totalPhaseMs,
    countdownLabel: formatCountdown(remainingMs),
    phaseLabel: getPhaseLabel(snapshot.phase),
    nextPhaseLabel: getPhaseLabel(nextPhase.phase),
    startOrResume,
    pause,
    reset,
    resetSession,
    startNextPhase,
    selectPhase,
    setDurations,
  };
}
