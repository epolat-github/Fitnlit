import { useHeaderHeight } from "@react-navigation/elements";
import { ReactNode } from "react";
import { View } from "react-native";

import { colors, spacing } from "../../../theme";
import DaySelector from "../../DaySelector";
import FocusAwareStatusBar from "../../FocusAwareStatusBar";

interface GoalDetailLayoutProps {
  dayIndex: number;
  onDayChange: (index: number) => void;
  children: ReactNode;
}

/** The days of the week on top, the values of the picked day in a sheet. */
const GoalDetailLayout: React.FC<GoalDetailLayoutProps> = ({
  dayIndex,
  onDayChange,
  children,
}) => {
  const headerHeight = useHeaderHeight();

  return (
    <View style={{ flex: 1, backgroundColor: colors.secondary }}>
      <FocusAwareStatusBar style="light" animated />
      <View
        style={{
          backgroundColor: colors.secondary,
          flex: 0.2,
          paddingTop: headerHeight,
          justifyContent: "center",
        }}
      >
        <DaySelector
          selectedDayIndex={dayIndex}
          changeSelectedDayIndex={onDayChange}
        />
      </View>

      <View
        style={{
          backgroundColor: "#F9F9FA",
          flex: 0.8,
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          paddingTop: spacing.large,
          paddingBottom: spacing.large + spacing.medium,
          paddingHorizontal: spacing.medium,
          gap: spacing.huge,
        }}
      >
        {children}
      </View>
    </View>
  );
};

export default GoalDetailLayout;
