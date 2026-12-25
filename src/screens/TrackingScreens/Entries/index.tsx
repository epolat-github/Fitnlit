import { useNavigation } from "@react-navigation/native";
import { FlatList, StyleSheet, Text } from "react-native";

import EntryItem from "../../../components/Trackings/EntryItem";
import { TrackingStackNavigationType } from "../../../navigation/TrackingStackNavigator";
import { useTrackings } from "../../../queries/trackings";
import { spacing } from "../../../theme";

const Entries = () => {
  const navigation = useNavigation<TrackingStackNavigationType<"Entries">>();

  const { data: trackings } = useTrackings();

  const entries = trackings?.allEntries ?? [];

  return (
    <FlatList
      data={entries}
      keyExtractor={(_, index) => `entry-${entries.length - index}`}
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
