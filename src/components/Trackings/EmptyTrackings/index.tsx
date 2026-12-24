import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../../../theme";
import Button from "../../Button";

interface EmptyTrackingsProps {
  onAddPress: () => void;
}

const EmptyTrackings: React.FC<EmptyTrackingsProps> = ({ onAddPress }) => (
  <View style={styles.container}>
    <View style={styles.icon}>
      <MaterialCommunityIcons
        name="tape-measure"
        size={48}
        color={colors.primary}
      />
    </View>

    <View style={styles.texts}>
      <Text style={styles.title}>Henüz ölçünüz yok</Text>
      <Text style={styles.description}>
        İlk ölçülerinizi ekleyin, zaman içindeki değişiminizi buradan takip
        edin.
      </Text>
    </View>

    <Button text="İlk ölçümü ekle" onPress={onAddPress} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing.large,
    paddingHorizontal: spacing.large,
    paddingVertical: spacing.huge,
  },
  icon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#5500FF14",
    justifyContent: "center",
    alignItems: "center",
  },
  texts: {
    gap: spacing.small,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  description: {
    color: "gray",
    lineHeight: 22,
    textAlign: "center",
  },
});

export default EmptyTrackings;
