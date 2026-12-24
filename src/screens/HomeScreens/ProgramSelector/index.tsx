import { useNavigation } from "@react-navigation/native";
import { ScrollView, Text, View } from "react-native";

import Button from "../../../components/Button";
import { HomeStackNavigationType } from "../../../navigation/HomeStackNavigator";
import { spacing } from "../../../theme";

const ProgramSelector = () => {
  const navigation = useNavigation<HomeStackNavigationType<"Home">>();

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
        Güncel programınız: Glute Burning Heavy Workout
      </Text>

      <Button
        text="Yeni Programlara Göz Atın"
        onPress={() => navigation.navigate("ProgramsStack")}
      />
    </View>
  );
};

export default ProgramSelector;
