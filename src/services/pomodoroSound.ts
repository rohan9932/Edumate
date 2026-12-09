import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

const POMODORO_SOUND_ASSET = require('../../assets/sounds/pomodoro.wav') as number;

let player: AudioPlayer | null = null;

/** Plays the bundled Pomodoro completion chime on loop until stopped by user action. */
export async function playPomodoroCompletionSound(): Promise<void> {
  // On Android, pomodoro_alert_v5 uses AndroidAudioUsage.ALARM so Alarm volume controls the sound.
  if (Platform.OS === 'android') return;
  try {
    await setAudioModeAsync({ playsInSilentMode: false });
    if (!player) {
      player = createAudioPlayer(POMODORO_SOUND_ASSET);
    } else {
      await player.seekTo(0);
    }
    player.loop = true;
    player.play();
  } catch {
    // Best-effort foreground audio playback; notification channel handles background alerts.
  }
}

/** Stops the looping Pomodoro completion chime and rewinds it for the next phase. */
export async function stopPomodoroCompletionSound(): Promise<void> {
  if (!player) return;
  try {
    player.loop = false;
    player.pause();
    await player.seekTo(0);
  } catch {
    // Ignore audio teardown errors on unsupported/unmounted targets.
  }
}
