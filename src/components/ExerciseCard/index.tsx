import Feather from "@expo/vector-icons/Feather";
import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../theme";
import ScalePressable from "../ScalePressable";

interface ExerciseCardType {
  onPress: () => void;
  name: string;
  description?: string | null;
  /** Sets and repeats. */
  note?: string | null;
  equipments: string[];
  /** Its place in the day, starting from 1. */
  order?: number;
  isDone?: boolean;
}

const ExerciseCard: React.FC<ExerciseCardType> = (props) => {
  const { onPress, name, description, note, equipments, order, isDone } = props;

  return (
    <ScalePressable onPress={onPress} style={styles.card}>
      {order !== undefined && (
        <View
          style={[styles.order, isDone && styles.orderDone]}
          accessible
          accessibilityLabel={isDone ? "Yapıldı" : `${order}. egzersiz`}
        >
          {isDone ? (
            <Feather name="check" size={16} color="#fff" />
          ) : (
            <Text style={styles.orderText}>{order}</Text>
          )}
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.titles}>
          <Text style={styles.name}>{name}</Text>
          {!!note && <Text style={styles.note}>{note}</Text>}
        </View>

        {!!description && <Text style={styles.description}>{description}</Text>}

        {equipments.length > 0 && (
          <Text style={styles.equipments}>{equipments.join(" · ")}</Text>
        )}
      </View>

      <Feather
        name="chevron-right"
        size={20}
        color={colors.textMuted}
        style={styles.chevron}
      />
    </ScalePressable>
  );
};

export default ExerciseCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: spacing.medium,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
  },
  order: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tint,
  },
  orderDone: {
    backgroundColor: colors.primary,
  },
  orderText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  content: {
    flex: 1,
    gap: spacing.small,
  },
  titles: {
    gap: 2,
  },
  name: {
    fontSize: 17,
    lineHeight: 26,
    fontWeight: "600",
    color: colors.text,
  },
  note: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  equipments: {
    fontSize: 13,
    color: colors.textMuted,
  },
  chevron: {
    alignSelf: "center",
  },
});
