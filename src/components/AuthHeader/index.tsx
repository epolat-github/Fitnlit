import { Text, View } from "react-native";

import { spacing } from "../../theme";

interface AuthHeaderProps {
  title: string;
  description: string;
}

const AuthHeader: React.FC<AuthHeaderProps> = ({ title, description }) => (
  <View style={{ gap: spacing.medium, paddingHorizontal: spacing.medium }}>
    <Text
      style={{
        fontSize: 32,
        fontWeight: "bold",
        color: "#1E232C",
        textAlign: "center",
      }}
    >
      {title}
    </Text>
    <Text style={{ textAlign: "center", color: "#1E232C", lineHeight: 22 }}>
      {description}
    </Text>
  </View>
);

export default AuthHeader;
