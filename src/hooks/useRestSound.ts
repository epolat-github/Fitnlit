import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { useCallback, useMemo } from "react";

/** The sound rises first, its two beats come this long after the start. */
export const REST_SOUND_BEATS_MS = [500, 640] as const;

/**
 * The sound for the end of a rest. Belongs to the screen and not to the timer:
 * it still plays when the timer is gone.
 */
const useRestSound = () => {
  const player = useAudioPlayer(
    require("../../assets/sounds/rest_over.wav"),
    // the video of the next exercise plays when the sound ends, and would stop
    // together with the audio session
    { keepAudioSessionActive: true },
  );

  const play = useCallback(async () => {
    try {
      // Every time, the video player changes it. Plays over the music of the
      // user, and not at all when the phone is silent.
      await setAudioModeAsync({
        playsInSilentMode: false,
        interruptionMode: "mixWithOthers",
      });
      await player.seekTo(0);
      player.play();
    } catch (error) {
      // the end of the rest can also be seen and felt
      console.warn("Rest sound error:", error);
    }
  }, [player]);

  const stop = useCallback(() => player.pause(), [player]);

  return useMemo(() => ({ play, stop }), [play, stop]);
};

export default useRestSound;
