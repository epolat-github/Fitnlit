import Feather from "@expo/vector-icons/Feather";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";

interface IncludedListProps {
  week: number;
}

/** What the app gives with every program. */
const IncludedList: React.FC<IncludedListProps> = ({ week }) => {
  const items = [
    {
      icon: "calendar",
      title: week ? `${week} haftalık antrenman planı` : "Antrenman planı",
      text: "Hangi gün hangi hareketleri yapacağınız belli",
    },
    {
      icon: "play-circle",
      title: "Hareket anlatımları",
      text: "Videolar, set, tekrar ve dinlenme süreleri",
    },
    {
      icon: "food",
      title: "Beslenme planı",
      text: "Gün gün öğünler, malzemeleri ve tarifleri",
    },
    {
      icon: "trending-up",
      title: "İlerleme takibi",
      text: "Tamamladığınız her gün kaydedilir",
    },
  ] as const;

  return (
    <View style={styles.list}>
      {items.map(({ icon, title, text }) => (
        <View key={icon} style={styles.item} accessible>
          <View style={styles.icon}>
            {icon === "food" ? (
              <MaterialCommunityIcons
                name="silverware-fork-knife"
                size={20}
                color={colors.primary}
              />
            ) : (
              <Feather name={icon} size={20} color={colors.primary} />
            )}
          </View>
          <View style={styles.texts}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.text}>{text}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

export default IncludedList;

const styles = StyleSheet.create({
  list: {
    gap: 18,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tint,
  },
  texts: {
    flex: 1,
    gap: spacing.tiny / 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  text: {
    fontSize: 14,
    lineHeight: 19,
    color: colors.textMuted,
  },
});
