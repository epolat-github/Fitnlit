import Slider from "@react-native-community/slider";
import { useNavigation, useRoute } from "@react-navigation/native";
import { startTransition, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

import Button from "../../../components/Button";
import Fade from "../../../components/Fade";
import DialMeasure, {
  MAX_DIAL_STEPS,
} from "../../../components/Trackings/DialMeasure";
import InstrumentMorph, {
  InstrumentReading,
} from "../../../components/Trackings/InstrumentMorph";
import MeasurementTabs from "../../../components/Trackings/MeasurementTabs";
import TapeMeasure, {
  MAX_TAPE_STEPS,
} from "../../../components/Trackings/TapeMeasure";
import useContentSlide, { getSlideStyle } from "../../../hooks/useContentSlide";
import { useHaptics } from "../../../hooks/useHaptics";
import useInstrumentMorph from "../../../hooks/useInstrumentMorph";
import {
  TrackingStackNavigationRouteProp,
  TrackingStackNavigationType,
} from "../../../navigation/TrackingStackNavigator";
import { useTrackings } from "../../../queries/trackings";
import { colors, spacing } from "../../../theme";
import { MeasurementKey } from "../../../types/trackings.type";
import {
  formatChange,
  formatNumber,
  getMeasurementHistory,
  getTickStep,
  MEASUREMENT_KEYS,
  MEASUREMENTS,
} from "../../../utils/tracking";

const getTapeReading = (
  history: number[],
  value: number,
): InstrumentReading => ({
  value,
  start: history[0],
  step: getTickStep(history, MAX_TAPE_STEPS),
  unit: "cm",
});

const getScaleReading = (
  history: number[],
  value: number,
): InstrumentReading => ({
  value,
  start: history[0],
  step: getTickStep(history, MAX_DIAL_STEPS),
  unit: "kg",
});

const MeasurementHistory = () => {
  const navigation =
    useNavigation<TrackingStackNavigationType<"MeasurementHistory">>();
  const { params } =
    useRoute<TrackingStackNavigationRouteProp<"MeasurementHistory">>();
  const haptics = useHaptics();

  const { data: trackings } = useTrackings();

  // the tabs change at once, the content after it has slid out
  const [selected, setSelected] = useState(params.measurement);
  const [measurement, setMeasurement] = useState(params.measurement);
  const { slide, place, contentStyle } = useContentSlide();
  // a tape that is about to bend must not start to slide away first
  const isTapeStill = useSharedValue(false);
  const tapeContentStyle = useAnimatedStyle(() =>
    getSlideStyle(isTapeStill.value ? 0 : place.value),
  );
  // the slider stays when both measurements have the same entries
  const isSliderStill = useSharedValue(false);
  const sliderContentStyle = useAnimatedStyle(() =>
    getSlideStyle(isSliderStill.value ? 0 : place.value),
  );
  // empty shows the latest entry, also after a new one is added
  const [pickedIndex, setPickedIndex] = useState<number>();
  const [sliderVersion, setSliderVersion] = useState(0);

  const history = useMemo(
    () => getMeasurementHistory(trackings?.graphData ?? [], measurement),
    [measurement, trackings],
  );

  const weights = useMemo(
    () => getMeasurementHistory(trackings?.graphData ?? [], "WEIGHT"),
    [trackings],
  );
  const isWeight = measurement === "WEIGHT";

  // the tape keeps its last measurement while something else is shown
  const [tapeMeasurement, setTapeMeasurement] = useState<MeasurementKey>(
    isWeight ? "WAIST" : measurement,
  );

  if (!isWeight && history.length > 0 && tapeMeasurement !== measurement) {
    setTapeMeasurement(measurement);
  }

  const tapeHistory = useMemo(
    () => getMeasurementHistory(trackings?.graphData ?? [], tapeMeasurement),
    [tapeMeasurement, trackings],
  );

  const { label, unit } = MEASUREMENTS[measurement];
  const lastIndex = history.length - 1;
  const index = Math.min(pickedIndex ?? lastIndex, lastIndex);
  const value = history[index];

  /** Of the picked entry, or of the last one when the entries are not the same. */
  const getPickedValue = (values: number[]) =>
    values.length === history.length
      ? values[index]
      : values[values.length - 1];

  // What the pressed tab has no use for leaves together with the old number.
  // Without this it would only leave after the number has been replaced.
  const selectedCount = useMemo(
    () => getMeasurementHistory(trackings?.graphData ?? [], selected).length,
    [selected, trackings],
  );

  const weight = isWeight ? value : getPickedValue(weights);
  const tapeValue =
    measurement === tapeMeasurement && value !== undefined
      ? value
      : getPickedValue(tapeHistory);

  const {
    bend,
    morph,
    startMorph,
    switchTo,
    morphStyle,
    tapeStyle,
    scaleStyle,
  } = useInstrumentMorph(isWeight);

  // only to have it drawn before the first time, it is not updated by the slider
  const [firstReadings] = useState(() =>
    weights.length > 0 && tapeHistory.length > 0
      ? {
          tape: getTapeReading(tapeHistory, tapeValue),
          scale: getScaleReading(weights, weight),
        }
      : undefined,
  );
  const readings = morph ?? firstReadings;

  // drawing what cannot be seen yet would hold back the opening of the page
  const [isHiddenDrawn, setIsHiddenDrawn] = useState(false);

  useEffect(
    () =>
      navigation.addListener("transitionEnd", ({ data }) => {
        if (!data.closing) startTransition(() => setIsHiddenDrawn(true));
      }),
    [navigation],
  );

  /** The tape becomes the scale or the other way, if both can be seen. */
  const changeInstrument = (key: MeasurementKey) => {
    const isToScale = key === "WEIGHT";
    const nextHistory = getMeasurementHistory(trackings?.graphData ?? [], key);
    const nextValue = getPickedValue(nextHistory);

    // without a value the instrument only fades out
    if (nextValue === undefined) return;

    if (value === undefined) {
      switchTo(isToScale);
      return;
    }

    if (isToScale) {
      startMorph({
        tape: getTapeReading(tapeHistory, tapeValue),
        scale: getScaleReading(nextHistory, nextValue),
        isToScale,
      });
      return;
    }

    if (selected !== "WEIGHT") return;

    // drawn behind the scale until it is needed
    setTapeMeasurement(key);
    startMorph({
      tape: getTapeReading(nextHistory, nextValue),
      scale: getScaleReading(weights, weight),
      isToScale,
    });
  };

  const selectMeasurement = (key: MeasurementKey) => {
    if (key === selected) return;

    const isAfter =
      MEASUREMENT_KEYS.indexOf(key) > MEASUREMENT_KEYS.indexOf(selected);
    const hasSameEntries =
      getMeasurementHistory(trackings?.graphData ?? [], key).length ===
      history.length;

    haptics.runNavigateHaptic();
    setSelected(key);
    // it can be pressed before the page has opened
    setIsHiddenDrawn(true);
    isSliderStill.value = hasSameEntries;
    isTapeStill.value = key === "WEIGHT" || selected === "WEIGHT";
    // drawing it must not hold back the animations that start now
    requestAnimationFrame(() => changeInstrument(key));
    slide(isAfter ? 1 : -1, () => {
      setMeasurement(key);

      if (hasSameEntries) return;

      setPickedIndex(undefined);
      if (pickedIndex !== undefined) setSliderVersion((used) => used + 1);
    });
  };

  const selectEntry = (nextIndex: number) => {
    if (nextIndex === index) return;

    haptics.runNavigateHaptic();
    setPickedIndex(nextIndex === lastIndex ? undefined : nextIndex);
  };

  const addMeasurement = () => {
    // the new value is the latest one
    setPickedIndex(undefined);
    navigation.navigate("AddMeasurement", { measurement });
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <MeasurementTabs selected={selected} onSelect={selectMeasurement} />

      {/* only what changes between the measurements moves */}
      <Animated.View style={[styles.valueSection, contentStyle]}>
        {value === undefined ? (
          <>
            <Text style={styles.emptyTitle}>{label} ölçünüz yok</Text>
            <Text style={styles.change}>
              İlk değeri ekleyin, değişimini burada görün.
            </Text>
          </>
        ) : (
          <>
            <Text
              style={styles.value}
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
            >
              {formatNumber(value)}
              <Text style={styles.unit}> {unit}</Text>
            </Text>
            <Text style={styles.change}>
              {index === 0
                ? "Başlangıç ölçünüz"
                : `Başlangıçtan beri ${formatChange(unit, history[0], value)}`}
            </Text>
          </>
        )}
      </Animated.View>

      {/* all of them are there once the page has opened, drawing one while it is
          needed would stutter */}
      <View style={styles.instrument}>
        <Fade isVisible={value !== undefined && selectedCount > 0}>
          {weights.length > 0 && (isWeight || isHiddenDrawn) && (
            <Animated.View
              style={[StyleSheet.absoluteFill, scaleStyle]}
              accessibilityElementsHidden={!isWeight}
              importantForAccessibility={
                isWeight ? "auto" : "no-hide-descendants"
              }
            >
              <DialMeasure history={weights} value={weight} unit="kg" />
            </Animated.View>
          )}
          {tapeHistory.length > 0 && (!isWeight || isHiddenDrawn) && (
            <Animated.View
              style={[StyleSheet.absoluteFill, tapeStyle]}
              accessibilityElementsHidden={isWeight}
              importantForAccessibility={
                isWeight ? "no-hide-descendants" : "auto"
              }
            >
              <TapeMeasure
                measurement={tapeMeasurement}
                history={tapeHistory}
                value={tapeValue}
                unit="cm"
                contentStyle={tapeContentStyle}
              />
            </Animated.View>
          )}
          {readings && isHiddenDrawn && (
            <Animated.View
              style={[StyleSheet.absoluteFill, morphStyle]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <InstrumentMorph
                bend={bend}
                tape={readings.tape}
                scale={readings.scale}
              />
            </Animated.View>
          )}
        </Fade>
      </View>

      <View style={styles.history}>
        <Fade isVisible={lastIndex > 0 && selectedCount > 1}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderTitle}>Geçmişe kaydır</Text>
            <Animated.Text style={[styles.sliderCount, sliderContentStyle]}>
              Kayıt {index + 1} / {history.length}
            </Animated.Text>
          </View>
          <Animated.View style={sliderContentStyle}>
            <Slider
              // a used slider ignores a new value, so it is replaced while it
              // cannot be seen
              key={`${sliderVersion}-${history.length}`}
              minimumValue={0}
              maximumValue={Math.max(lastIndex, 1)}
              step={1}
              value={Math.max(index, 0)}
              onValueChange={selectEntry}
              minimumTrackTintColor={colors.primary}
              tapToSeek
              accessibilityLabel="Kayıt"
              style={styles.slider}
            />
          </Animated.View>
        </Fade>
      </View>

      <View style={styles.section}>
        <Button text={`${label} ölçümü ekle`} onPress={addMeasurement} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    gap: spacing.large,
    paddingVertical: spacing.medium,
  },
  // the heights are fixed, so that nothing below moves between measurements
  instrument: {
    height: 158,
  },
  history: {
    height: 70,
    marginHorizontal: spacing.medium,
  },
  valueSection: {
    height: 142,
    justifyContent: "flex-end",
    alignItems: "center",
    gap: spacing.tiny,
    paddingHorizontal: spacing.medium,
  },
  value: {
    fontSize: 88,
    fontWeight: "700",
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
  },
  unit: {
    fontSize: 26,
    fontWeight: "600",
    letterSpacing: 0,
    color: "#62606E",
  },
  change: {
    fontSize: 16,
    color: "#62606E",
  },
  section: {
    paddingHorizontal: spacing.medium,
  },
  sliderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sliderTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  sliderCount: {
    fontSize: 15,
    color: "#62606E",
    fontVariant: ["tabular-nums"],
  },
  slider: {
    width: "100%",
    height: 44,
    marginTop: spacing.small,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
});

export default MeasurementHistory;
