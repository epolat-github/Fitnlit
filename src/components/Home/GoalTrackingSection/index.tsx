import { View } from "react-native";

import GoalItem from "../../GoalItem";

interface GoalTrackingSectionProps {
  water: number;
  step: number;
  sleep: number;
  onWaterPress: () => void;
  onStepPress: () => void;
  onSleepPress: () => void;
}

const GoalTrackingSection: React.FC<GoalTrackingSectionProps> = ({
  water,
  step,
  sleep,
  onWaterPress,
  onStepPress,
  onSleepPress,
}) => {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
      }}
    >
      <GoalItem
        title="Su"
        value={`${water} ml`}
        image={require("../../../../assets/images/shared/water-with-lemon.png")}
        index={0}
        onPress={onWaterPress}
      />
      <GoalItem
        title="Adım"
        value={step}
        image={require("../../../../assets/images/shared/step-count.png")}
        index={1}
        onPress={onStepPress}
      />
      <GoalItem
        title="Uyku"
        value={`${sleep} saat`}
        image={require("../../../../assets/images/shared/bed.png")}
        index={2}
        onPress={onSleepPress}
      />
    </View>
  );
};

export default GoalTrackingSection;
