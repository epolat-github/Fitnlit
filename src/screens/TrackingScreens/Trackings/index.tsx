import { AntDesign } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import moment from "moment";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LineChart as NewLineChart } from "react-native-chart-kit";
import { Circle, Svg } from "react-native-svg";

import Button from "../../../components/Button";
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
} from "../../../types/trackings.type";
import { formatEntryDate, formatStatValue } from "../../../utils/tracking";

const MY_STATS = [
  {
    name: "Start Weight",
    value: "90 KG",
  },
  {
    name: "Weight Difference",
    value: "0 KG",
  },
  {
    name: "Start Chest",
    value: "0 CM",
  },
  {
    name: "Chest Difference",
    value: "0 CM",
  },
  {
    name: "Start Waist",
    value: "0 CM",
  },
  {
    name: "Waist Difference",
    value: "0 CM",
  },
  {
    name: "Start Hips",
    value: "0 CM",
  },
  {
    name: "Hips Difference",
    value: "0 CM",
  },
  {
    name: "Start Arm",
    value: "0 CM",
  },
  {
    name: "Arm Difference",
    value: "0 CM",
  },
  {
    name: "Start Thigh",
    value: "0 CM",
  },
  {
    name: "Thigh Difference",
    value: "0 CM",
  },
];

const MY_ENTRIES = [
  {
    id: "052864e8-ac5a-4c28-8c51-76c42e62cccc",
    weight: "90 kg",
    date: moment("04/01/2024", "DD/MM/YYYY").format("Do MMM"),
  },
  {
    id: "052864e8-ac5a-4c28-8c51-76c42e62cdcc",
    weight: "85 kg",
    date: moment("08/01/2024", "DD/MM/YYYY").format("Do MMM"),
  },
  {
    id: "052864e8-ac5a-4c28-8c51-76d42e62cdcc",
    weight: "83 kg",
    date: moment("10/01/2024", "DD/MM/YYYY").format("Do MMM"),
  },
];

interface DecoratorProps {
  x: any;
  y: any;
  combinedData: {
    data: number[];
    svg: {
      stroke: string;
      strokeWidth: number;
    };
  }[];
}

const min = 1;
const max = 10000000;

const uniqueKey = (index: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min + index;
};

export const MultipleLinesChartDecorator = (props: Partial<DecoratorProps>) => {
  const { x, y, combinedData } = props as DecoratorProps;

  return (
    <>
      {combinedData?.map((item, index) => {
        return (
          <Svg key={uniqueKey(index)}>
            {item.data.map((value, index) => (
              <Circle
                key={uniqueKey(index)}
                cx={x(index)}
                cy={y(value)}
                r={4}
                stroke={item.svg.stroke}
                strokeWidth={2}
                fill="white"
              />
            ))}
          </Svg>
        );
      })}
    </>
  );
};

