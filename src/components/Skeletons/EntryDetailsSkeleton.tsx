import { View } from "react-native";

import MeasurementValuesSkeleton from "./MeasurementValuesSkeleton";
import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

/** The row of body photos and the measurements under it. */
const EntryDetailsSkeleton = () => (
  <View style={{ gap: spacing.large, overflow: "hidden" }}>
    <View style={{ flexDirection: "row", paddingVertical: spacing.medium }}>
      {[0, 1].map((index) => (
        <View
          key={`photo-${index}`}
          style={{
            width: 300,
            height: 400,
            gap: spacing.small,
            paddingHorizontal: spacing.medium,
          }}
        >
          <SkeletonLoader style={{ flex: 1, borderRadius: spacing.medium }} />
          <SkeletonLoader
            style={{
              width: 90,
              height: 17,
              borderRadius: spacing.tiny,
              alignSelf: "center",
            }}
          />
        </View>
      ))}
    </View>

    <MeasurementValuesSkeleton />
  </View>
);

export default EntryDetailsSkeleton;
