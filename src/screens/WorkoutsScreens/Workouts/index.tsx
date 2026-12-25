import moment from "moment";
import { useCallback, useState } from "react";
import { Platform, View } from "react-native";

import DaySelectorHeader from "../../../components/DaySelectorHeader";
import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import QueryFallback from "../../../components/QueryFallback";
import RefreshableScrollView from "../../../components/RefreshableScrollView";
import WorkoutsSkeleton from "../../../components/Skeletons/WorkoutsSkeleton";
import NoProgram from "../../../components/Workouts/NoProgram";
import WorkoutList from "../../../components/Workouts/WorkoutList";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useWorkoutPlan } from "../../../queries/workoutPlan";
import { colors, spacing } from "../../../theme";

/**
 * iOS leaves out the space for the floating tab bar when the page is scrolled
 * from code. Without this, a chosen Sunday stays behind the bar.
 */
const END_PADDING = spacing.large + (Platform.OS === "ios" ? 72 : 0);

const sheetStyle = {
  backgroundColor: colors.background,
  flex: 1,
  borderTopLeftRadius: 25,
  borderTopRightRadius: 25,
};

const Workouts = () => {
  const { showSnackbar } = useSnackbarContext();
  const { data: plan, error, refetch } = useWorkoutPlan();

  const [dayItemsYPosition, setDayItemsYPosition] = useState<
    Record<number, number>
  >({});

  const onDayLayout = useCallback((index: number, yPosition: number) => {
    setDayItemsYPosition((prev) => ({ ...prev, [index]: yPosition }));
  }, []);

  // moment starts from sunday
  const [selectedDayIndex, setSelectedDayIndex] = useState(
    (moment().day() + 6) % 7,
  );

  const refresh = async () => {
    const result = await refetch();

    if (result.error) {
      showSnackbar(result.error.message, { variant: "error" });
    }
  };

  const renderContent = () => {
    if (!plan) {
      return (
        <View style={sheetStyle}>
          <QueryFallback
            error={error}
            onRetry={refetch}
            loader={<WorkoutsSkeleton />}
          />
        </View>
      );
    }

    const days = plan.userBoughtProgramResponseDTO;

    return (
      <RefreshableScrollView
        onRefresh={refresh}
        scrollToY={dayItemsYPosition[selectedDayIndex]}
        style={sheetStyle}
        contentContainerStyle={{
          backgroundColor: colors.background,
          paddingTop: spacing.large,
          paddingBottom: END_PADDING,
        }}
      >
        {days.length === 0 ? (
          <NoProgram />
        ) : (
          <WorkoutList
            days={days}
            selectedDayIndex={selectedDayIndex}
            onDayLayout={onDayLayout}
          />
        )}
      </RefreshableScrollView>
    );
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.secondary,
      }}
    >
      <FocusAwareStatusBar style="light" animated />
      <DaySelectorHeader
        selectedDayIndex={selectedDayIndex}
        changeSelectedDayIndex={setSelectedDayIndex}
      />

      {renderContent()}
    </View>
  );
};

export default Workouts;
