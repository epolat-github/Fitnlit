import { forwardRef, memo, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { useHaptics } from "../../../hooks/useHaptics";
import { colors } from "../../../theme";
import Dial, { DIAL_HEIGHT, DialLabel, DialLine } from "../Dial";
import Pointer from "../Pointer";

export interface ValuePickerRef {
  scrollToValue: (value: number) => void;
}

interface ValuePickerProps {
  /** A tape to measure with, a scale to weigh with. */
  kind: "tape" | "scale";
  /** Where the tape starts, stays marked on it. Without it, it starts at 0. */
  initialValue?: number;
  /** Only called while the tape is moved by hand. */
  onChange: (value: number) => void;
}

const TAPE_HEIGHT = 104;
const TICK_WIDTH = 9;
const UNIT_WIDTH = 10 * TICK_WIDTH;
/** How far the tape goes on both sides of the initial value. */
const RANGE = 150;
/** Enough for a first value. */
const MIN_LAST_UNIT = 300;
/** Units drawn on both sides of the middle, the rest of the tape is empty. */
const DRAWN_UNITS = 5;
/** The longest animated way to a typed value. */
const SLIDE_UNITS = 2;
/** A quick swipe passes more ticks than can be felt. */
const HAPTIC_INTERVAL = 45;
const LABEL_WIDTH = 60;
const INK = "#16151D";

const Unit = memo(({ unit, left }: { unit: number; left: number }) => (
  <View style={[styles.unit, { left }]}>
    <Svg width={UNIT_WIDTH} height={TAPE_HEIGHT}>
      {Array.from({ length: 10 }, (_, tick) => (
        <Line
          key={tick}
          x1={tick * TICK_WIDTH + 1}
          x2={tick * TICK_WIDTH + 1}
          y1={0}
          y2={tick === 0 ? 44 : tick === 5 ? 32 : 18}
          stroke="#fff"
          strokeWidth={tick === 0 ? 2 : 1.2}
        />
      ))}
    </Svg>
    <Text style={styles.label} maxFontSizeMultiplier={1.2}>
      {unit}
    </Text>
  </View>
));

/** About as fast as the finger that turns the dial. */
const DEGREES_PER_UNIT = 18;
/** One for every tenth, all around the dial. */
const DIAL_TICKS = { count: 200, long: 10, middle: 5 };

/**
 * A tape measure or the dial of a scale, dragged under the pointer to pick a
 * value. The dial is turned by an empty list over it, so both feel the same.
 */
const ValuePicker = forwardRef<ValuePickerRef, ValuePickerProps>(
  ({ kind, initialValue: markedValue, onChange }, ref) => {
    const haptics = useHaptics();
    const initialValue = markedValue ?? 0;

    const scrollRef = useAnimatedRef<Animated.ScrollView>();
    const isMovedByHand = useSharedValue(false);
    const lastValue = useSharedValue(initialValue);
    const position = useSharedValue(initialValue);
    const scrolledUnit = useSharedValue(Math.floor(initialValue));
    const lastHapticAt = useRef(0);

    // must not move while the tape is used
    const [first] = useState(() =>
      Math.max(Math.floor(initialValue) - RANGE, 0),
    );
    const [lastUnit] = useState(() =>
      Math.max(Math.ceil(initialValue) + RANGE, MIN_LAST_UNIT),
    );
    const [middleUnit, setMiddleUnit] = useState(Math.floor(initialValue));
    const [width, setWidth] = useState(0);

    const toX = (value: number) => (value - first) * UNIT_WIDTH;

    useImperativeHandle(ref, () => ({
      scrollToValue: (value) => {
        const distance = value - lastValue.value;

        isMovedByHand.value = false;
        lastValue.value = value;

        // the ticks cannot keep up with a long way, only its end is animated
        if (Math.abs(distance) > SLIDE_UNITS) {
          setMiddleUnit(Math.floor(value));
          scrollRef.current?.scrollTo({
            x: toX(value - Math.sign(distance) * SLIDE_UNITS),
            animated: false,
          });
        }

        requestAnimationFrame(() => {
          scrollRef.current?.scrollTo({ x: toX(value), animated: true });
        });
      },
    }));

    const pickValue = (value: number) => {
      onChange(value);

      const now = Date.now();

      if (now - lastHapticAt.current >= HAPTIC_INTERVAL) {
        lastHapticAt.current = now;
        haptics.runNavigateHaptic();
      }
    };

    // stays on the UI thread, JS only hears about new values
    const scrollHandler = useAnimatedScrollHandler({
      // keeps the keyboard, the sheet would drop under the finger with it
      onBeginDrag: () => {
        isMovedByHand.value = true;
      },
      onScroll: ({ contentOffset }) => {
        const x = Math.max(contentOffset.x, 0);
        const ticks = Math.round(x / TICK_WIDTH);
        const unit = first + Math.floor(ticks / 10);

        position.value = first + x / UNIT_WIDTH;

        if (unit !== scrolledUnit.value) {
          scrolledUnit.value = unit;
          scheduleOnRN(setMiddleUnit, unit);
        }

        if (!isMovedByHand.value) return;

        const value = Math.min((first * 10 + ticks) / 10, lastUnit);

        if (value === lastValue.value) return;

        lastValue.value = value;
        scheduleOnRN(pickValue, value);
      },
    });

    const rotation = useDerivedValue(() => -position.value * DEGREES_PER_UNIT);

    const from = Math.max(middleUnit - DRAWN_UNITS, first);
    const to = Math.min(middleUnit + DRAWN_UNITS, lastUnit - 1);

    const units = Array.from(
      { length: Math.max(to - from + 1, 0) },
      (_, index) => from + index,
    );
    const isScale = kind === "scale";

    return (
      <View
        style={[styles.container, isScale && { height: DIAL_HEIGHT }]}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        // the number above it can be typed instead
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {isScale && (
          <View style={StyleSheet.absoluteFill}>
            <Dial ticks={DIAL_TICKS} rotation={rotation}>
              {units.map((unit) => (
                <DialLabel
                  key={unit}
                  number={unit}
                  angle={unit * DEGREES_PER_UNIT}
                />
              ))}
              {/* the other turns of the dial must not show it too */}
              {markedValue !== undefined &&
                Math.abs(markedValue - middleUnit) < 9 && (
                  <DialLine angle={markedValue * DEGREES_PER_UNIT} />
                )}
            </Dial>
          </View>
        )}

        {width > 0 && (
          <Animated.ScrollView
            ref={scrollRef}
            horizontal
            style={isScale ? StyleSheet.absoluteFill : styles.tape}
            contentOffset={{ x: toX(initialValue), y: 0 }}
            contentContainerStyle={{ paddingHorizontal: width / 2 }}
            showsHorizontalScrollIndicator={false}
            bounces={false}
            overScrollMode="never"
            snapToInterval={TICK_WIDTH}
            decelerationRate="normal"
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            onScroll={scrollHandler}
          >
            <View
              style={{
                width: (lastUnit - first) * UNIT_WIDTH,
                height: "100%",
              }}
            >
              {!isScale &&
                units.map((unit) => (
                  <Unit key={unit} unit={unit} left={toX(unit) - 1} />
                ))}
              {!isScale && markedValue !== undefined && (
                <View
                  style={[styles.initialLine, { left: toX(markedValue) - 1 }]}
                />
              )}
            </View>
          </Animated.ScrollView>
        )}

        {!isScale && <Pointer />}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    height: TAPE_HEIGHT + 16,
    paddingTop: 16,
  },
  tape: {
    height: TAPE_HEIGHT,
    backgroundColor: colors.primary,
  },
  unit: {
    position: "absolute",
    top: 0,
  },
  label: {
    position: "absolute",
    top: 68,
    left: 1 - LABEL_WIDTH / 2,
    width: LABEL_WIDTH,
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  initialLine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: INK,
  },
});

export default ValuePicker;
