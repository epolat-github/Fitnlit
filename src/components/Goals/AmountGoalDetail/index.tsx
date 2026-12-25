import { useState } from "react";
import { Text, View } from "react-native";

import { useSnackbarContext } from "../../../context/SnackbarContext";
import useGoalDay from "../../../hooks/useGoalDay";
import { useUpdateGoal } from "../../../queries/goals";
import { spacing } from "../../../theme";
import { GOAL } from "../../../types/goals.type";
import { formatGoalValue, getWeekAverage } from "../../../utils/goals";
import AnimatedNumber from "../../AnimatedNumber";
import Button from "../../Button";
import ProgressBar from "../../ProgressBar";
import TextInput from "../../TextInput";
import GoalDetailLayout from "../GoalDetailLayout";
import WeekAverage from "../WeekAverage";

interface AmountGoalDetailProps {
  goal: GOAL;
  /** From monday to sunday. */
  values: number[];
  target: number;
  unit: string;
  /** After the amount: "su içtiniz". */
  action: string;
  placeholder: string;
  maxLength: number;
  averageTitle: string;
}

/** A goal that grows by typed amounts, like water and steps. */
const AmountGoalDetail: React.FC<AmountGoalDetailProps> = ({
  goal,
  values,
  target,
  unit,
  action,
  placeholder,
  maxLength,
  averageTitle,
}) => {
  const { showSnackbar } = useSnackbarContext();
  const { mutateAsync: updateGoal, isPending } = useUpdateGoal();

  const { todayIndex, dayIndex, setDayIndex, isToday, isFuture, dayLabel } =
    useGoalDay();

  const [amount, setAmount] = useState("");

  const value = values[dayIndex];

  const addAmount = async () => {
    try {
      await updateGoal({ dailyGoal: goal, value: Number(amount) });

      setAmount("");
      showSnackbar("Çabanız için tebrik ederiz!", { variant: "success" });
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    }
  };

  return (
    <GoalDetailLayout dayIndex={dayIndex} onDayChange={setDayIndex}>
      <ProgressBar
        value={value}
        maxValue={target}
        progressHeight={25}
        title={
          <>
            Günlük Hedef · <AnimatedNumber value={value} /> {unit}
          </>
        }
      />

      <View style={{ flex: 1, alignItems: "center", gap: spacing.huge }}>
        {/* the API only adds to today */}
        {isToday ? (
          <View style={{ width: 200, gap: spacing.medium }}>
            <TextInput
              onChangeText={(text) => setAmount(text.replace(/\D/g, ""))}
              value={amount}
              placeholder={placeholder}
              keyboardType="number-pad"
              returnKeyType="done"
              maxLength={maxLength}
              style={{ textAlign: "center", fontSize: 22, fontWeight: "500" }}
            />
            {/* right below the field, so that the keyboard does not cover it */}
            <Button
              text="Ekle"
              disabled={Number(amount) === 0}
              isLoading={isPending}
              onPress={addAmount}
            />
          </View>
        ) : (
          <Text style={{ fontSize: 20, textAlign: "center" }}>
            {isFuture
              ? "Bu gün henüz gelmedi"
              : `${dayLabel} ${formatGoalValue(value)} ${unit} ${action}`}
          </Text>
        )}

        <WeekAverage
          title={averageTitle}
          value={`${formatGoalValue(
            Math.round(getWeekAverage(values, todayIndex)),
          )} ${unit}`}
        />
      </View>
    </GoalDetailLayout>
  );
};

export default AmountGoalDetail;
