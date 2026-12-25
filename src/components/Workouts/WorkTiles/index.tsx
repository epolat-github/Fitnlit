import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";
import { WorkoutExercise } from "../../../types/workouts.type";
import { formatDuration, hasWorkFields } from "../../../utils/workouts";

interface TileProps {
  value: string;
  label: string;
  /** A sentence instead of a number: smaller, and with more place. */
  isText?: boolean;
}

const Tile: React.FC<TileProps> = ({ value, label, isText }) => (
  <View
    style={[styles.tile, isText && styles.textTile]}
    accessible
    accessibilityLabel={`${value} ${label}`}
  >
    <Text
      style={[styles.value, isText && styles.textValue]}
      numberOfLines={isText ? 2 : 1}
      adjustsFontSizeToFit
      minimumFontScale={0.6}
    >
      {value}
    </Text>
    <Text style={styles.label}>{label}</Text>
  </View>
);

/** How much of an exercise is done, in numbers that can be read from afar. */
const WorkTiles: React.FC<{ exercise: WorkoutExercise }> = ({ exercise }) => {
  const { setCount, reps, durationSeconds, note, rest } = exercise;

  return (
    <View style={styles.tiles}>
      {!!setCount && <Tile value={String(setCount)} label="set" />}
      {!!reps && <Tile value={reps} label="tekrar" />}
      {!!durationSeconds && (
        <Tile value={formatDuration(durationSeconds)} label="süre" />
      )}
      {!hasWorkFields(exercise) && !!note && (
        <Tile value={note} label="hedef" isText />
      )}
      {rest > 0 && <Tile value={formatDuration(rest)} label="dinlenme" />}
    </View>
  );
};

export default WorkTiles;

const styles = StyleSheet.create({
  tiles: {
    flexDirection: "row",
    gap: spacing.small,
  },
  tile: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: spacing.small,
    paddingVertical: 14,
    backgroundColor: colors.tint,
    borderRadius: 16,
  },
  textTile: {
    flex: 2,
  },
  value: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "700",
    textAlign: "center",
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  textValue: {
    fontSize: 17,
    lineHeight: 22,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
