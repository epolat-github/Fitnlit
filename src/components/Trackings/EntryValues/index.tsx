import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";
import { MeasurementKey } from "../../../types/trackings.type";
import {
  formatChange,
  formatNumber,
  formatShortEntryDate,
  MEASUREMENTS,
} from "../../../utils/tracking";

const CARDS: MeasurementKey[] = ["WAIST", "CHEST", "HIPS", "ARM", "TIGHT"];

interface EntryValuesProps {
  /** Only the measurements of that day. */
  values: Partial<Record<MeasurementKey, number>>;
  /** The last weight before that day. */
  previousWeight?: { value: number; date: string };
}

/** What was measured on one day. */
const EntryValues: React.FC<EntryValuesProps> = ({
  values,
  previousWeight,
}) => {
  const weight = values.WEIGHT;
  const measured = CARDS.filter((key) => values[key] !== undefined);
  const missing = CARDS.filter((key) => values[key] === undefined);

  return (
    <View style={styles.container}>
      {weight !== undefined && (
        <View style={styles.weightCard}>
          <LinearGradient
            colors={["#7C4DFF", colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View>
            <Text style={styles.weightLabel}>Kilo</Text>
            <Text style={styles.weight}>
              {formatNumber(weight)}
              <Text style={styles.weightUnit}> kg</Text>
            </Text>
          </View>

          <View style={styles.change}>
            <Text style={styles.changeValue}>
              {previousWeight === undefined
                ? "İlk kayıt"
                : formatChange("kg", previousWeight.value, weight)}
            </Text>
            {previousWeight !== undefined && (
              <Text style={styles.changeLabel}>
                {formatShortEntryDate(previousWeight.date)} ·{" "}
                {formatNumber(previousWeight.value)} kg
              </Text>
            )}
          </View>
        </View>
      )}

      {measured.length > 0 && (
        <View style={styles.cards}>
          {measured.map((key) => (
            <View key={key} style={styles.card}>
              <Text style={styles.label}>{MEASUREMENTS[key].label}</Text>
              <Text style={styles.value}>
                {formatNumber(values[key] as number)}
                <Text style={styles.unit}> {MEASUREMENTS[key].unit}</Text>
              </Text>
            </View>
          ))}
        </View>
      )}

      {missing.length > 0 && (
        <Text style={styles.missing}>
          {measured.length === 0
            ? "O gün başka ölçü girilmemiş."
            : `Girilmeyenler: ${missing
                .map((key) => MEASUREMENTS[key].label)
                .join(", ")}`}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.medium,
  },
  weightCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
    overflow: "hidden",
  },
  weightLabel: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  weight: {
    color: "#fff",
    fontSize: 48,
    fontWeight: "700",
    letterSpacing: -1.4,
    fontVariant: ["tabular-nums"],
  },
  weightUnit: {
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: 0,
  },
  change: {
    alignItems: "flex-end",
    gap: 2,
  },
  changeValue: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  changeLabel: {
    color: "#fff",
    fontSize: 13,
  },
  cards: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.medium,
  },
  // two in a row, a single last one fills its row
  card: {
    flexGrow: 1,
    flexBasis: "40%",
    gap: spacing.tiny,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#fff",
    // a thin one for the edge and a wide, soft one for the depth
    boxShadow:
      "0px 0px 2px rgba(36, 16, 92, 0.10), 0px 6px 18px rgba(36, 16, 92, 0.09)",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  value: {
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },
  unit: {
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: 0,
    color: "#62606E",
  },
  missing: {
    fontSize: 14,
    color: "#62606E",
  },
});

export default EntryValues;
