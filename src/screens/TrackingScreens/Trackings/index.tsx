import { AntDesign } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";

import Button from "../../../components/Button";
import SegmentedControl from "../../../components/SegmentedControl";
import EmptyTrackings from "../../../components/Trackings/EmptyTrackings";
import ValuesSection from "../../../components/Trackings/ValuesSection";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useAppDispatch } from "../../../hooks/useAppDispatch";
import { useAppSelector } from "../../../hooks/useAppSelector";
import { TrackingStackNavigationType } from "../../../navigation/TrackingStackNavigator";
import {
  getTrackingsAction,
  selectTrackings,
} from "../../../slices/trackingsSlice";
import { spacing } from "../../../theme";
import {
  EntryDetailSingleValue,
  MEASUREMENT_TYPES,
  MeasurementKey,
} from "../../../types/trackings.type";
import {
  formatDifference,
  formatEntryDate,
  formatStatValue,
  getChartValues,
  MeasurementUnit,
} from "../../../utils/tracking";

const MEASUREMENTS: {
  key: MeasurementKey;
  type: MEASUREMENT_TYPES;
  unit: MeasurementUnit;
  startLabel: string;
  differenceLabel: string;
  /** Only the measurements with a color are drawn on the chart. */
  chartColor?: string;
}[] = [
  {
    key: "WEIGHT",
    type: MEASUREMENT_TYPES.WEIGHT,
    unit: "kg",
    startLabel: "Başlangıç Kilosu",
    differenceLabel: "Kilo Farkı",
    chartColor: "131, 162, 107",
  },
  {
    key: "CHEST",
    type: MEASUREMENT_TYPES.CHEST,
    unit: "cm",
    startLabel: "Başlangıç Göğüs",
    differenceLabel: "Göğüs Farkı",
    chartColor: "97, 170, 181",
  },
  {
    key: "WAIST",
    type: MEASUREMENT_TYPES.WAIST,
    unit: "cm",
    startLabel: "Başlangıç Beli",
    differenceLabel: "Bel Farkı",
  },
  {
    key: "HIPS",
    type: MEASUREMENT_TYPES.HIPS,
    unit: "cm",
    startLabel: "Başlangıç Kalçası",
    differenceLabel: "Kalça Farkı",
    chartColor: "6, 109, 166",
  },
  {
    key: "ARM",
    type: MEASUREMENT_TYPES.ARM,
    unit: "cm",
    startLabel: "Başlangıç Kolu",
    differenceLabel: "Kol Farkı",
  },
  {
    key: "TIGHT",
    type: MEASUREMENT_TYPES.TIGHT,
    unit: "cm",
    startLabel: "Başlangıç Baldırı",
    differenceLabel: "Baldır Farkı",
  },
];

