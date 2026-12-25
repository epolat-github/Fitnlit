import { StyleSheet, View } from "react-native";

import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

/** The weight, the cards of the measurements and the photos under them. */
const EntryDetailsSkeleton = () => (
  <View style={styles.container}>
    <SkeletonLoader style={styles.weight} />

    {[0, 1].map((row) => (
      <View key={`row-${row}`} style={styles.row}>
        <SkeletonLoader style={styles.card} />
        <SkeletonLoader style={styles.card} />
      </View>
    ))}

    <SkeletonLoader style={styles.title} />
    <SkeletonLoader style={styles.photo} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.medium,
    padding: spacing.medium,
    overflow: "hidden",
  },
  weight: {
    height: 104,
    borderRadius: 16,
  },
  row: {
    flexDirection: "row",
    gap: spacing.medium,
  },
  card: {
    flex: 1,
    height: 78,
    borderRadius: 16,
  },
  title: {
    width: 180,
    height: 22,
    marginTop: spacing.medium,
    borderRadius: spacing.tiny,
  },
  photo: {
    width: "68%",
    aspectRatio: 3 / 4,
    borderRadius: 16,
  },
});

export default EntryDetailsSkeleton;
