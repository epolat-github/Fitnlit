import { ReactNode } from "react";
import { View } from "react-native";

import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

interface DetailSkeletonProps {
  imageHeight: number;
  /** Shown between the title and the lines of text. */
  children?: ReactNode;
}

/** A detail screen: a large photo and a rounded sheet with text over it. */
const DetailSkeleton: React.FC<DetailSkeletonProps> = ({
  imageHeight,
  children,
}) => (
  <View style={{ flex: 1, backgroundColor: "#fff", overflow: "hidden" }}>
    <SkeletonLoader style={{ height: imageHeight }} />

    <View
      style={{
        marginTop: -30,
        backgroundColor: "#fff",
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: spacing.medium,
        paddingTop: spacing.large,
        gap: spacing.large,
      }}
    >
      <SkeletonLoader
        style={{ width: "60%", height: 30, borderRadius: spacing.tiny }}
      />

      {children && (
        <View style={{ marginTop: spacing.medium }}>{children}</View>
      )}

      <View style={{ gap: spacing.medium }}>
        {(["100%", "95%", "100%", "85%", "50%"] as const).map(
          (width, index) => (
            <SkeletonLoader
              key={`line-${index}`}
              style={{ width, height: 16, borderRadius: spacing.tiny }}
            />
          ),
        )}
      </View>
    </View>
  </View>
);

export default DetailSkeleton;
