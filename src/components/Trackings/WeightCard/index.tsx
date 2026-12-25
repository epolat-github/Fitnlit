import Feather from "@expo/vector-icons/Feather";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";
import { TrackingEntry } from "../../../types/trackings.type";
import {
  formatChange,
  formatNumber,
  formatShortEntryDate,
  parseMeasurement,
} from "../../../utils/tracking";
import ScalePressable from "../../ScalePressable";
import Sparkline from "../Sparkline";

interface WeightCardProps {
  /** The newest first, empty when the weight was never entered. */
  entries: TrackingEntry[];
  /** Draws the line again when it changes, see Sparkline. */
  playKey?: number;
  lineDelay?: number;
  /** See ScalePressable. */
  nudgeDelay?: number;
  onPress: () => void;
}

const CHART_HEIGHT = 72;
/** The dates below the line, with the space around them. */
const FOOTER_HEIGHT = 28;

const WeightCard: React.FC<WeightCardProps> = ({
  entries,
  playKey,
  lineDelay,
  nudgeDelay,
  onPress,
}) => {
  const [width, setWidth] = useState(0);

  // the oldest first, like the line
  const records = entries
    .flatMap(({ date, weight }) => {
      const value = parseMeasurement(weight);

      return value ? [{ date, value }] : [];
    })
    .reverse();
  const history = records.map(({ value }) => value);

  const first = records[0];
  const last = records.at(-1);
  const latest = last?.value;

  return (
    <ScalePressable
      onPress={onPress}
      nudgeDelay={nudgeDelay}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={styles.card}
    >
      <LinearGradient
        colors={["#7C4DFF", colors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <View>
          <View style={styles.title}>
            <Text style={styles.label}>Kilo</Text>
            {latest !== undefined && (
              <Feather name="chevron-right" size={17} color="#fff" />
            )}
          </View>
          {latest === undefined ? (
            <View style={styles.add}>
              <Feather name="plus" size={22} color="#fff" />
              <Text style={styles.addText}>Ekle</Text>
            </View>
          ) : (
            <Text style={styles.value}>
              {formatNumber(latest)}
              <Text style={styles.unit}> kg</Text>
            </Text>
          )}
        </View>

        {latest !== undefined && (
          <View style={styles.change}>
            <Text style={styles.changeValue}>
              {history.length > 1
                ? formatChange("kg", history[0], latest)
                : "İlk kayıt"}
            </Text>
            {history.length > 1 && (
              <Text style={styles.changeLabel}>
                Son kayıttan beri{"\n"}
                {formatChange("kg", history[history.length - 2], latest)}
              </Text>
            )}
          </View>
        )}
      </View>

      <View style={styles.chart}>
        {history.length === 1 && (
          <Text style={styles.hint}>
            Bir kayıt daha ekleyin, değişiminiz burada çizilsin.
          </Text>
        )}
        {width > 0 && (
          <Sparkline
            values={history}
            width={width - spacing.tiny}
            height={CHART_HEIGHT}
            color="#fff"
            dotColor="#fff"
            strokeWidth={3}
            dotRadius={6}
            isFilled
            playKey={playKey}
            delay={lineDelay}
          />
        )}
      </View>

      <View style={styles.footer}>
        {first && last && records.length > 1 && (
          <>
            <Text style={styles.footerText}>
              {formatShortEntryDate(first.date)} · {formatNumber(first.value)}{" "}
              kg
            </Text>
            <Text style={styles.footerText}>
              {formatShortEntryDate(last.date)} · {formatNumber(last.value)} kg
            </Text>
          </>
        )}
      </View>
    </ScalePressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 18,
    paddingHorizontal: 18,
  },
  title: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  label: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  value: {
    color: "#fff",
    fontSize: 48,
    fontWeight: "700",
    letterSpacing: -1.4,
    fontVariant: ["tabular-nums"],
  },
  unit: {
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: 0,
  },
  add: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.tiny,
    marginTop: spacing.small,
  },
  addText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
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
    lineHeight: 17,
    textAlign: "right",
  },
  chart: {
    height: CHART_HEIGHT,
  },
  hint: {
    color: "#fff",
    fontSize: 14,
    lineHeight: 20,
    paddingTop: spacing.medium,
    paddingHorizontal: 18,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    height: FOOTER_HEIGHT,
    paddingTop: 2,
    paddingHorizontal: 18,
  },
  footerText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "500",
  },
});

export default WeightCard;
