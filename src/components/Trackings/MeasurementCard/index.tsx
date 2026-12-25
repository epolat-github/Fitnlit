import Feather from "@expo/vector-icons/Feather";
import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";
import { MeasurementKey } from "../../../types/trackings.type";
import {
  formatChange,
  formatNumber,
  MEASUREMENTS,
} from "../../../utils/tracking";
import ScalePressable from "../../ScalePressable";
import Sparkline from "../Sparkline";

interface MeasurementCardProps {
  measurement: MeasurementKey;
  /** The oldest first, empty when it was never entered. */
  history: number[];
  /** Draws the line again when it changes, see Sparkline. */
  playKey?: number;
  lineDelay?: number;
  onPress: () => void;
}

const MeasurementCard: React.FC<MeasurementCardProps> = ({
  measurement,
  history,
  playKey,
  lineDelay,
  onPress,
}) => {
  const { label, unit } = MEASUREMENTS[measurement];
  const latest = history.at(-1);

  return (
    <ScalePressable onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <View style={styles.title}>
          <Text style={styles.label}>{label}</Text>
          {latest !== undefined && (
            <Feather name="chevron-right" size={16} color="#62606E" />
          )}
        </View>
        {latest !== undefined && history.length > 1 && (
          <Text style={styles.change}>
            {formatChange(unit, history[0], latest)}
          </Text>
        )}
      </View>

      {latest === undefined ? (
        <View style={styles.title}>
          <Feather name="plus" size={18} color={colors.primary} />
          <Text style={styles.addText}>Ekle</Text>
        </View>
      ) : (
        <View style={styles.row}>
          <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
            {formatNumber(latest)}
            <Text style={styles.unit}> {unit}</Text>
          </Text>
          <View style={styles.chart}>
            <Sparkline
              values={history}
              width={64}
              height={44}
              color={colors.secondary}
              dotColor={colors.primary}
              playKey={playKey}
              delay={lineDelay}
            />
          </View>
        </View>
      )}
    </ScalePressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    height: 106,
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#F5F3FC",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: spacing.tiny,
  },
  title: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  change: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  value: {
    flexShrink: 1,
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },
  // the room the pulse needs around the line
  chart: {
    marginRight: -5,
    marginBottom: -5,
  },
  unit: {
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: 0,
    color: "#62606E",
  },
  addText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
});

export default MeasurementCard;
