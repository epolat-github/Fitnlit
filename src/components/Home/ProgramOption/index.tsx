import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors, spacing } from "../../../theme";
import { BoughtProgram } from "../../../types/boughtPrograms.type";
import { getProgramStatus } from "../../../utils/workouts";
import ScalePressable from "../../ScalePressable";

interface ProgramOptionProps {
  program: BoughtProgram;
  isSelected: boolean;
  disabled: boolean;
  onPress: () => void;
}

/** One of the programs the user can switch to. */
const ProgramOption: React.FC<ProgramOptionProps> = ({
  program: { programName, programImage, programWeek, exersiceIntervalStart },
  isSelected,
  disabled,
  onPress,
}) => {
  const selection = useSharedValue(isSelected ? 1 : 0);

  useEffect(() => {
    selection.value = withTiming(isSelected ? 1 : 0, SELECTION);
  }, [isSelected, selection]);

  const cardStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      selection.value,
      [0, 1],
      ["#ECEAF2", colors.secondary],
    ),
  }));
  const checkStyle = useAnimatedStyle(() => ({
    opacity: selection.value,
    transform: [{ scale: 0.4 + 0.6 * selection.value }],
  }));

  const status = getProgramStatus(exersiceIntervalStart, programWeek);

  return (
    <ScalePressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected, disabled }}
      accessibilityLabel={`${programName}, ${status}`}
    >
      <Animated.View style={[styles.card, cardStyle]}>
        <Image source={programImage} contentFit="cover" style={styles.image} />

        <View style={styles.texts}>
          <Text style={styles.name} numberOfLines={2}>
            {programName}
          </Text>
          <Text style={styles.status} numberOfLines={1}>
            {status}
          </Text>
        </View>

        <View style={styles.radio}>
          <Animated.View style={[styles.check, checkStyle]}>
            <Feather name="check" size={15} color="#fff" />
          </Animated.View>
        </View>
      </Animated.View>
    </ScalePressable>
  );
};

export default ProgramOption;

const SELECTION = { duration: 220, easing: Easing.out(Easing.cubic) };
const IMAGE_SIZE = 60;
const RADIO_SIZE = 26;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.medium,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    backgroundColor: "#fff",
  },
  image: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: 10,
    backgroundColor: colors.tint,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  status: {
    fontSize: 14,
    color: colors.textMuted,
  },
  radio: {
    width: RADIO_SIZE,
    height: RADIO_SIZE,
    marginRight: spacing.tiny,
    borderRadius: RADIO_SIZE / 2,
    borderWidth: 1.5,
    borderColor: "#D5D2DE",
    alignItems: "center",
    justifyContent: "center",
  },
  // covers the ring
  check: {
    position: "absolute",
    width: RADIO_SIZE,
    height: RADIO_SIZE,
    borderRadius: RADIO_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
});
