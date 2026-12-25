import { StyleSheet, View } from "react-native";

import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

const CardSkeleton = () => (
  <View style={styles.card}>
    <View style={styles.spread}>
      <SkeletonLoader style={{ ...styles.line, width: 48, height: 14 }} />
      <SkeletonLoader style={{ ...styles.line, width: 44, height: 14 }} />
    </View>
    <View style={styles.spread}>
      <SkeletonLoader style={{ ...styles.line, width: 70, height: 26 }} />
      <SkeletonLoader style={{ ...styles.line, width: 50, height: 30 }} />
    </View>
  </View>
);

/** Same layout as Trackings: the weight, three rows of cards, the entries. */
const TrackingsSkeleton = () => (
  <View style={styles.container}>
    <View style={[styles.card, styles.weightCard]}>
      <View style={styles.spread}>
        <View style={{ gap: spacing.small }}>
          <SkeletonLoader style={{ ...styles.line, width: 40, height: 16 }} />
          <SkeletonLoader style={{ ...styles.line, width: 130, height: 44 }} />
        </View>
        <SkeletonLoader style={{ ...styles.line, width: 72, height: 22 }} />
      </View>
      <SkeletonLoader style={{ ...styles.line, height: 60 }} />
    </View>

    {[0, 1, 2].map((row) => (
      <View key={`row-${row}`} style={styles.row}>
        <CardSkeleton />
        <CardSkeleton />
      </View>
    ))}

    <View style={[styles.spread, styles.entries]}>
      <SkeletonLoader style={{ ...styles.line, width: 100, height: 20 }} />
      <SkeletonLoader style={{ ...styles.line, width: 40, height: 20 }} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    gap: spacing.medium,
    padding: spacing.medium,
  },
  row: {
    flexDirection: "row",
    gap: spacing.medium,
  },
  card: {
    flex: 1,
    height: 106,
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#F5F3FC",
  },
  weightCard: {
    flex: 0,
    height: 194,
    padding: 18,
  },
  spread: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  line: {
    borderRadius: 6,
    backgroundColor: "#DDD7F2",
  },
  entries: {
    alignItems: "center",
    height: 52,
  },
});

export default TrackingsSkeleton;
