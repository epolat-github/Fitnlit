import moment from "moment";
import { useState } from "react";

import { DAYS_LONG_TR } from "../utils/date";

/** The day picked on a goal screen, today at first. */
const useGoalDay = () => {
  // moment starts from sunday, our index starts from 0
  const todayIndex = (moment().day() + 6) % 7;

  const [dayIndex, setDayIndex] = useState(todayIndex);

  const isToday = dayIndex === todayIndex;

  return {
    todayIndex,
    dayIndex,
    setDayIndex,
    isToday,
    isFuture: dayIndex > todayIndex,
    /** To start a sentence with: "Bugün" or "Salı günü". */
    dayLabel: isToday ? "Bugün" : `${DAYS_LONG_TR[dayIndex]} günü`,
  };
};

export default useGoalDay;