const Trackings = () => {
  const navigation = useNavigation<TrackingStackNavigationType<"Trackings">>();

  const { showSnackbar } = useSnackbarContext();

  const dispatch = useAppDispatch();
  const trackings = useAppSelector(selectTrackings);

  const [selectedTab, setSelectedTab] = useState<"MY_STATS" | "MY_ENTRIES">(
    "MY_STATS",
  );

  const [hasError, setHasError] = useState(false);

  const myStats = useMemo(() => {
    if (!trackings) return [];

    return MEASUREMENTS.flatMap(
      ({ key, unit, startLabel, differenceLabel }) => [
        {
          name: startLabel,
          value: formatStatValue(unit, trackings.summary[`start${key}`]),
        },
        {
          name: differenceLabel,
          value: formatDifference(unit, trackings.summary[`difference${key}`]),
        },
      ],
    );
  }, [trackings]);

  const chartDatasets = useMemo(
    () =>
      MEASUREMENTS.flatMap(({ key, chartColor }) => {
        const data =
          chartColor && getChartValues(trackings?.graphData ?? [], key);

        if (!data) return [];

        return {
          data,
          color: (opacity = 1) => `rgba(${chartColor}, ${opacity})`,
        };
      }),
    [trackings],
  );

  const getTrackingsHandler = useCallback(async () => {
    try {
      setHasError(false);
      await dispatch(getTrackingsAction()).unwrap();
    } catch (err: any) {
      setHasError(true);
      showSnackbar(err?.message, {
        variant: "error",
      });
    }
  }, [dispatch, showSnackbar]);

  useEffect(() => {
    getTrackingsHandler();
  }, [getTrackingsHandler]);

  const navigateToEntryDetails = (entryDate: string) => {
    navigation.navigate("EntryDetails", {
      entryDate,
    });
  };

  const navigateToUpdateMeasurements = () => {
    navigation.navigate("UpdateMeasurements");
  };

  if (!trackings) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: spacing.large,
        }}
      >
        <StatusBar style="light" />
        {hasError ? (
          <Button text="Tekrar dene" onPress={getTrackingsHandler} />
        ) : (
          <ActivityIndicator />
        )}
      </View>
    );
  }

  const latestEntry = trackings.graphData.at(-1);

  // a new account has no measurements yet
  if (!latestEntry) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="always">
        <StatusBar style="light" />
        <EmptyTrackings onAddPress={navigateToUpdateMeasurements} />
      </ScrollView>
    );
  }

  const valuesData: EntryDetailSingleValue[] = MEASUREMENTS.map(
    ({ key, type }) => ({ type, value: String(latestEntry[key]) }),
  );

  return (
    <ScrollView contentInsetAdjustmentBehavior="always">
      <StatusBar style="light" />
      <View
        style={{
          flex: 1,
          // gap: spacing.large,
          paddingBottom: spacing.large,
          paddingTop: spacing.large,
        }}
      >
        {/* Chart Section */}
        {chartDatasets.length > 0 && (
          <View style={{ height: 250 }}>
            <LineChart
              data={{
                labels: trackings.graphData.map(({ EntryNumber }) =>
                  trackings.graphData.length > 4
                    ? `${EntryNumber}`
                    : `Girdi ${EntryNumber}`,
                ),
                datasets: chartDatasets,
              }}
              fromZero
              width={Dimensions.get("window").width}
              height={230}
              chartConfig={{
                backgroundColor: "#fff",
                backgroundGradientFrom: "#fff",
                backgroundGradientTo: "#fff",
                color: (opacity = 1) => `rgba(85, 0, 255, ${opacity})`,
                labelColor: () => "gray",
                propsForDots: {
                  r: "6",
                  strokeWidth: "2",
                },
              }}
              bezier
            />
          </View>
        )}

        <View
          style={{
            paddingHorizontal: spacing.medium,
            gap: spacing.large,
          }}
        >
          {/* Values Section */}
          <ValuesSection values={valuesData} />

          <Button
            text="Ölçülerimi Güncelle"
            onPress={navigateToUpdateMeasurements}
          />

          {/* Detailed stats section */}
          <View style={{ gap: spacing.large }}>
            <SegmentedControl
              options={[
                { label: "Ölçülerim", value: "MY_STATS" },
                { label: "Girdilerim", value: "MY_ENTRIES" },
              ]}
              value={selectedTab}
              onChange={setSelectedTab}
            />

            {selectedTab === "MY_STATS" &&
              myStats.map((stat) => (
                <View
                  key={stat.name}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: spacing.small,
                  }}
                >
                  <Text>{stat.name}</Text>
                  <Text>{stat.value}</Text>
                </View>
              ))}

            {selectedTab === "MY_ENTRIES" &&
              trackings.allEntries.length === 0 && (
                <Text style={{ color: "gray", textAlign: "center" }}>
                  Kilonuzu girdiğiniz günler burada listelenir.
                </Text>
              )}

            {selectedTab === "MY_ENTRIES" &&
              trackings.allEntries.map((entry, index) => (
                <Pressable
                  key={`entry-${index}`}
                  onPress={() => navigateToEntryDetails(entry.date)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottomColor: "gray",
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    paddingBottom: spacing.medium,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "column",
                      alignItems: "flex-start",
                      paddingHorizontal: spacing.small,
                      gap: spacing.tiny,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        gap: spacing.medium,
                        alignItems: "center",
                      }}
                    >
                      <Text style={{ fontSize: 16 }}>
                        {formatStatValue("kg", entry.weight)}
                      </Text>
                      {index === trackings.allEntries.length - 1 && (
                        <View
                          style={{
                            backgroundColor: "#C4D6B0",
                            padding: spacing.small,
                            borderRadius: spacing.medium,
                          }}
                        >
                          <Text style={{ fontSize: 12 }}>İlk girdi</Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ color: "gray" }}>
                      {formatEntryDate(entry.date)}
                    </Text>
                  </View>

                  <AntDesign name="caret-right" size={18} color="lightgray" />
                </Pressable>
              ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default Trackings;
