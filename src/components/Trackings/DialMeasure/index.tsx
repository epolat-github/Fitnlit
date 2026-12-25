import { useEffect, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import {
  formatStatValue,
  getTickStep,
  MeasurementUnit,
} from "../../../utils/tracking";
import Dial, { DialLabel, DialLine, DialRange } from "../Dial";

interface DialMeasureProps {
  /** Every value the dial can turn to, the first one is the start. */
  history: number[];
  value: number;
  unit: MeasurementUnit;
}

const STEPS_PER_TURN = 80;
const STEP_ANGLE = 360 / STEPS_PER_TURN;
/** Half steps, with a number on every second whole one. */
const TICKS = { count: 2 * STEPS_PER_TURN, long: 4, middle: 2 };
/** Steps that can be seen on one side of the pointer. */
const MARGIN = 11;
/** Wider ranges get bigger steps, the numbers must fit in one turn. */
export const MAX_DIAL_STEPS = STEPS_PER_TURN - 2 * MARGIN - 4;

/** A scale whose dial turns to the value; the way from the start is dark. */
const DialMeasure: React.FC<DialMeasureProps> = ({ history, value, unit }) => {
  const start = history[0];

  const { first, step, numbers } = useMemo(() => {
    const min = Math.min(...history);
    const max = Math.max(...history);
    const stepSize = getTickStep(history, MAX_DIAL_STEPS);
    // even, there is a long tick at the top of the dial
    const firstStep = Math.floor((min / stepSize - MARGIN) / 2) * 2;
    const lastStep = Math.ceil(max / stepSize) + MARGIN;

    return {
      first: firstStep * stepSize,
      step: stepSize,
      numbers: Array.from(
        { length: Math.floor((lastStep - firstStep) / 2) + 1 },
        (_, index) => (firstStep + index * 2) * stepSize,
      ).filter((number) => number >= 0),
    };
  }, [history]);

  const current = useSharedValue(value);

  useEffect(() => {
    current.value = withTiming(value, {
      duration: 350,
      easing: Easing.out(Easing.cubic),
    });
  }, [current, value]);

  const toAngle = (number: number) => ((number - first) / step) * STEP_ANGLE;

  const rotation = useDerivedValue(
    () => -((current.value - first) / step) * STEP_ANGLE,
  );
  const startAngle = useDerivedValue(
    () => ((start - current.value) / step) * STEP_ANGLE,
  );

  return (
    <View
      accessible
      accessibilityLabel={`Başlangıç ${formatStatValue(unit, start)}, seçili kayıt ${formatStatValue(unit, value)}`}
    >
      <Dial
        ticks={TICKS}
        rotation={rotation}
        background={<DialRange startAngle={startAngle} />}
      >
        {numbers.map((number) => (
          <DialLabel key={number} number={number} angle={toAngle(number)} />
        ))}
        <DialLine angle={toAngle(start)} />
      </Dial>

      <Text style={styles.start}>Başlangıç {formatStatValue(unit, start)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  start: {
    marginTop: 4,
    fontSize: 14,
    color: "#62606E",
    textAlign: "center",
  },
});

export default DialMeasure;
