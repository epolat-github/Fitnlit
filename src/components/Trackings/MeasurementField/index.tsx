import { ComponentRef, useEffect, useRef, useState } from "react";
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { colors, spacing } from "../../../theme";
import { MeasurementKey } from "../../../types/trackings.type";
import {
  formatChange,
  formatNumber,
  MEASUREMENTS,
  parseMeasurement,
} from "../../../utils/tracking";
import FieldMessage from "../FieldMessage";

/** A bigger change than this part of the last value is probably a typo. */
const UNLIKELY_CHANGE = 0.2;
/** "7" is on its way to "79", so a message waits until the typing stops. */
const MESSAGE_DELAY = 800;

interface MeasurementFieldProps {
  measurement: MeasurementKey;
  text: string;
  lastValue?: number;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

const MeasurementField: React.FC<MeasurementFieldProps> = ({
  measurement,
  text,
  lastValue,
  onChangeText,
  onFocus,
  onLayout,
}) => {
  const { label, unit } = MEASUREMENTS[measurement];
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [isFocused, setIsFocused] = useState(false);
  const [canShowMessage, setCanShowMessage] = useState(false);

  const getProblem = () => {
    if (!text.trim()) return undefined;

    const value = parseMeasurement(text) ?? 0;

    if (value <= 0) return "Lütfen geçerli bir sayı girin";

    if (
      lastValue !== undefined &&
      Math.abs(value - lastValue) / lastValue > UNLIKELY_CHANGE
    ) {
      return `Son kaydınız ${formatNumber(lastValue)} ${unit}, emin misiniz?`;
    }

    return undefined;
  };

  const problem = getProblem();
  const value = parseMeasurement(text) ?? 0;

  // a corrected value starts over
  if (!problem && canShowMessage) setCanShowMessage(false);

  useEffect(() => {
    if (!problem) return;

    const timeout = setTimeout(() => setCanShowMessage(true), MESSAGE_DELAY);

    return () => clearTimeout(timeout);
  }, [problem, text]);

  const getChange = () => {
    if (lastValue === undefined || !value || problem) return "";
    if (value === lastValue) return " · aynı";

    return ` · ${formatChange(unit, lastValue, value)}`;
  };

  const last =
    lastValue === undefined
      ? "Henüz kayıt yok"
      : `Son: ${formatNumber(lastValue)} ${unit}`;

  return (
    <View style={styles.container} onLayout={onLayout}>
      <Pressable
        accessible={false}
        onPress={() => inputRef.current?.focus()}
        style={styles.row}
      >
        <View style={styles.texts}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.last}>
            {last}
            <Text style={styles.change}>{getChange()}</Text>
          </Text>
        </View>

        <View style={[styles.field, isFocused && styles.focusedField]}>
          <TextInput
            ref={inputRef}
            value={text}
            onChangeText={onChangeText}
            onFocus={() => {
              setIsFocused(true);
              onFocus();
            }}
            onBlur={() => {
              setIsFocused(false);
              if (problem) setCanShowMessage(true);
            }}
            placeholder="–"
            placeholderTextColor="#6B6878"
            keyboardType="decimal-pad"
            maxLength={6}
            selectionColor={colors.primary}
            maxFontSizeMultiplier={1.2}
            accessibilityLabel={`${label}, ${unit}. ${last}`}
            style={styles.input}
          />
          <Text style={styles.unit} maxFontSizeMultiplier={1.2}>
            {unit}
          </Text>
        </View>
      </Pressable>

      <FieldMessage
        message={canShowMessage ? problem : undefined}
        isError={value <= 0}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: "#ECEAF3",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.medium,
    // here instead of around it, so that the whole line can be pressed
    paddingVertical: spacing.small,
  },
  texts: {
    flexShrink: 1,
    gap: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
  },
  last: {
    fontSize: 14,
    color: "#62606E",
  },
  change: {
    fontWeight: "600",
    color: colors.primary,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    width: 128,
    height: 46,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#F5F3FC",
    backgroundColor: "#F5F3FC",
  },
  focusedField: {
    borderColor: colors.primary,
  },
  input: {
    flex: 1,
    height: "100%",
    padding: 0,
    fontSize: 22,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    textAlign: "right",
    color: "#000",
  },
  unit: {
    fontSize: 14,
    fontWeight: "500",
    color: "#62606E",
  },
});

export default MeasurementField;
