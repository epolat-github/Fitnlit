import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { colors, spacing } from "../../../theme";
import { PlannedMeal } from "../../../types/meals.type";
import Checkbox from "../../Checkbox";
import MacroBar from "../MacroBar";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface MealItemType {
  meal: PlannedMeal;
  index: number;
  showIsEatenCheckbox?: boolean;
  /** Pressing the empty checkbox. Without it the checkbox cannot be pressed. */
  onEatenPress?: () => void;
  onPress: () => void;
}

const MealItem: React.FC<MealItemType> = (props) => {
  const { meal, index, showIsEatenCheckbox, onEatenPress, onPress } = props;

  return (
    <AnimatedPressable
      onPress={onPress}
      entering={FadeInDown.delay(index * 100)}
      style={styles.card}
    >
      <Image
        source={{ uri: meal.fileBase64 }}
        contentFit="cover"
        style={styles.image}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titles}>
            <Text style={styles.name} numberOfLines={2}>
              {meal.name}
            </Text>
            <Text style={styles.calories}>{meal.totalKcal} kcal</Text>
          </View>

          {showIsEatenCheckbox && (
            <View pointerEvents={onEatenPress ? "auto" : "none"}>
              <Checkbox isChecked={meal.isEaten} onPress={onEatenPress} />
            </View>
          )}
        </View>

        <MacroBar
          carbohydrate={meal.carbohydrate}
          fat={meal.fat}
          protein={meal.protein}
        />
      </View>
    </AnimatedPressable>
  );
};

export default memo(MealItem);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: spacing.medium,
    padding: 6,
    backgroundColor: "#fff",
    borderRadius: spacing.medium,
  },
  image: {
    width: 112,
    height: 116,
    borderRadius: spacing.small,
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    gap: spacing.small,
    paddingVertical: 6,
    paddingRight: 6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.small,
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1B22",
  },
  calories: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
});
