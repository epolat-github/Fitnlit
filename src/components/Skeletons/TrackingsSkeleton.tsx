import { ScrollView, View } from "react-native";

import MeasurementValuesSkeleton from "./MeasurementValuesSkeleton";
import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

const TrackingsSkeleton = () => (
  <ScrollView contentInsetAdjustmentBehavior="always" scrollEnabled={false}>
    <View
      style={{
        paddingHorizontal: spacing.medium,
        paddingVertical: spacing.large,
        gap: spacing.large,
      }}
    >
      {/* chart */}
      <SkeletonLoader style={{ height: 226, borderRadius: spacing.medium }} />

      <MeasurementValuesSkeleton />

      {/* button and tabs */}
      <SkeletonLoader style={{ height: 50, borderRadius: spacing.medium }} />
      <SkeletonLoader style={{ height: 30, borderRadius: spacing.small }} />

      {[0, 1, 2, 3, 4, 5].map((index) => (
        <View
          key={`stat-${index}`}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            paddingHorizontal: spacing.small,
          }}
        >
          <SkeletonLoader
            style={{ width: 130, height: 17, borderRadius: spacing.tiny }}
          />
          <SkeletonLoader
            style={{ width: 50, height: 17, borderRadius: spacing.tiny }}
          />
        </View>
      ))}
    </View>
  </ScrollView>
);

export default TrackingsSkeleton;
