import { Pressable, StyleSheet, Text, View } from "react-native";

import { spacing } from "../../theme";

interface SegmentedControlProps<T extends string | number> {
  options: { label: string; value: T }[];
  /** Leave empty to show that nothing is selected yet. */
  value?: T;
  onChange: (value: T) => void;
  size?: "small" | "large";
  accessibilityLabel?: string;
}

const SegmentedControl = <T extends string | number>({
  options,
  value,
  onChange,
  size = "small",
  accessibilityLabel,
}: SegmentedControlProps<T>) => (
  <View
    accessibilityRole="radiogroup"
    accessibilityLabel={accessibilityLabel}
    style={[styles.container, size === "large" && styles.largeContainer]}
  >
    {options.map((option) => {
      const isSelected = option.value === value;

      return (
        <Pressable
          key={option.value}
          accessibilityRole="radio"
          accessibilityState={{ checked: isSelected }}
          onPress={() => onChange(option.value)}
          style={[styles.segment, isSelected && styles.selectedSegment]}
        >
          <Text style={isSelected && size === "large" && styles.selectedText}>
            {option.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 2,
    height: 30,
    backgroundColor: "lightgray",
    borderRadius: spacing.small,
  },
  largeContainer: {
    height: 50,
    padding: spacing.tiny,
    backgroundColor: "#EAECEF",
    borderRadius: 10,
  },
  segment: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: spacing.small,
  },
  selectedSegment: {
    backgroundColor: "#fff",
  },
  selectedText: {
    fontWeight: "600",
  },
});

export default SegmentedControl;