const Trackings = () => {
  // const data = [50, 10, 40, 95, -4, -24, 85, 91, 35, 53, -53, 24, 50, -20, -80];
  const navigation = useNavigation<TrackingStackNavigationType<"Trackings">>();

  const { showSnackbar } = useSnackbarContext();

  const dispatch = useAppDispatch();
  const trackings = useAppSelector(selectTrackings);

  const [selectedTab, setSelectedTab] = useState<"MY_STATS" | "MY_ENTRIES">(
    "MY_STATS",
  );

  const myStats = useMemo(() => {
    if (!trackings) return [];

    const { summary } = trackings;

    return [
      {
        name: "Başlangıç Kilosu",
        value: formatStatValue("kg", 90),
      },
      {
        name: "Kilo Farkı",
        value: formatStatValue("kg", 0),
      },
      {
        name: "Başlangıç Göğüs",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Göğüs Farkı",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Başlangıç Beli",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Bel Farkı",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Başlangıç Kalçası",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Kalça Farkı",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Başlangıç Kolu",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Kol Farkı",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Başlangıç Baldırı",
        value: formatStatValue("cm", 0),
      },
      {
        name: "Baldır Farkı",
        value: formatStatValue("cm", 0),
      },
    ];
  }, [trackings]);

  const contentInset = { top: 20, bottom: 20, left: 20, right: 20 };

  const data = [
    {
      data: [10, 20, 30, 25],
      svg: {
        stroke: "red",
        strokeWidth: 3,
      },
    },
    {
      data: [15, 25, 35, 10],
      svg: {
        stroke: "blue",
        strokeWidth: 3,
      },
    },
  ];

  const getTrackingsHandler = useCallback(async () => {
    try {
      await dispatch(getTrackingsAction()).unwrap();
    } catch (err: any) {
      showSnackbar(err?.message, {
        variant: "error",
      });
    }
  }, [dispatch, showSnackbar]);

  useEffect(() => {
    getTrackingsHandler();
  }, [getTrackingsHandler]);

  console.log(trackings);

  const navigateToEntryDetails = (entryDate: string) => {
    navigation.navigate("EntryDetails", {
      entryDate,
    });
  };

  const navigateToUpdateMeasurements = () => {
    navigation.navigate("UpdateMeasurements");
  };

  if (!trackings) return null;

  const valuesData: EntryDetailSingleValue[] = [
    {
      type: MEASUREMENT_TYPES.ARM,
      value: trackings.graphData[trackings.graphData.length - 1].ARM.toString(),
    },
    {
      type: MEASUREMENT_TYPES.CHEST,
      value:
        trackings.graphData[trackings.graphData.length - 1].CHEST.toString(),
    },
    {
      type: MEASUREMENT_TYPES.HIPS,
      value:
        trackings.graphData[trackings.graphData.length - 1].HIPS.toString(),
    },
    {
      type: MEASUREMENT_TYPES.TIGHT,
      value:
        trackings.graphData[trackings.graphData.length - 1].TIGHT.toString(),
    },
    {
      type: MEASUREMENT_TYPES.WAIST,
      value:
        trackings.graphData[trackings.graphData.length - 1].WAIST.toString(),
    },
    {
      type: MEASUREMENT_TYPES.WEIGHT,
      value:
        trackings.graphData[trackings.graphData.length - 1].WEIGHT.toString(),
    },
  ];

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
        <View
          style={{
            height: 250,
            flexDirection: "row",
            // paddingHorizontal: spacing.small,
          }}
        >
          {/* <YAxis
            data={[10, 15, 20, 25, 30, 35]}
            contentInset={contentInset}
            svg={{
              fill: "grey",
              fontSize: 10,
              fontWeight: "bold",
            }}
            numberOfTicks={7}
            // formatLabel={(value) => `${value}ºC`}
          /> */}
          <NewLineChart
            data={{
              labels: trackings.graphData.map(
                (data) => `Girdi ${data.EntryNumber}`,
              ),
              datasets: [
                {
                  data: trackings.graphData.map((data) => data.CHEST),
                  // strokeWidth: 3,
                  color: (opacity = 1) => `rgba(97, 170, 181, ${opacity})`,
                },
                {
                  data: trackings.graphData.map((data) => data.WEIGHT),
                  color: (opacity = 1) => `rgba(105, 23, 131, ${opacity})`,
                },
                {
                  data: trackings.graphData.map((data) => data.HIPS),
                  color: (opacity = 1) => `rgba(6, 109, 166, ${opacity})`,
                },
              ],
            }}
            fromZero
            width={Dimensions.get("window").width + 30} // from react-native
            height={230}
            // yAxisLabel="$"
            // yAxisSuffix="k"
            chartConfig={{
              backgroundColor: "#fff",
              backgroundGradientFrom: "#fff",
              backgroundGradientTo: "#fff",
              color: (opacity = 1) => `rgba(85, 0, 255, ${opacity})`,
              // labelColor: (opacity = 1) => `rgba(211, 211, 211, ${opacity})`,
              labelColor: (opacity = 1) => "gray",
              // useShadowColorFromDataset: true,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: "6",
                strokeWidth: "2",
                // stroke: colors.secondary,
              },
            }}
            bezier
            style={{
              // marginVertical: 8,
              // paddingVertical: 10,
              borderRadius: 16,
            }}
          />
          {/* <LineChart
            style={{ flex: 1, marginLeft: 16 }}
            data={data}
            svg={{ stroke: "rgb(134, 65, 244)" }}
            contentInset={contentInset}
            numberOfTicks={7}
          >
            <Grid />
            <MultipleLinesChartDecorator combinedData={data} />
          </LineChart> */}
        </View>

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
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-evenly",
                padding: 2,
                backgroundColor: "lightgray",
                borderRadius: spacing.small,
                height: 30,
              }}
            >
              <Pressable
                onPress={() => setSelectedTab("MY_STATS")}
                style={{
                  backgroundColor:
                    selectedTab === "MY_STATS" ? "#fff" : "transparent",
                  flex: 1,
                  borderRadius: spacing.small,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text>Ölçülerim</Text>
              </Pressable>
              <Pressable
                onPress={() => setSelectedTab("MY_ENTRIES")}
                style={{
                  backgroundColor:
                    selectedTab === "MY_ENTRIES" ? "#fff" : "transparent",
                  flex: 1,
                  borderRadius: spacing.small,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text>Girdilerim</Text>
              </Pressable>
            </View>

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
                        {formatStatValue("kg", Number(entry.weight))}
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
