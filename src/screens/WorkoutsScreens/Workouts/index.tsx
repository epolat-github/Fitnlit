import { useHeaderHeight } from "@react-navigation/elements";
import moment from "moment";
import { ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";

import DaySelector from "../../../components/DaySelector";
import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import WorkoutList from "../../../components/Workouts/WorkoutList";
import { colors, spacing } from "../../../theme";

const Workouts = () => {
  const [dayItemsYPosition, setDayItemsYPosition] = useState<
    Record<number, number>
  >({});

  const onDayLayout = useCallback((index: number, yPosition: number) => {
    setDayItemsYPosition((prev) => ({ ...prev, [index]: yPosition }));
  }, []);

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const headerHeight = useHeaderHeight();

  const todayIndex = (moment().day() + 6) % 7;

  // moment starts from sunday, ours starts from 0
  const [selectedDayIndex, setSelectedDayIndex] = useState(todayIndex);

  useEffect(() => {
    if (
      scrollViewRef.current &&
      (dayItemsYPosition[selectedDayIndex] ||
        dayItemsYPosition[selectedDayIndex] === 0)
    ) {
      scrollViewRef?.current?.scrollTo({
        x: 0,
        y: dayItemsYPosition[selectedDayIndex],
        animated: true,
      });
    }
  }, [dayItemsYPosition, selectedDayIndex]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.secondary,
      }}
    >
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
          selectedDayIndex={selectedDayIndex}
          changeSelectedDayIndex={setSelectedDayIndex}
        />
      </View>

      <ScrollView
        // keeps the end of the page above the floating tab bar on iOS
        contentInsetAdjustmentBehavior="automatic"
        ref={scrollViewRef}
        style={{
          backgroundColor: "#F9F9FA",
          flex: 0.8,
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
        }}
        contentContainerStyle={{
          paddingVertical: spacing.large,
        }}
        showsVerticalScrollIndicator={false}
      >
        <WorkoutList onDayLayout={onDayLayout} />
      </ScrollView>
    </View>
  );
};

export default Workouts;
