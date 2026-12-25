import { useVideoPlayer } from "expo-video";

import { useExerciseVideo } from "../queries/workoutPlan";
import { WorkoutExercise } from "../types/workouts.type";

/** Plays the video of an exercise in a loop, as soon as it has been loaded. */
const useExercisePlayer = (exercise?: WorkoutExercise) => {
  const video = useExerciseVideo(exercise);

  const player = useVideoPlayer(
    video.data
      ? {
          uri: video.data,
          metadata: { title: exercise?.exersiceName, artist: "Fitnlit" },
        }
      : null,
    (player) => {
      player.loop = true;
      // the music of the user keeps playing
      player.audioMixingMode = "mixWithOthers";
      player.play();
    },
  );

  return { video, player };
};

export default useExercisePlayer;
