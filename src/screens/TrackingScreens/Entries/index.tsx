import { useNavigation } from "@react-navigation/native";
import { useMemo } from "react";
import { FlatList, StyleSheet, Text } from "react-native";

import EntryItem from "../../../components/Trackings/EntryItem";
import { TrackingStackNavigationType } from "../../../navigation/TrackingStackNavigator";
import { useTrackings } from "../../../queries/trackings";
import { spacing } from "../../../theme";
import { getDailyEntries } from "../../../utils/tracking";

const Entries = () => {
  const navigation = useNavigation<TrackingStackNavigationType<"Entries">>();

  const { data: trackings } = useTrackings();

  const entries = useMemo(
    () => getDailyEntries(trackings?.allEntries ?? []),
    [trackings],
  );

  return (
    <FlatList
      data={entries}
      keyExtractor={({ date }) => date}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      ListEmptyComponent={
        <Text style={styles.empty}>
          Kilonuzu girdiğiniz günler burada listelenir.
        </Text>
      }
      renderItem={({ item, index }) => (
        <EntryItem
          entry={item}
          isFirstEntry={index === entries.length - 1}
          onPress={() =>
            navigation.navigate("EntryDetails", { entryDate: item.date })
          }
        />
      )}
    />
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.medium,
  },
  empty: {
    color: "#62606E",
    textAlign: "center",
    paddingVertical: spacing.large,
  },
});

export default Entries;
