import moment, { Moment } from "moment";
import {
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { LayoutChangeEvent, Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { spacing } from "../../theme";
import { DAYS_SHORT_TR } from "../../utils/date";

const DAY_WIDTH = 50;
const DATE_SIZE = 34;

interface DayLayout {
  x: number;
  width: number;
}

interface DayButtonType {
  index: number;
  day: string;
  date: number;
  /** Where the highlight is now, between two days while it slides. */
  position: SharedValue<number>;
  onPress: () => unknown;
  onLayout: (event: LayoutChangeEvent) => void;
}

const DayButton: React.FC<DayButtonType> = (props) => {
  const { onPress, onLayout, index, date, day, position } = props;

  // the date turns purple only while the white circle is behind it
  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      Math.min(Math.abs(position.value - index), 1),
      [0, 1],
      ["#7165E3", "#fff"],
    ),
  }));

  return (
    <Pressable
      onPress={onPress}
      onLayout={onLayout}
      style={{
        alignItems: "center",
        gap: spacing.small,
        paddingHorizontal: spacing.tiny,
        paddingBottom: spacing.small,
        paddingTop: spacing.medium,
        minWidth: DAY_WIDTH,
      }}
    >
      <Text style={{ color: "#fff" }}>{day}</Text>
      <View
        style={{
          width: DATE_SIZE,
          height: DATE_SIZE,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Animated.Text style={[{ fontWeight: "bold" }, textStyle]}>
          {date}
        </Animated.Text>
      </View>
    </Pressable>
  );
};

interface DaySelectorType {
  startDate?: Moment;
  selectedDayIndex: number;
  changeSelectedDayIndex: (index: number) => unknown;
}

const DaySelector: React.FC<DaySelectorType> = (props) => {
  const { selectedDayIndex, changeSelectedDayIndex } = props;

  const position = useSharedValue(selectedDayIndex);
  const highlightedIndex = useRef(selectedDayIndex);
  const contentTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const measuredCenters = useRef<number[]>([]);
  const centers = useSharedValue<number[]>([]);

  const measureDay = (index: number, { x, width }: DayLayout) => {
    measuredCenters.current[index] = x + width / 2;

    const measured = measuredCenters.current.filter(
      (center) => center !== undefined,
    );

    if (measured.length === DAYS_SHORT_TR.length) centers.value = measured;
  };

  const highlightStyle = useAnimatedStyle(() => {
    if (centers.value.length === 0) return { opacity: 0 };

    const center = interpolate(
      position.value,
      centers.value.map((_, index) => index),
      centers.value,
    );

    return {
      opacity: 1,
      transform: [{ translateX: center - DAY_WIDTH / 2 }],
    };
  });

  /** Returns how long the slide takes: a little longer for days far apart. */
  const slideTo = useCallback(
    (index: number) => {
      const distance = Math.abs(index - highlightedIndex.current);
      const duration = 220 + distance * 30;

      highlightedIndex.current = index;
      position.value = withTiming(index, {
        duration,
        easing: Easing.out(Easing.cubic),
      });

      return duration;
    },
    [position],
  );

  // The screen can change the day too. While a pressed day is still waiting,
  // the one that arrives here is older and must not pull the highlight back.
  useLayoutEffect(() => {
    if (contentTimer.current || highlightedIndex.current === selectedDayIndex)
      return;

    slideTo(selectedDayIndex);
  }, [selectedDayIndex, slideTo]);

  useEffect(() => () => clearTimeout(contentTimer.current), []);

  const selectDay = (index: number) => {
    if (index === highlightedIndex.current) return;

    clearTimeout(contentTimer.current);

    // Drawing the day's content freezes the highlight for a few frames, so it
    // starts once the highlight has arrived.
    contentTimer.current = setTimeout(() => {
      contentTimer.current = undefined;
      startTransition(() => {
        changeSelectedDayIndex(index);
      });
    }, slideTo(index));
  };

  const mondayDate = moment().startOf("isoWeek");

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: spacing.medium,
      }}
    >
      {/* slides behind the days */}
      <Animated.View
        style={[
          {
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: DAY_WIDTH,
            borderRadius: 30,
            backgroundColor: "#7165E3",
            alignItems: "center",
            justifyContent: "flex-end",
            paddingBottom: spacing.small,
          },
          highlightStyle,
        ]}
      >
        <View
          style={{
            width: DATE_SIZE,
            height: DATE_SIZE,
            borderRadius: DATE_SIZE / 2,
            backgroundColor: "#fff",
          }}
        />
      </Animated.View>

      {DAYS_SHORT_TR.map((day, index) => (
        <DayButton
          key={`day-${index}`}
          index={index}
          day={day}
          date={mondayDate.clone().add(index, "day").get("date")}
          position={position}
          onLayout={({ nativeEvent }) => measureDay(index, nativeEvent.layout)}
          onPress={() => selectDay(index)}
        />
      ))}
    </View>
  );
};

export default DaySelector;
