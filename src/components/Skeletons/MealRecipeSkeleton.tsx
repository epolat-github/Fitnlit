import { View } from "react-native";

import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

const Line: React.FC<{ width: number | `${number}%`; height?: number }> = ({
  width,
  height = 17,
}) => <SkeletonLoader style={{ width, height, borderRadius: spacing.tiny }} />;

/** The ingredients and the recipe of a meal: a title and a card for each. */
const MealRecipeSkeleton = () => (
  <View style={{ gap: spacing.large }}>
    {[3, 2].map((rowCount, section) => (
      <View key={`section-${section}`} style={{ gap: spacing.large }}>
        <View style={{ gap: spacing.small }}>
          <Line width={130} height={26} />
          <Line width={150} />
        </View>

        <View
          style={{
            gap: spacing.large,
            paddingHorizontal: spacing.large,
            paddingVertical: spacing.medium,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: "#EEF1F4",
          }}
        >
          {new Array(rowCount).fill(0).map((_, row) => (
            <View
              key={`row-${row}`}
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Line width={section === 0 ? "40%" : "85%"} />
              {section === 0 && <Line width={45} />}
            </View>
          ))}
        </View>
      </View>
    ))}
  </View>
);

export default MealRecipeSkeleton;
