import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const POMODORO_SOUND_ASSET = require('../../assets/sounds/pomodoro.wav') as number;

let player: AudioPlayer | null = null;

/** Plays the bundled Pomodoro completion chime in-app as a foreground fallback. */
export async function playPomodoroCompletionSound(): Promise<void> {
  try {
    await setAudioModeAsync({ playsInSilentMode: false });
    if (!player) {
      player = createAudioPlayer(POMODORO_SOUND_ASSET);
    } else {
      await player.seekTo(0);
    }
    player.play();
  } catch {
    // Best-effort foreground audio playback; notification channel handles background alerts.
  }
}
