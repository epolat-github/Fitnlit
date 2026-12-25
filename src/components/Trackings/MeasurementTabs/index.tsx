import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors, spacing } from "../../../theme";
import { MeasurementKey } from "../../../types/trackings.type";
import { MEASUREMENT_KEYS, MEASUREMENTS } from "../../../utils/tracking";

const GAP = spacing.tiny;

interface TabProps {
  measurement: MeasurementKey;
  index: number;
  /** Where the highlight is now, between two tabs while it slides. */
  position: SharedValue<number>;
  isSelected: boolean;
  onPress: () => void;
}

const Tab: React.FC<TabProps> = ({
  measurement,
  index,
  position,
  isSelected,
  onPress,
}) => {
  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      Math.min(Math.abs(position.value - index), 1),
      [0, 1],
      ["#fff", "#000"],
    ),
  }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      style={styles.tab}
    >
      <Animated.Text
        style={[styles.text, textStyle]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.1}
      >
        {MEASUREMENTS[measurement].label}
      </Animated.Text>
    </Pressable>
  );
};

interface MeasurementTabsProps {
  selected: MeasurementKey;
  onSelect: (measurement: MeasurementKey) => void;
}

/** The measurements in a row, the highlight slides to the selected one. */
const MeasurementTabs: React.FC<MeasurementTabsProps> = ({
  selected,
  onSelect,
}) => {
  const selectedIndex = MEASUREMENT_KEYS.indexOf(selected);
  const position = useSharedValue(selectedIndex);
  const [width, setWidth] = useState(0);

  const count = MEASUREMENT_KEYS.length;
  const tabWidth = (width - (count - 1) * GAP) / count;

  useEffect(() => {
    const distance = Math.abs(position.value - selectedIndex);

    position.value = withTiming(selectedIndex, {
      // a little longer for tabs far apart, like the day selector
      duration: 220 + distance * 30,
      easing: Easing.out(Easing.cubic),
    });
  }, [position, selectedIndex]);

  const highlightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value * (tabWidth + GAP) }],
  }));

  return (
    <View
      style={styles.container}
      accessibilityRole="radiogroup"
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
    >
      <View style={[StyleSheet.absoluteFill, styles.row]}>
        {MEASUREMENT_KEYS.map((key) => (
          <View key={key} style={[styles.tab, styles.background]} />
        ))}
      </View>

      {width > 0 && (
        <Animated.View
          style={[styles.highlight, { width: tabWidth }, highlightStyle]}
        />
      )}

      <View style={styles.row}>
        {MEASUREMENT_KEYS.map((key, index) => (
          <Tab
            key={key}
            measurement={key}
            index={index}
            position={position}
            isSelected={key === selected}
            onPress={() => onSelect(key)}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.medium,
  },
  row: {
    flexDirection: "row",
    gap: GAP,
  },
  tab: {
    flex: 1,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 22,
  },
  background: {
    backgroundColor: "#F2F1F7",
  },
  highlight: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 22,
    backgroundColor: colors.primary,
  },
  text: {
    fontSize: 14,
    fontWeight: "600",
  },
});

export default MeasurementTabs;
