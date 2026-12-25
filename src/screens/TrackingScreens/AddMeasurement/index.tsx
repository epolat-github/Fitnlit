import { useNavigation, useRoute } from "@react-navigation/native";
import { ComponentRef, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "../../../components/Button";
import ValuePicker, {
  ValuePickerRef,
} from "../../../components/Trackings/ValuePicker";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import {
  TrackingStackNavigationRouteProp,
  TrackingStackNavigationType,
} from "../../../navigation/TrackingStackNavigator";
import { useAddTrackingEntry, useTrackings } from "../../../queries/trackings";
import { colors, spacing } from "../../../theme";
import { MEASUREMENT_TYPES } from "../../../types/trackings.type";
import {
  formatChange,
  formatNumber,
  getMeasurementHistory,
  MEASUREMENTS,
  parseMeasurement,
} from "../../../utils/tracking";

/** "79,0" instead of "79", the number must not get narrower on the tape. */
const formatWithDecimal = (value: number) =>
  Number.isInteger(value) ? `${value},0` : formatNumber(value);

/** Adds a single measurement, starting from its last value. */
const AddMeasurement = () => {
  const navigation =
    useNavigation<TrackingStackNavigationType<"AddMeasurement">>();
  const { params } =
    useRoute<TrackingStackNavigationRouteProp<"AddMeasurement">>();
  const { bottom } = useSafeAreaInsets();
  const { showSnackbar } = useSnackbarContext();

  const { data: trackings } = useTrackings();
  const { mutateAsync: addTrackingEntry, isPending } = useAddTrackingEntry();

  const { label, unit } = MEASUREMENTS[params.measurement];

  // the saved value must not become the last one while the sheet closes
  const [lastValue] = useState(() =>
    getMeasurementHistory(trackings?.graphData ?? [], params.measurement).at(
      -1,
    ),
  );
  const [text, setText] = useState(
    lastValue === undefined ? "" : formatWithDecimal(lastValue),
  );
  const pickerRef = useRef<ValuePickerRef>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const value = parseMeasurement(text.trim()) ?? 0;
  const isValid = value > 0;

  const changeText = (nextText: string) => {
    setText(nextText);

    const next = parseMeasurement(nextText.trim()) ?? 0;

    // the first digits are not the value yet, "10" can still become "102"
    if (next >= Math.max((lastValue ?? 0) / 2, 10)) {
      pickerRef.current?.scrollToValue(next);
    }
  };

  const changeByPicker = (next: number) => {
    const nextText = formatWithDecimal(next);

    setText(nextText);

    // the cursor would stay in the middle of the new number
    if (inputRef.current?.isFocused()) {
      requestAnimationFrame(() =>
        inputRef.current?.setSelection(nextText.length, nextText.length),
      );
    }
  };

  const save = async () => {
    try {
      await addTrackingEntry({
        trackings: [
          // the API expects a dot as the decimal separator
          { type: MEASUREMENT_TYPES[params.measurement], value: String(value) },
        ],
      });

      showSnackbar(`${label} ölçünüz kaydedildi`, { variant: "success" });
      navigation.goBack();
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    }
  };

  const getDescription = () => {
    if (lastValue === undefined) return `İlk ${label.toLowerCase()} kaydınız`;
    if (!isValid) return `Son kayıt ${formatNumber(lastValue)} ${unit}`;
    if (value === lastValue) return "Son kaydınızla aynı";

    return `Son kayıttan beri ${formatChange(unit, lastValue, value)}`;
  };

  return (
    <View
      style={[
        styles.container,
        // iOS keeps the sheet above the edge of the screen itself
        { paddingBottom: Platform.OS === "ios" ? 0 : bottom + spacing.small },
      ]}
    >
      <Text style={styles.title}>{label}</Text>

      <View>
        <View style={styles.valueRow}>
          <View>
            {/* The number itself, drawn together with its unit. The text of the
                field would be there earlier and overlap the unit. */}
            <Text
              style={[styles.value, styles.number, !text && styles.placeholder]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {text || "0"}
            </Text>
            <TextInput
              ref={inputRef}
              value={text}
              onChangeText={changeText}
              onEndEditing={() => {
                if (isValid) pickerRef.current?.scrollToValue(value);
              }}
              // the first value is far from the start of the tape
              autoFocus={lastValue === undefined}
              keyboardType="decimal-pad"
              maxLength={6}
              selectTextOnFocus
              selectionColor={colors.primary}
              accessibilityLabel={`${label}, ${unit}`}
              maxFontSizeMultiplier={1.1}
              style={[styles.value, styles.input, !text && styles.emptyInput]}
            />
          </View>
          <Text style={styles.unit} maxFontSizeMultiplier={1.1}>
            {unit}
          </Text>
        </View>
        <Text style={styles.description}>{getDescription()}</Text>
      </View>

      <ValuePicker
        ref={pickerRef}
        kind={params.measurement === "WEIGHT" ? "scale" : "tape"}
        initialValue={lastValue}
        onChange={changeByPicker}
      />

      <View style={styles.actions}>
        <Button
          text="Kaydet"
          onPress={save}
          disabled={!isValid}
          isLoading={isPending}
        />
        <Pressable
          onPress={() => navigation.replace("UpdateMeasurements")}
          disabled={isPending}
          accessibilityRole="button"
          style={styles.link}
        >
          <Text style={styles.linkText}>Bütün ölçüleri gir</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.medium,
    paddingTop: spacing.large + spacing.small,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
  valueRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "baseline",
    gap: spacing.tiny,
  },
  // only shows the cursor; wide enough to never scroll its text
  input: {
    color: "transparent",
    position: "absolute",
    top: 0,
    bottom: 0,
    left: -80,
    right: -80,
  },
  // the cursor stands before the gray 0, which is about 46 wide
  emptyInput: {
    transform: [{ translateX: -25 }],
  },
  placeholder: {
    color: "#C4C4C6",
  },
  number: {
    // room for the cursor
    paddingHorizontal: 5,
  },
  value: {
    padding: 0,
    fontSize: 72,
    fontWeight: "700",
    // no letter spacing: iOS reuses the field and keeps it in the next form
    fontVariant: ["tabular-nums"],
    textAlign: "center",
    color: "#000",
  },
  unit: {
    fontSize: 24,
    fontWeight: "600",
    color: "#62606E",
  },
  description: {
    fontSize: 15,
    color: "#62606E",
    textAlign: "center",
  },
  actions: {
    paddingTop: spacing.medium,
    paddingHorizontal: spacing.medium,
  },
  link: {
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  linkText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.primary,
  },
});

export default AddMeasurement;
