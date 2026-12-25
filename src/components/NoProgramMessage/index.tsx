import { ReactNode } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { spacing } from "../../theme";

interface NoProgramMessageProps {
  illustration: ReactNode;
  title: string;
  text: string;
}

/** Fills a tab that has nothing to show while the user has no active program. */
const NoProgramMessage: React.FC<NoProgramMessageProps> = ({
  illustration,
  title,
  text,
}) => (
  <Animated.View
    entering={FadeInDown.duration(400)}
    style={{
      alignItems: "center",
      gap: spacing.large,
      paddingBottom: spacing.large,
    }}
  >
    {illustration}

    <View style={{ alignItems: "center", gap: spacing.small, maxWidth: 320 }}>
      <Text
        style={{
          fontSize: 18,
          fontWeight: "600",
          color: "#272B3B",
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontSize: 14,
          lineHeight: 21,
          color: "#6B6B7B",
          textAlign: "center",
        }}
      >
        {text}
      </Text>
    </View>
  </Animated.View>
);

export default NoProgramMessage;
