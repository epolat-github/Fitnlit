import { File, Paths } from "expo-file-system";

import { getExerciseVideo } from "../services/workouts.service";
import { WorkoutExercise } from "../types/workouts.type";

/**
 * Returns the address of the video on the phone. The API sends it as text and
 * the player cannot open that, so it is saved to the cache folder first. The
 * system empties that folder when the phone runs out of space.
 */
export const loadExerciseVideo = async (
  { exersiceId, fileName }: Pick<WorkoutExercise, "exersiceId" | "fileName">,
  token: string,
) => {
  if (!fileName) throw new Error("Bu egzersizin videosu yok.");

  const safeName = fileName.replace(/[^\w.-]/g, "_");
  const file = new File(Paths.cache, `exercise-${exersiceId}-${safeName}`);

  if (file.exists && file.size > 0) return file.uri;

  const { fileBase64 } = await getExerciseVideo(fileName, token);
  // comes with a "data:image/mp4;base64," prefix
  const content = fileBase64?.slice(fileBase64.indexOf(",") + 1);

  if (!content) throw new Error("Video yüklenemedi. Lütfen tekrar deneyin.");

  file.write(content, { encoding: "base64" });

  return file.uri;
};
