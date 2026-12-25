import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";

interface EquipmentListProps {
  equipments: string[];
}

/** What is needed for an exercise or a day. */
const EquipmentList: React.FC<EquipmentListProps> = ({ equipments }) => (
  <View style={styles.list}>
    {equipments.map((equipment) => (
      <Text key={equipment} style={styles.item}>
        {equipment}
      </Text>
    ))}
  </View>
);

export default EquipmentList;

const styles = StyleSheet.create({
  list: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.small,
  },
  item: {
    fontSize: 14,
    color: colors.text,
    backgroundColor: "#EFEEF4",
    paddingHorizontal: spacing.medium,
    paddingVertical: 6,
    borderRadius: 14,
    overflow: "hidden",
  },
});
