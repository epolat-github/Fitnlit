import AmountGoalDetail from "../../../components/Goals/AmountGoalDetail";
import { useGoals } from "../../../queries/goals";
import { GOAL, GoalsResponse } from "../../../types/goals.type";

const StepGoalDetail = () => {
  const { data: goals } = useGoals();
  const { totalStep, step } = goals as GoalsResponse;

  return (
    <AmountGoalDetail
      goal={GOAL.STEP}
      values={step}
      target={totalStep}
      unit="adım"
      action="attınız"
      placeholder="Adım ekle"
      maxLength={5}
      averageTitle="Bu hafta günlük ortalama adım sayınız:"
    />
  );
};

export default StepGoalDetail;
