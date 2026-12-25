import AmountGoalDetail from "../../../components/Goals/AmountGoalDetail";
import { useGoals } from "../../../queries/goals";
import { GOAL, GoalsResponse } from "../../../types/goals.type";

const WaterGoalDetail = () => {
  const { data: goals } = useGoals();
  const { totalWater, water } = goals as GoalsResponse;

  return (
    <AmountGoalDetail
      goal={GOAL.WATER}
      values={water}
      target={totalWater}
      unit="ml"
      action="su içtiniz"
      placeholder="Su ekle (ml)"
      maxLength={4}
      averageTitle="Bu hafta günlük ortalama su tüketiminiz:"
    />
  );
};

export default WaterGoalDetail;
