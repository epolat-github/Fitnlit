import { Text, View } from "react-native";

import { spacing } from "../../../theme";

interface WeekAverageProps {
  title: string;
  value: string;
}

const WeekAverage: React.FC<WeekAverageProps> = ({ title, value }) => (
  <View
    style={{
      alignSelf: "stretch",
      alignItems: "center",
      gap: spacing.medium,
    }}
  >
    <Text
      style={{
        width: "70%",
        textAlign: "center",
        fontSize: 16,
        lineHeight: 22,
      }}
    >
      {title}
    </Text>
    <Text style={{ fontSize: 20, fontWeight: "bold" }}>{value}</Text>
  </View>
);

export default WeekAverage;
