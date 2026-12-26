import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { colors, spacing } from "../../../theme";
import Button from "../../Button";

interface ActiveProgramCardProps {
  onChangePress: () => void;
  /** Empty when the user has no program. */
  name: string;
  /** The programs are awaited after the button was pressed. */
  isLoading: boolean;
}

const ActiveProgramCard: React.FC<ActiveProgramCardProps> = ({
  onChangePress,
  name,
  isLoading,
}) => {
  return (
    <View
      style={{
        flexDirection: "row",
        paddingHorizontal: spacing.medium,
        paddingVertical: spacing.medium * 1.5,
        justifyContent: "space-between",
        alignItems: "center",
        borderRadius: spacing.medium,
        overflow: "hidden",
      }}
    >
      <LinearGradient
        colors={["#aa80ff", "#7733ff"]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
        }}
        start={{
          x: 0.3,
          y: 0.3,
        }}
        end={{
          x: 1,
          y: 1,
        }}
      />

      <Text
        style={{
          flex: 1,
          marginRight: spacing.medium,
          fontSize: 16,
          color: "#fff",
          fontWeight: "bold",
        }}
      >
        {name || "Aktif programınız yok"}
      </Text>

      <Button
        onPress={onChangePress}
        isLoading={isLoading}
        text={name ? "Değiştir" : "Seç"}
        containerStyle={{
          backgroundColor: "#fff",
          width: 100,
          height: 35,
          borderRadius: spacing.large,
        }}
        textStyle={{
          color: colors.primary,
        }}
      />
    </View>
  );
};

export default ActiveProgramCard;
