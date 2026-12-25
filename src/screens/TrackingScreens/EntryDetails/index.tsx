import { useNavigation, useRoute } from "@react-navigation/native";
import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import QueryFallback from "../../../components/QueryFallback";
import EntryDetailsSkeleton from "../../../components/Skeletons/EntryDetailsSkeleton";
import EntryPhotos from "../../../components/Trackings/EntryPhotos";
import EntryValues from "../../../components/Trackings/EntryValues";
import {
  TrackingStackNavigationRouteProp,
  TrackingStackNavigationType,
} from "../../../navigation/TrackingStackNavigator";
import { useEntryDetails, useTrackings } from "../../../queries/trackings";
import { spacing } from "../../../theme";
import { MEASUREMENT_TYPES } from "../../../types/trackings.type";
import {
  formatEntryDate,
  MEASUREMENT_KEYS,
  parseMeasurement,
} from "../../../utils/tracking";

const PHOTOS = [
  { type: MEASUREMENT_TYPES.FRONT, label: "Önden" },
  { type: MEASUREMENT_TYPES.SIDE, label: "Yandan" },
  { type: MEASUREMENT_TYPES.BACK, label: "Arkadan" },
];

const EntryDetails = () => {
  const navigation =
    useNavigation<TrackingStackNavigationType<"EntryDetails">>();
  const route = useRoute<TrackingStackNavigationRouteProp<"EntryDetails">>();

  const { entryDate } = route.params;

  const { data: entryDetails, error, refetch } = useEntryDetails(entryDate);
  const { data: trackings } = useTrackings();

  useEffect(() => {
    navigation.setOptions({
      title: formatEntryDate(entryDate),
    });
  }, [entryDate, navigation]);

  if (!entryDetails) {
    return (
      <QueryFallback
        error={error}
        onRetry={refetch}
        loader={<EntryDetailsSkeleton />}
      />
    );
  }

  const getValue = (type: MEASUREMENT_TYPES) =>
    entryDetails.trackingMetaResponseDTOs.find((item) => item.type === type)
      ?.value;

  const values = Object.fromEntries(
    MEASUREMENT_KEYS.flatMap((key) => {
      const value = parseMeasurement(getValue(MEASUREMENT_TYPES[key]));

      // nobody measures 0, it only means there is no value
      return value ? [[key, value]] : [];
    }),
  );

  const photos = PHOTOS.flatMap(({ type, label }) => {
    const base64 = getValue(type);

    return base64 ? [{ label, base64 }] : [];
  });

  // The newest entry comes first. A day can have more than one, and its
  // details only have the last value.
  const previousEntry = trackings?.allEntries.find(
    ({ date }) => date < entryDate,
  );
  const previousValue = parseMeasurement(previousEntry?.weight);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <View style={styles.values}>
        <EntryValues
          values={values}
          previousWeight={
            previousEntry && previousValue
              ? { value: previousValue, date: previousEntry.date }
              : undefined
          }
        />
      </View>

      <View style={styles.photos}>
        <Text style={styles.title}>İlerleme fotoğrafları</Text>
        <EntryPhotos photos={photos} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    gap: spacing.large,
    paddingVertical: spacing.medium,
  },
  values: {
    paddingHorizontal: spacing.medium,
  },
  photos: {
    gap: spacing.medium,
  },
  title: {
    paddingHorizontal: spacing.medium,
    fontSize: 18,
    fontWeight: "600",
  },
});

export default EntryDetails;
