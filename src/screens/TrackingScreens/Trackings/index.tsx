import Feather from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import QueryFallback from "../../../components/QueryFallback";
import RefreshableScrollView from "../../../components/RefreshableScrollView";
import ScalePressable from "../../../components/ScalePressable";
import TrackingsSkeleton from "../../../components/Skeletons/TrackingsSkeleton";
import EmptyTrackings from "../../../components/Trackings/EmptyTrackings";
import EntryItem from "../../../components/Trackings/EntryItem";
import MeasurementCard from "../../../components/Trackings/MeasurementCard";
import WeightCard from "../../../components/Trackings/WeightCard";
import useMeasurementHint from "../../../hooks/useMeasurementHint";
import useTabVisit from "../../../hooks/useTabVisit";
import { TrackingStackNavigationType } from "../../../navigation/TrackingStackNavigator";
import { useTrackings } from "../../../queries/trackings";
import { spacing } from "../../../theme";
import { MeasurementKey } from "../../../types/trackings.type";
import {
  getDailyEntries,
  getMeasurementHistory,
} from "../../../utils/tracking";

/** The add card fills the empty place in the last row. */
const CARD_ROWS: (MeasurementKey | "ADD")[][] = [
  ["WAIST", "CHEST"],
  ["HIPS", "ARM"],
  ["TIGHT", "ADD"],
];

const LATEST_ENTRY_COUNT = 10;

const CARD_DELAY = 70;
const CARD_DURATION = 400;
/** After the first line is drawn and its dot has appeared. */
const HINT_DELAY = 1900;

const getEntering = (index: number) =>
  FadeInDown.delay(index * CARD_DELAY).duration(CARD_DURATION);

const Trackings = () => {
  const navigation = useNavigation<TrackingStackNavigationType<"Trackings">>();

  const { data: trackings, error, refetch } = useTrackings();
  const visit = useTabVisit();
  const { isHintNeeded, completeHint } = useMeasurementHint();

  const navigateToUpdateMeasurements = () => {
    navigation.navigate("UpdateMeasurements");
  };

  if (!trackings) {
    return (
      <>
        <FocusAwareStatusBar style="dark" />
        <QueryFallback
          error={error}
          onRetry={refetch}
          loader={<TrackingsSkeleton />}
        />
      </>
    );
  }

  // a new account has no measurements yet
  if (trackings.graphData.length === 0) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <FocusAwareStatusBar style="dark" />
        <EmptyTrackings onAddPress={navigateToUpdateMeasurements} />
      </ScrollView>
    );
  }

  const getHistory = (measurement: MeasurementKey) =>
    getMeasurementHistory(trackings.graphData, measurement);

  const openMeasurement = (measurement: MeasurementKey) => {
    // there is nothing to look at before the first value
    if (getHistory(measurement).length === 0) {
      navigation.navigate("AddMeasurement", { measurement });
      return;
    }

    completeHint();
    navigation.navigate("MeasurementHistory", { measurement });
  };

  // the cards only enter once, so later the lines do not wait for them
  const getLineDelay = (index: number) =>
    index * CARD_DELAY + (visit === 1 ? CARD_DURATION : 0);

  const { allEntries } = trackings;
  const dailyEntries = getDailyEntries(allEntries);

  return (
    <RefreshableScrollView
      onRefresh={refetch}
      contentContainerStyle={styles.content}
    >
      <FocusAwareStatusBar style="dark" />

      <Animated.View entering={getEntering(0)}>
        <WeightCard
          entries={allEntries}
          playKey={visit}
          lineDelay={getLineDelay(0)}
          nudgeDelay={isHintNeeded && visit === 1 ? HINT_DELAY : undefined}
          onPress={() => openMeasurement("WEIGHT")}
        />
      </Animated.View>

      {CARD_ROWS.map((row, rowIndex) => (
        <View key={row.join()} style={styles.row}>
          {row.map((measurement, columnIndex) => {
            const index = 1 + rowIndex * 2 + columnIndex;

            return (
              <Animated.View
                key={measurement}
                entering={getEntering(index)}
                style={styles.cell}
              >
                {measurement === "ADD" ? (
                  <ScalePressable
                    onPress={navigateToUpdateMeasurements}
                    style={styles.addCard}
                  >
                    <Feather name="plus" size={24} color="#fff" />
                    <Text style={styles.addText}>Yeni ölçüm ekle</Text>
                  </ScalePressable>
                ) : (
                  <MeasurementCard
                    measurement={measurement}
                    history={getHistory(measurement)}
                    playKey={visit}
                    lineDelay={getLineDelay(index)}
                    onPress={() => openMeasurement(measurement)}
                  />
                )}
              </Animated.View>
            );
          })}
        </View>
      ))}

      <Animated.View entering={getEntering(7)}>
        <Pressable
          onPress={() => navigation.navigate("Entries")}
          accessibilityRole="button"
          accessibilityLabel={`Kayıtlarım, ${dailyEntries.length} kaydın hepsini göster`}
          style={({ pressed }) => [styles.entries, pressed && styles.pressed]}
        >
          <Text style={styles.entriesText}>Kayıtlarım</Text>
          <View style={styles.entriesCount}>
            <Text style={styles.count}>{dailyEntries.length}</Text>
            <Feather name="chevron-right" size={20} color="#62606E" />
          </View>
        </Pressable>

        {dailyEntries.length === 0 && (
          <Text style={styles.noEntries}>
            Kilonuzu girdiğiniz günler burada listelenir.
          </Text>
        )}

        {/* the newest first */}
        {dailyEntries.slice(0, LATEST_ENTRY_COUNT).map((entry, index) => (
          <EntryItem
            key={entry.date}
            entry={entry}
            isFirstEntry={index === dailyEntries.length - 1}
            onPress={() =>
              navigation.navigate("EntryDetails", { entryDate: entry.date })
            }
          />
        ))}
      </Animated.View>
    </RefreshableScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    gap: spacing.medium,
    padding: spacing.medium,
  },
  row: {
    flexDirection: "row",
    gap: spacing.medium,
  },
  cell: {
    flex: 1,
  },
  addCard: {
    height: 106,
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#16151D",
  },
  addText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.6,
  },
  entries: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 52,
  },
  entriesText: {
    fontSize: 18,
    fontWeight: "600",
  },
  entriesCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.tiny,
  },
  noEntries: {
    color: "#62606E",
  },
  count: {
    fontSize: 16,
    color: "#62606E",
  },
});

export default Trackings;
