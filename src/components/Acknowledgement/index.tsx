import { Text, View, ViewStyle } from "react-native";

import { colors } from "../../theme";

interface AcknowledgementType {
  containerStyle?: ViewStyle;
}

const Acknowledgement: React.FC<AcknowledgementType> = (props) => {
  const { containerStyle } = props;
  return (
    <View style={containerStyle}>
      <Text
        style={{
          lineHeight: 20,
          textAlign: "center",
        }}
      >
        Devam ederek bizim{" "}
        <Text
          onPress={() => console.log("pressed")}
          style={{
            color: colors.primary,
            textDecorationLine: "underline",
          }}
          suppressHighlighting
        >
          Şartlar&Koşullar
        </Text>{" "}
        ve{" "}
        <Text
          onPress={() => console.log("pressed")}
          style={{
            color: colors.primary,
            textDecorationLine: "underline",
          }}
          suppressHighlighting
        >
          Gizlilik Politikamızı{" "}
        </Text>
        kabul etmiş olursunuz.
      </Text>
    </View>
  );
};

export default Acknowledgement;
