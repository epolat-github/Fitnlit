import { useNavigation } from "@react-navigation/native";
import { ScrollView, Text, View } from "react-native";

import Button from "../../../components/Button";
import { HomeStackNavigationType } from "../../../navigation/HomeStackNavigator";
import { useHome } from "../../../queries/home";
import { spacing } from "../../../theme";

const ProgramSelector = () => {
  const navigation = useNavigation<HomeStackNavigationType<"Home">>();

  const { data: home } = useHome();

  return (
    <View
      style={{
        paddingHorizontal: spacing.medium,
        paddingVertical: spacing.medium,
        gap: spacing.medium,
      }}
    >
      <Text
        style={{
          fontSize: 20,
          fontWeight: "bold",
        }}
      >
        {home?.workoutName
          ? `Güncel programınız: ${home.workoutName}`
          : "Aktif programınız yok"}
      </Text>

      <Button
        text="Yeni Programlara Göz Atın"
        onPress={() => navigation.navigate("ProgramsStack")}
      />
    </View>
  );
};

export default ProgramSelector;
