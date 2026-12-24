import { useMemo } from "react";
import { Text, View } from "react-native";

import { spacing } from "../../../theme";
import {
  EntryDetailSingleValue,
  MEASUREMENT_TYPES,
} from "../../../types/trackings.type";
import { formatStatValue } from "../../../utils/tracking";

interface ValuesSectionType {
  values: EntryDetailSingleValue[];
}

const ValuesSection: React.FC<ValuesSectionType> = ({ values }) => {
  const formattedValues = useMemo(() => {
    const record = {} as Partial<Record<MEASUREMENT_TYPES, string>>;

    for (const item of values) {
      if (
        item.type === MEASUREMENT_TYPES.FRONT ||
        item.type === MEASUREMENT_TYPES.BACK ||
        item.type === MEASUREMENT_TYPES.SIDE
      )
        continue;

      record[item.type] = item.value;
    }

    return record;
  }, [values]);

  return (
    <View
      style={{
        gap: spacing.medium,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-evenly",
        }}
      >
        <View
          style={{
            flex: 1,
          }}
        >
          <Text style={{ textAlign: "center", color: "#61AAB5" }}>GÖĞÜS</Text>
          <Text style={{ textAlign: "center" }}>
            {formatStatValue("cm", formattedValues[MEASUREMENT_TYPES.CHEST])}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
          }}
        >
          <Text style={{ textAlign: "center", color: "#691783" }}>BEL</Text>
          <Text style={{ textAlign: "center" }}>
            {formatStatValue("cm", formattedValues[MEASUREMENT_TYPES.WAIST])}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
          }}
        >
          <Text style={{ textAlign: "center", color: "#066DA6" }}>KALÇA</Text>
          <Text style={{ textAlign: "center" }}>
            {formatStatValue("cm", formattedValues[MEASUREMENT_TYPES.HIPS])}
          </Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-evenly",
        }}
      >
        <View
          style={{
            flex: 1,
          }}
        >
          <Text style={{ textAlign: "center", color: "#BA6E83" }}>KOL</Text>
          <Text style={{ textAlign: "center" }}>
            {formatStatValue("cm", formattedValues[MEASUREMENT_TYPES.ARM])}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
          }}
        >
          <Text style={{ textAlign: "center", color: "#C98B5D" }}>BALDIR</Text>
          <Text style={{ textAlign: "center" }}>
            {formatStatValue("cm", formattedValues[MEASUREMENT_TYPES.TIGHT])}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
          }}
        >
          <Text style={{ textAlign: "center", color: "#83A26B" }}>KİLO</Text>
          <Text style={{ textAlign: "center" }}>
            {formatStatValue("kg", formattedValues[MEASUREMENT_TYPES.WEIGHT])}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ValuesSection;
