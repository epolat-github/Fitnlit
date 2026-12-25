/** The average of this week so far. The days that have not come do not count. */
export const getWeekAverage = (values: number[], todayIndex: number) => {
  const pastValues = values.slice(0, todayIndex + 1);

  return (
    pastValues.reduce((total, value) => total + (value || 0), 0) /
    pastValues.length
  );
};

/** 2500 -> "2.500", 7.25 -> "7,3" */
export const formatGoalValue = (value: number) =>
  value.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
