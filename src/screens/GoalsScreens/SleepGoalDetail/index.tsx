import Slider from "@react-native-community/slider";
import { useState } from "react";
import { Text, View } from "react-native";

import Button from "../../../components/Button";
import GoalDetailLayout from "../../../components/Goals/GoalDetailLayout";
import WeekAverage from "../../../components/Goals/WeekAverage";
import ProgressBar from "../../../components/ProgressBar";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import useGoalDay from "../../../hooks/useGoalDay";
import { useGoals, useUpdateGoal } from "../../../queries/goals";
import { colors, spacing } from "../../../theme";
import { GOAL, GoalsResponse } from "../../../types/goals.type";
import { formatGoalValue, getWeekAverage } from "../../../utils/goals";

const SleepGoalDetail = () => {
  const { showSnackbar } = useSnackbarContext();

  const { data: goals } = useGoals();
  const { mutateAsync: updateGoal, isPending } = useUpdateGoal();

  const { sleep, totalSleep } = goals as GoalsResponse;

  const { todayIndex, dayIndex, setDayIndex, isToday, isFuture, dayLabel } =
    useGoalDay();

  const [hours, setHours] = useState(0);

  const sleptHours = sleep[dayIndex];

  const addHours = async () => {
    try {
      await updateGoal({ dailyGoal: GOAL.SLEEP, value: hours });

      setHours(0);
      showSnackbar("Uykunuz kaydedildi.", { variant: "success" });
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    }
  };

  return (
    <GoalDetailLayout dayIndex={dayIndex} onDayChange={setDayIndex}>
      <ProgressBar
        value={sleptHours}
        maxValue={totalSleep}
        progressHeight={25}
        title={`Günlük Hedef · ${formatGoalValue(sleptHours)} saat`}
      />

      <View style={{ flex: 1, gap: spacing.huge }}>
        {/* the API only adds to today */}
        {isToday ? (
          <View style={{ alignItems: "center", gap: spacing.small }}>
            <Text style={{ fontWeight: "bold", fontSize: 22 }}>
              {formatGoalValue(hours)} saat
            </Text>

            <Slider
              style={{ width: "100%" }}
              minimumValue={0}
              maximumValue={10}
              step={0.5}
              minimumTrackTintColor={colors.secondary}
              tapToSeek
              onValueChange={setHours}
              value={hours}
            />

            <Button
              text="Ekle"
              disabled={hours === 0}
              isLoading={isPending}
              onPress={addHours}
              containerStyle={{ width: 200, marginTop: spacing.small }}
            />
          </View>
        ) : (
          <Text style={{ fontSize: 20, textAlign: "center" }}>
            {isFuture
              ? "Bu gün henüz gelmedi"
              : `${dayLabel} ${formatGoalValue(sleptHours)} saat uyudunuz`}
          </Text>
        )}

        <WeekAverage
          title="Bu hafta günlük ortalama uykunuz:"
          value={`${formatGoalValue(getWeekAverage(sleep, todayIndex))} saat`}
        />
      </View>
    </GoalDetailLayout>
  );
};

export default SleepGoalDetail;
