import { View } from "react-native";

import DayItem from "./DayItem";
import { spacing } from "../../../theme";
import { WorkoutDay } from "../../../types/workouts.type";
import { DAYS_LONG_TR } from "../../../utils/date";

interface WorkoutListProps {
  /** From Monday to Sunday. */
  days: WorkoutDay[];
  selectedDayIndex: number;
  onDayLayout: (index: number, yPosition: number) => void;
}

const WorkoutList: React.FC<WorkoutListProps> = ({
  days,
  selectedDayIndex,
  onDayLayout,
}) => (
  <View
    style={{
      alignItems: "center",
      paddingHorizontal: spacing.medium,
      gap: spacing.medium,
    }}
  >
    {days.map((day, index) => (
      <DayItem
        key={`day-${index}`}
        name={DAYS_LONG_TR[index]}
        index={index}
        day={day}
        isSelected={index === selectedDayIndex}
        onDayLayout={onDayLayout}
      />
    ))}
  </View>
);

export default WorkoutList;
