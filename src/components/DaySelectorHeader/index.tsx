import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, spacing } from "../../theme";
import DaySelector from "../DaySelector";

/**
 * The bar of the navigator, without the status bar. `useHeaderHeight` is not
 * used here: it starts with a guess and changes once the bar has been drawn,
 * which moves the days while the tab opens.
 */
const NAVIGATION_BAR_HEIGHT = Platform.OS === "ios" ? 54 : 56;
const DAYS_MARGIN = spacing.medium + spacing.tiny;

interface DaySelectorHeaderProps {
  selectedDayIndex: number;
  changeSelectedDayIndex: (index: number) => unknown;
}

/** The days of the week under the transparent header, at the same place in every tab. */
const DaySelectorHeader: React.FC<DaySelectorHeaderProps> = (props) => {
  const { top } = useSafeAreaInsets();

  return (
    <View
      style={{
        backgroundColor: colors.secondary,
        paddingTop: top + NAVIGATION_BAR_HEIGHT + DAYS_MARGIN,
        paddingBottom: DAYS_MARGIN,
      }}
    >
      <DaySelector {...props} />
    </View>
  );
};

export default DaySelectorHeader;
