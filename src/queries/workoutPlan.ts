import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { HOME_KEY } from "./home";
import useSessionUser from "./useSessionUser";
import { completeWorkout, getWorkoutPlan } from "../services/workouts.service";
import {
  CompleteWorkoutRequest,
  WorkoutExercise,
  WorkoutPlanResponse,
} from "../types/workouts.type";
import { loadExerciseVideo } from "../utils/exerciseVideo";

export const WORKOUT_PLAN_KEY = "workoutPlan";

export const useWorkoutPlan = () => {
  const { token, userId } = useSessionUser();

  return useQuery({
    queryKey: [WORKOUT_PLAN_KEY, userId],
    queryFn: token ? () => getWorkoutPlan(token) : skipToken,
  });
};

/** One day of the week that is already loaded, with its latest progress. */
export const useWorkoutDay = (date: string) => {
  const { data } = useWorkoutPlan();

  return data?.userBoughtProgramResponseDTO.find((day) => day.date === date);
};

export const useCompleteWorkout = () => {
  const { token } = useSessionUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CompleteWorkoutRequest) =>
      completeWorkout(body, token as string),
    onSuccess: (_, { date, index }) => {
      queryClient.setQueriesData<WorkoutPlanResponse>(
        { queryKey: [WORKOUT_PLAN_KEY] },
        (plan) =>
          plan && {
            ...plan,
            userBoughtProgramResponseDTO: plan.userBoughtProgramResponseDTO.map(
              (day) => {
                if (day.date !== date) return day;
                if (index === 0) return { ...day, isCompleted: true };

                return {
                  ...day,
                  successExersiceIndex: Math.max(
                    day.successExersiceIndex,
                    index,
                  ),
                };
              },
            ),
          },
      );
    },
    // the server may have saved it before the answer was lost
    onError: () => {
      queryClient.invalidateQueries({ queryKey: [WORKOUT_PLAN_KEY] });
    },
    // Home shows the number of completed days
    onSettled: (_data, _error, { index }) => {
      if (index === 0) queryClient.invalidateQueries({ queryKey: [HOME_KEY] });
    },
  });
};

/** The address of the video on the phone, downloaded when it is not there. */
export const useExerciseVideo = (exercise?: WorkoutExercise) => {
  const { token } = useSessionUser();

  return useQuery({
    queryKey: ["exerciseVideo", exercise?.exersiceId, exercise?.fileName],
    queryFn:
      token && exercise?.fileName
        ? () => loadExerciseVideo(exercise, token)
        : skipToken,
    // a saved video also plays without internet
    networkMode: "always",
  });
};
