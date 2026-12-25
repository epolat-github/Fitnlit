import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";

interface MacroBarProps {
  /** Grams. */
  carbohydrate: number;
  fat: number;
  protein: number;
}

/** The macros of a meal by weight, in the colors of the goal rings. */
const MacroBar: React.FC<MacroBarProps> = ({ carbohydrate, fat, protein }) => {
  const macros = [
    {
      label: "Karb.",
      grams: carbohydrate,
      color: colors.goals.carbohydrate,
    },
    {
      label: "Yağ",
      grams: fat,
      color: colors.goals.fat,
    },
    {
      label: "Protein",
      grams: protein,
      color: colors.goals.protein,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        {macros
          .filter(({ grams }) => grams > 0)
          .map(({ label, grams, color }) => (
            <View
              key={label}
              style={[styles.part, { flex: grams, backgroundColor: color }]}
            />
          ))}
      </View>

      <View style={styles.legend}>
        {macros.map(({ label, grams, color }) => (
          <View key={label} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={styles.label}>
              {label} <Text style={styles.grams}>{grams}g</Text>
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default MacroBar;

const styles = StyleSheet.create({
  container: {
    gap: spacing.small,
  },
  bar: {
    flexDirection: "row",
    gap: 2,
    height: 6,
  },
  part: {
    // a very small share stays visible
    minWidth: 4,
    borderRadius: 3,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: spacing.small,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.tiny,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    color: "#66646E",
  },
  grams: {
    fontWeight: "600",
    color: "#1C1B22",
  },
});
