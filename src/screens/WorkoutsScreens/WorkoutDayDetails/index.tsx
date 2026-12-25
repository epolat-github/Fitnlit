import Feather from "@expo/vector-icons/Feather";
import { useNavigation, useRoute } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import Button from "../../../components/Button";
import ExerciseCard from "../../../components/ExerciseCard";
import EquipmentList from "../../../components/Workouts/EquipmentList";
import WorkoutProgress from "../../../components/Workouts/WorkoutProgress";
import useFinishWorkout from "../../../hooks/useFinishWorkout";
import useHiddenBottomEdge from "../../../hooks/useHiddenBottomEdge";
import {
  WorkoutsStackNavigationRouteProp,
  WorkoutsStackNavigationType,
} from "../../../navigation/WorkoutsStackNavigator";
import { useWorkoutDay } from "../../../queries/workoutPlan";
import { colors, spacing } from "../../../theme";
import {
  formatRest,
  getDoneCount,
  getWorkText,
  isExerciseDone,
} from "../../../utils/workouts";

const WorkoutDayDetails = () => {
  const navigation =
    useNavigation<WorkoutsStackNavigationType<"WorkoutDayDetails">>();
  const {
    params: { dayName, date },
  } = useRoute<WorkoutsStackNavigationRouteProp<"WorkoutDayDetails">>();

  const day = useWorkoutDay(date);
  const { confirmFinish, isPending } = useFinishWorkout();

  useHiddenBottomEdge();

  useEffect(() => {
    navigation.setOptions({
      title: dayName,
    });
  }, [dayName, navigation]);

  // the week or the program has changed while the screen was open
  if (!day) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text style={{ color: "gray", textAlign: "center" }}>
          Bu gün artık programınızda değil
        </Text>
      </View>
    );
  }

  const exercises = day.boughtProgramDetailDTOs;
  const equipments = [
    ...new Set(exercises.flatMap((exercise) => exercise.exersiceEquipments)),
  ];

  const doneCount = getDoneCount(day);
  // only the workout of today can be done
  const isActive = day.isToday && !day.isCompleted;

  const getStartText = () => {
    if (!isActive) return "Egzersizleri İzle";

    return doneCount > 0 ? "Antrenmana Devam Et" : "Antrenmana Başla";
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="always"
      style={styles.page}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar style="dark" />

      <View style={styles.overview}>
        <View style={styles.header}>
          <Text style={styles.title}>{exercises.length} egzersiz</Text>
          {doneCount > 0 && (
            <Text style={styles.progressText}>
              {day.isCompleted
                ? "Tamamlandı"
                : `${doneCount} / ${exercises.length} yapıldı`}
            </Text>
          )}
        </View>

        {(day.isToday || doneCount > 0) && (
          <WorkoutProgress total={exercises.length} doneCount={doneCount} />
        )}

        {equipments.length > 0 && (
          <View style={styles.equipments}>
            <Text style={styles.label}>Gerekli ekipmanlar</Text>
            <EquipmentList equipments={equipments} />
          </View>
        )}

        <Button
          text={getStartText()}
          textStyle={isActive ? styles.buttonText : styles.quietButtonText}
          containerStyle={isActive ? undefined : styles.quietButton}
          onPress={() => navigation.navigate("WorkoutHelper", { date })}
        />
      </View>

      <View>
        {exercises.map((exercise, index) => (
          <View key={`exercise-${index}`}>
            <ExerciseCard
              onPress={() =>
                navigation.navigate("ExerciseDetails", { dayName, date, index })
              }
              order={index + 1}
              name={exercise.exersiceName}
              description={exercise.description}
              note={getWorkText(exercise)}
              equipments={exercise.exersiceEquipments}
              isDone={isExerciseDone(day, index)}
            />

            {index < exercises.length - 1 && (
              <View style={styles.rest}>
                {exercise.rest > 0 && (
                  <>
                    <Feather name="clock" size={14} color={colors.textMuted} />
                    <Text style={styles.restText}>
                      {formatRest(exercise.rest)}
                    </Text>
                  </>
                )}
              </View>
            )}
          </View>
        ))}
      </View>

      {/* for a workout that was done without the player */}
      {isActive && (
        <Button
          text="Günü Tamamla"
          textStyle={styles.quietButtonText}
          containerStyle={styles.quietButton}
          isLoading={isPending}
          onPress={() => confirmFinish(date)}
        />
      )}
    </ScrollView>
  );
};

export default WorkoutDayDetails;

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.background,
  },
  content: {
    gap: spacing.large,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.medium,
  },
  overview: {
    gap: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  equipments: {
    gap: spacing.small,
  },
  label: {
    fontSize: 14,
    color: colors.textMuted,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  quietButton: {
    backgroundColor: colors.tint,
  },
  quietButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  rest: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: spacing.medium,
    paddingVertical: spacing.medium,
  },
  restText: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
