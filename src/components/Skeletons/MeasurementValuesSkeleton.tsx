import { View } from "react-native";

import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

/** Same layout as ValuesSection: two rows of three measurements. */
const MeasurementValuesSkeleton = () => (
  <View style={{ gap: spacing.medium }}>
    {[0, 1].map((row) => (
      <View key={`row-${row}`} style={{ flexDirection: "row" }}>
        {[0, 1, 2].map((column) => (
          <View
            key={`value-${column}`}
            style={{ flex: 1, alignItems: "center", gap: spacing.tiny }}
          >
            <SkeletonLoader
              style={{ width: 55, height: 15, borderRadius: spacing.tiny }}
            />
            <SkeletonLoader
              style={{ width: 40, height: 15, borderRadius: spacing.tiny }}
            />
          </View>
        ))}
      </View>
    ))}
  </View>
);

export default MeasurementValuesSkeleton;
