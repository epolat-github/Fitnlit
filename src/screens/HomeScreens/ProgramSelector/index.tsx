import { useNavigation } from "@react-navigation/native";
import { View } from "react-native";

import Button from "../../../components/Button";
import { HomeStackNavigationType } from "../../../navigation/HomeStackNavigator";

const ProgramSelector = () => {
  const navigation = useNavigation<HomeStackNavigationType<"Home">>();

  return (
    <Button
      text="New Programs"
      onPress={() => navigation.navigate("ProgramsStack")}
    />
  );
};

export default ProgramSelector;
