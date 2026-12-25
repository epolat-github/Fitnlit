import Feather from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import { LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { WorkoutsStackNavigationType } from "../../../../navigation/WorkoutsStackNavigator";
import { colors, spacing } from "../../../../theme";
import { WorkoutDay } from "../../../../types/workouts.type";
import { getDoneCount, isExerciseDone } from "../../../../utils/workouts";
import ScalePressable from "../../../ScalePressable";

interface ExerciseItemType {
  onPress: () => unknown;
  name: string;
  isDone: boolean;
}

const ExerciseItem: React.FC<ExerciseItemType> = ({
  name,
  isDone,
  onPress,
}) => (
  <ScalePressable onPress={onPress} hitSlop={EXERCISE_GAP / 2}>
    <View style={[styles.exercise, isDone && styles.exerciseDone]}>
      {isDone && <Feather name="check" size={14} color={colors.primary} />}
      <Text style={[styles.exerciseName, isDone && styles.exerciseNameDone]}>
        {name}
      </Text>
    </View>
  </ScalePressable>
);

interface DayItemType {
  name: string;
  index: number;
  day: WorkoutDay;
  /** Chosen in the week above the list. */
  isSelected: boolean;
  onDayLayout: (index: number, yPosition: number) => void;
}

const DayItem: React.FC<DayItemType> = (props) => {
  const { name, index, day, isSelected, onDayLayout } = props;

  const navigation = useNavigation<WorkoutsStackNavigationType<"Workouts">>();

  const exercises = day.boughtProgramDetailDTOs;
  const isEmpty = exercises.length === 0;
  const doneCount = getDoneCount(day);

  const getSummary = () => {
    if (day.programDay === null) return "Program başlamamıştı";
    if (isEmpty) return "Dinlenme günü";
    if (day.isCompleted) return "Tamamlandı";

    return doneCount > 0
      ? `${doneCount} / ${exercises.length} yapıldı`
      : `${exercises.length} egzersiz`;
  };

  const onLayout = (event: LayoutChangeEvent) => {
    onDayLayout(index, event.nativeEvent.layout.y);
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50)}
      style={styles.container}
      onLayout={onLayout}
    >
      <ScalePressable
        disabled={isEmpty}
        accessibilityRole={isEmpty ? "none" : "button"}
        accessibilityState={{ selected: isSelected }}
        onPress={() =>
          navigation.navigate("WorkoutDayDetails", {
            dayName: name,
            date: day.date,
          })
        }
        style={[styles.card, isSelected && styles.cardSelected]}
      >
        <View style={styles.header}>
          <View style={styles.title}>
            <Text style={styles.name}>{name}</Text>
            {day.isToday && <Text style={styles.badge}>Bugün</Text>}
          </View>

          <View style={styles.summary}>
            {day.isCompleted && (
              <Feather name="check-circle" size={16} color={colors.primary} />
            )}
            <Text
              style={[
                styles.summaryText,
                day.isCompleted && styles.summaryTextDone,
              ]}
            >
              {getSummary()}
            </Text>
            {!isEmpty && (
              <Feather
                name="chevron-right"
                size={20}
                color={colors.textMuted}
                // the icon has empty space around it
                style={styles.chevron}
              />
            )}
          </View>
        </View>

        {!isEmpty && (
          <View style={styles.exercises}>
            {exercises.map((exercise, exerciseIndex) => (
              <ExerciseItem
                key={`exercise-item-${exerciseIndex}`}
                name={exercise.exersiceName}
                isDone={isExerciseDone(day, exerciseIndex)}
                onPress={() =>
                  navigation.navigate("ExerciseDetails", { exercise })
                }
              />
            ))}
          </View>
        )}
      </ScalePressable>
    </Animated.View>
  );
};

export default DayItem;

const EXERCISE_GAP = spacing.small;

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  card: {
    padding: 16,
    gap: spacing.medium,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  cardSelected: {
    borderColor: colors.secondary,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.small,
  },
  title: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.small,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  badge: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
    backgroundColor: colors.tint,
    paddingHorizontal: spacing.small,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: "hidden",
  },
  summary: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.tiny,
  },
  chevron: {
    marginRight: -5,
  },
  summaryText: {
    flexShrink: 1,
    fontSize: 14,
    color: colors.textMuted,
  },
  summaryTextDone: {
    fontWeight: "600",
    color: colors.primary,
  },
  exercises: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: EXERCISE_GAP,
  },
  exercise: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.tiny,
    minHeight: 36,
    paddingHorizontal: spacing.medium,
    backgroundColor: "#F3F2F7",
    borderRadius: 10,
  },
  exerciseDone: {
    backgroundColor: colors.tint,
  },
  exerciseName: {
    fontSize: 14,
    color: colors.text,
  },
  exerciseNameDone: {
    color: colors.primary,
  },
});
