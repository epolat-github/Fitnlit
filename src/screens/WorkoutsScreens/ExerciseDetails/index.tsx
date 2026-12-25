import Feather from "@expo/vector-icons/Feather";
import { useRoute } from "@react-navigation/native";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import EquipmentList from "../../../components/Workouts/EquipmentList";
import ExerciseVideo from "../../../components/Workouts/ExerciseVideo";
import useExercisePlayer from "../../../hooks/useExercisePlayer";
import { WorkoutsStackNavigationRouteProp } from "../../../navigation/WorkoutsStackNavigator";
import { colors, spacing } from "../../../theme";
import { formatRest } from "../../../utils/workouts";

const ExerciseDetails = () => {
  const {
    params: { exercise },
  } = useRoute<WorkoutsStackNavigationRouteProp<"ExerciseDetails">>();

  const { video, player } = useExercisePlayer(exercise);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="always"
      contentContainerStyle={styles.page}
    >
      <FocusAwareStatusBar style="dark" />

      <ExerciseVideo
        video={video}
        player={player}
        hasVideo={!!exercise.fileName}
      />

      <View style={styles.content}>
        <View style={styles.titles}>
          <Text style={styles.name}>{exercise.exersiceName}</Text>
          {!!exercise.note && <Text style={styles.note}>{exercise.note}</Text>}
          {exercise.rest > 0 && (
            <View style={styles.rest}>
              <Feather name="clock" size={14} color={colors.textMuted} />
              <Text style={styles.restText}>{formatRest(exercise.rest)}</Text>
            </View>
          )}
        </View>

        {!!exercise.description && (
          <View style={styles.section}>
            <Text style={styles.heading}>Nasıl yapılır?</Text>
            <Text style={styles.description}>{exercise.description}</Text>
          </View>
        )}

        {exercise.exersiceEquipments.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.heading}>Ekipmanlar</Text>
            <EquipmentList equipments={exercise.exersiceEquipments} />
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default ExerciseDetails;

const styles = StyleSheet.create({
  page: {
    paddingBottom: spacing.large,
  },
  content: {
    gap: spacing.large,
    paddingHorizontal: spacing.medium,
    paddingTop: spacing.large,
  },
  titles: {
    gap: 6,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  note: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  rest: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  restText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  section: {
    gap: spacing.small,
  },
  heading: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
});
