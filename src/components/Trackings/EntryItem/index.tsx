import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";
import { TrackingEntry } from "../../../types/trackings.type";
import { formatEntryDate, formatStatValue } from "../../../utils/tracking";

interface EntryItemProps {
  entry: TrackingEntry;
  isFirstEntry: boolean;
  onPress: () => void;
}

const EntryItem: React.FC<EntryItemProps> = ({
  entry,
  isFirstEntry,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.entry, pressed && styles.pressed]}
  >
    <View style={styles.texts}>
      <View style={styles.titleRow}>
        <Text style={styles.weight}>{formatStatValue("kg", entry.weight)}</Text>
        {isFirstEntry && <Text style={styles.badge}>İlk kayıt</Text>}
      </View>
      <Text style={styles.date}>{formatEntryDate(entry.date)}</Text>
    </View>

    <Feather name="chevron-right" size={20} color="#62606E" />
  </Pressable>
);

const styles = StyleSheet.create({
  entry: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.medium,
    borderBottomColor: "#DAD8E2",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.6,
  },
  texts: {
    gap: spacing.tiny,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.small,
  },
  weight: {
    fontSize: 17,
    fontWeight: "600",
  },
  badge: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
    backgroundColor: "#F0EAFF",
    paddingHorizontal: spacing.small,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: "hidden",
  },
  date: {
    color: "#62606E",
  },
});

export default EntryItem;
