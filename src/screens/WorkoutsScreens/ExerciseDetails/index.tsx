import Feather from "@expo/vector-icons/Feather";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useRef } from "react";
import {
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated from "react-native-reanimated";

import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import ScalePressable from "../../../components/ScalePressable";
import EquipmentList from "../../../components/Workouts/EquipmentList";
import ExerciseHero from "../../../components/Workouts/ExerciseHero";
import WorkTiles from "../../../components/Workouts/WorkTiles";
import useContentSlide from "../../../hooks/useContentSlide";
import useHiddenBottomEdge from "../../../hooks/useHiddenBottomEdge";
import {
  WorkoutsStackNavigationRouteProp,
  WorkoutsStackNavigationType,
} from "../../../navigation/WorkoutsStackNavigator";
import { useWorkoutDay } from "../../../queries/workoutPlan";
import { colors, spacing } from "../../../theme";
import { getWorkText, hasWorkFields } from "../../../utils/workouts";

const ExerciseDetails = () => {
  const navigation =
    useNavigation<WorkoutsStackNavigationType<"ExerciseDetails">>();
  const {
    params: { dayName, date, index },
  } = useRoute<WorkoutsStackNavigationRouteProp<"ExerciseDetails">>();

  const day = useWorkoutDay(date);
  const { slide, contentStyle } = useContentSlide();
  const scroll = useRef<ScrollViewInstance>(null);

  useHiddenBottomEdge();

  const exercises = day?.boughtProgramDetailDTOs ?? [];
  const exercise = exercises[index];
  const nextExercise = exercises[index + 1];

  // the week or the program has changed while the screen was open
  if (!exercise) {
    return (
      <View style={styles.missing}>
        <FocusAwareStatusBar style="dark" />
        <Text style={styles.missingText}>
          Bu egzersiz artık programınızda değil
        </Text>
      </View>
    );
  }

  // in its place and not as a new screen: back leads to the day
  const showNext = () =>
    slide(1, () => {
      scroll.current?.scrollTo({ y: 0, animated: false });
      navigation.setParams({ index: index + 1 });
    });

  const nextWork = nextExercise && getWorkText(nextExercise);

  return (
    <View style={styles.page}>
      <FocusAwareStatusBar style="light" />

      <ExerciseHero exercise={exercise} />

      <View style={styles.panel}>
        <ScrollView
          ref={scroll}
          contentInsetAdjustmentBehavior="always"
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.sections, contentStyle]}>
            <View style={styles.titles}>
              <Text style={styles.place}>
                {dayName} · {index + 1} / {exercises.length}
              </Text>
              <Text style={styles.name}>{exercise.exersiceName}</Text>
              {hasWorkFields(exercise) && !!exercise.note && (
                <Text style={styles.note}>{exercise.note}</Text>
              )}
            </View>

            <WorkTiles exercise={exercise} />

            {!!exercise.description && (
              <View style={styles.card}>
                <Text style={styles.heading}>Nasıl yapılır?</Text>
                <Text style={styles.description}>{exercise.description}</Text>
              </View>
            )}

            {exercise.exersiceEquipments.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.heading}>Ekipmanlar</Text>
                <EquipmentList equipments={exercise.exersiceEquipments} />
              </View>
            )}

            {nextExercise && (
              <ScalePressable
                onPress={showNext}
                style={[styles.card, styles.next]}
              >
                <View style={styles.nextTexts}>
                  <Text style={styles.nextLabel}>Sıradaki egzersiz</Text>
                  <Text style={styles.nextName}>
                    {nextExercise.exersiceName}
                  </Text>
                  {!!nextWork && (
                    <Text style={styles.nextWork}>{nextWork}</Text>
                  )}
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color={colors.textMuted}
                />
              </ScalePressable>
            )}
          </Animated.View>
        </ScrollView>
      </View>
    </View>
  );
};

export default ExerciseDetails;

const PANEL_RADIUS = 24;

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  // its round corners lie on the video
  panel: {
    flex: 1,
    marginTop: -PANEL_RADIUS,
    backgroundColor: colors.background,
    borderTopLeftRadius: PANEL_RADIUS,
    borderTopRightRadius: PANEL_RADIUS,
    overflow: "hidden",
  },
  content: {
    paddingHorizontal: spacing.medium,
    paddingTop: spacing.large,
    paddingBottom: spacing.large,
  },
  sections: {
    gap: spacing.medium,
  },
  titles: {
    gap: 2,
    paddingHorizontal: spacing.tiny,
    paddingBottom: spacing.tiny,
  },
  place: {
    fontSize: 14,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  name: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "700",
    color: colors.text,
  },
  note: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  card: {
    gap: spacing.small,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
  },
  heading: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  next: {
    flexDirection: "row",
    alignItems: "center",
  },
  nextTexts: {
    flex: 1,
    gap: 2,
  },
  nextLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  nextName: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
  },
  nextWork: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  missing: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.large,
  },
  missingText: {
    textAlign: "center",
    color: colors.textMuted,
  },
});
