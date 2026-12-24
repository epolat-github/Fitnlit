import { StyleSheet, Text, View, ViewStyle } from "react-native";

import { colors, spacing } from "../../../theme";

interface NumberOverviewSectionType {
  currentProgramDay: number | null;
  workoutDayCount: number;
  achievedGoalCount: number;
  containerStyle?: ViewStyle;
}

const NumberOverviewSection: React.FC<NumberOverviewSectionType> = (props) => {
  const {
    currentProgramDay,
    workoutDayCount,
    achievedGoalCount,
    containerStyle,
  } = props;

  const items = [
    { number: currentProgramDay ?? "–", text: "program günü" },
    { number: workoutDayCount, text: "gün antrenman yapıldı" },
    { number: achievedGoalCount, text: "hedefe başarıyla ulaşıldı" },
  ];

  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: spacing.large,
        },
        containerStyle,
      ]}
    >
      {items.map((item, index) => (
        <View
          key={`item-${index}`}
          style={{
            flexDirection: "row",
            alignItems: "center",
            flex: 1,
            height: "100%",
          }}
        >
          <View
            style={{
              alignItems: "center",
              flex: 1,
              justifyContent: "flex-start",
              height: "100%",
              gap: spacing.tiny,
            }}
          >
            <Text
              style={{
                fontWeight: "bold",
                color: colors.primary,
                fontSize: 22,
              }}
            >
              {item.number}
            </Text>
            <Text
              style={{
                color: "#8E8797",
                fontWeight: "400",
                width: "90%",
                textAlign: "center",
                height: 40,
                textAlignVertical: "center",
              }}
            >
              {item.text}
            </Text>
          </View>

          {index !== items.length - 1 && (
            <View
              style={{
                marginHorizontal: spacing.tiny,
                backgroundColor: "#8E8797",
                height: 35,
                width: StyleSheet.hairlineWidth,
                opacity: 0.5,
              }}
            />
          )}
        </View>
      ))}
    </View>
  );
};

export default NumberOverviewSection;
